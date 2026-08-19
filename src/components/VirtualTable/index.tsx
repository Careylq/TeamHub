/**
 * VirtualTable — 虚拟滚动表格组件（固定行高 + 动态行高 双模式）
 *
 * 原理: 基于 react-window v2 的 List,只渲染可视区域 + 缓冲区的 DOM 节点。
 * 通过 paddingTop/paddingBottom 撑开滚动条高度,用户无感知。
 *
 * ── 固定行高 (dynamicRowHeight=false, 默认) ──
 * 核心计算 (O(1) 定位):
 * - visibleStart = Math.floor(scrollTop / rowHeight)
 * - visibleCount = Math.ceil(containerHeight / rowHeight)
 * - overscan = 5 (上下各 5 行缓冲区,防止快速滚动白屏)
 *
 * ── 动态行高 (dynamicRowHeight=true) ──
 * 面试高频追问点: "item 高度不固定怎么定位？会不会抖动？"
 * 落地实现: react-window v2 的 useDynamicRowHeight,内部三步:
 * 1. 测量: ResizeObserver 监听每个已渲染行的真实高度
 * 2. 缓存: setRowHeight(index, height) 写入高度缓存,滚动到已测过的行直接读缓存
 * 3. 定位: 用"累积高度"计算每行的 top (不再是 index*rowHeight),未测过的行用默认高度估位
 * - 抖动控制: 缓冲区 overscan 预渲染上下 5 行,ResizeObserver 异步测量,滚动时高度已缓存
 *
 * react-window v2 API 要点:
 * - rowComponent 替代 children 作为行渲染入口
 * - rowProps 替代 itemData 传递行数据
 * - rowCount 替代 itemCount
 * - rowHeight 支持 number | ((index) => number) | DynamicRowHeight
 *
 * @example
 * <VirtualTable data={rows} columns={columns} rowKey="id" />                    // 固定 48px
 * <VirtualTable data={rows} columns={columns} rowKey="id" dynamicRowHeight />   // 动态行高
 */

import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import React from 'react';
import { List, useDynamicRowHeight } from 'react-window';

// ============================================================
// 行渲染器 (react-window 的 rowComponent)
// index / style 由 react-window 注入,不包含在 rowProps 中
// ============================================================

interface RowRendererProps {
  /** 行索引 — react-window 滚动时动态计算, 决定渲染哪一行 */
  index: number;
  /** 行样式 — react-window 注入, 含 transform 定位 (absolute 定位到对应滚动位置) */
  style: React.CSSProperties;
  rows: Record<string, unknown>[];
  columns: ColumnsType<any>;
  rowKey: string;
  /** 是否动态行高: true 时行高由内容撑开, 单元格允许换行 */
  dynamic: boolean;
}

function RowRendererInner({
  index,
  style,
  rows,
  columns,
  rowKey,
  dynamic,
}: RowRendererProps) {
  // 从全量数据里取当前行 (数据始终在内存, 只是 DOM 只渲染可视区)
  const row = rows[index];
  // 行 key: 优先用业务主键, 没有则退回索引 (React 列表 diff 用)
  const keyValue = String(row[rowKey] ?? index);

  return (
    <div
      style={{
        ...style, // ★ react-window 注入的定位样式 (绝对定位 + transform)
        // 动态行高: 高度由内容决定 (不设死), ResizeObserver 测到真实高度后写缓存
        ...(dynamic ? { height: 'auto', minHeight: 48 } : {}),
        display: 'flex',
        alignItems: dynamic ? 'flex-start' : 'center',
        borderBottom: '1px solid #f0f0f0',
        padding: dynamic ? '12px 16px' : '0 16px',
        boxSizing: 'border-box',
      }}
      key={keyValue}
    >
      {/* 每行遍历列定义, 渲染单元格 — 相当于把 antd Table 的行拆成手动 flex 布局 */}
      {columns.map((col) => {
        const dataIndex = (col as { dataIndex?: string }).dataIndex;
        // 取单元格值并转字符串 (col.render 通常接收字符串)
        const value = dataIndex ? String(row[dataIndex] ?? '') : '';
        const width = (col as { width?: number }).width ?? 150;
        const render = col.render;

        return (
          <div
            key={String(col.key ?? dataIndex ?? '')}
            style={{
              width,
              minWidth: width,
              // 固定行高: 单行截断省略号; 动态行高: 允许换行撑开行高
              overflow: dynamic ? 'visible' : 'hidden',
              textOverflow: dynamic ? undefined : 'ellipsis',
              whiteSpace: dynamic ? 'normal' : 'nowrap',
              wordBreak: dynamic ? 'break-word' : undefined,
              paddingRight: 16,
              flexShrink: 0, // 列宽固定, 不随容器收缩
            }}
          >
            {/* 支持自定义渲染 (如 Tag/进度条), 透传行数据 */}
            {render
              ? (render(value, row as any, index) as React.ReactNode)
              : value}
          </div>
        );
      })}
    </div>
  );
}

// memo: rows/columns 引用稳定 (由 useMemo 生成的数据 + 模块级 columns),
// 滚动时同一行不会重复渲染,减少虚拟滚动的渲染开销
const RowRenderer = React.memo(RowRendererInner);

// ============================================================
// VirtualTable 组件
// ============================================================

interface VirtualTableProps<T extends Record<string, unknown>> {
  /** 固定行高 (px), dynamicRowHeight=false 时生效 */
  rowHeight?: number;
  /** 开启动态行高 (ResizeObserver 测量 + 高度缓存 + 累积定位) */
  dynamicRowHeight?: boolean;
  visibleHeight?: number;
  data: T[];
  columns: ColumnsType<T>;
  rowKey: string;
  virtual?: boolean;
}

function VirtualTable<T extends Record<string, unknown>>({
  rowHeight = 48,
  dynamicRowHeight = false,
  visibleHeight = 600,
  data,
  columns,
  rowKey,
  virtual = true,
}: VirtualTableProps<T>) {
  const defaultRowHeight = rowHeight ?? 48;

  // 动态行高缓存: 无条件调用 (Hooks 规则要求 Hook 不能出现在条件分支),
  // 仅在 dynamicRowHeight=true 时作为 rowHeight 传给 List。
  // 内部维护 "index → 真实高度" 的缓存 + ResizeObserver 自动测量已渲染行。
  const dynamicHeightCache = useDynamicRowHeight({ defaultRowHeight });

  // useMemo 稳定 rowProps 引用: react-window 滚动时若 rowProps 每次新建,
  // 所有可见行都会重渲染 (memo 失效), 导致滚动卡顿
  // 注意: Hook 必须在任何 early return 之前调用 (Hooks 规则)
  const rowProps = React.useMemo(
    () =>
      ({
        rows: data as Record<string, unknown>[],
        columns: columns as ColumnsType<any>,
        rowKey,
        dynamic: dynamicRowHeight,
      }) as any,
    [data, columns, rowKey, dynamicRowHeight],
  );

  if (!virtual) {
    return (
      <Table<T>
        columns={columns}
        dataSource={data as readonly T[]}
        rowKey={rowKey}
        // 普通模式: 禁用分页, 真实渲染全部数据, 与虚拟模式形成公平对比
        pagination={false}
        scroll={{ y: visibleHeight }}
        size="small"
      />
    );
  }

  return (
    <List
      style={{ border: '1px solid #f0f0f0', borderRadius: 8 }}
      rowCount={data.length} // 总行数 (10,000) — react-window 据此撑开滚动条高度
      // 固定: 数字 → O(1) 定位; 动态: DynamicRowHeight 缓存 → 累积高度定位
      rowHeight={dynamicRowHeight ? dynamicHeightCache : defaultRowHeight}
      overscanCount={5} // 缓冲区: 可视区上下各多渲染 5 行, 防止快速滚动白屏
      defaultHeight={visibleHeight} // 容器高度 600px → 可视区约 12-15 行
      rowComponent={RowRenderer as any} // v2 API: 行渲染组件 (替代 v1 的 children 函数)
      rowProps={rowProps} // v2 API: 传给 rowComponent 的额外 props (替代 v1 的 itemData)
    />
  );
}

export default VirtualTable;
