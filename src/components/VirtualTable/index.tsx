/**
 * VirtualTable — 虚拟滚动表格组件
 *
 * 原理: 基于 react-window v2 的 List,只渲染可视区域 + 缓冲区的 DOM 节点。
 * 通过 paddingTop/paddingBottom 撑开滚动条高度,用户无感知。
 *
 * 核心计算:
 * - visibleStart = Math.floor(scrollTop / rowHeight)
 * - visibleCount = Math.ceil(containerHeight / rowHeight)
 * - overscan = 5 (上下各 5 行缓冲区,防止快速滚动白屏)
 *
 * react-window v2 API 要点:
 * - rowComponent 替代 children 作为行渲染入口
 * - rowProps 替代 itemData 传递行数据
 * - rowCount 替代 itemCount
 *
 * @example
 * <VirtualTable data={rows} columns={columns} rowKey="id" />
 */

import { List } from 'react-window';
import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import React from 'react';

// ============================================================
// 行渲染器 (react-window 的 rowComponent)
// index / style 由 react-window 注入,不包含在 rowProps 中
// ============================================================

interface RowRendererProps {
  index: number;
  style: React.CSSProperties;
  rows: Record<string, unknown>[];
  columns: ColumnsType<any>;
  rowKey: string;
}

function RowRendererInner({
  index,
  style,
  rows,
  columns,
  rowKey,
}: RowRendererProps) {
  const row = rows[index];
  const keyValue = String(row[rowKey] ?? index);

  return (
    <div
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        borderBottom: '1px solid #f0f0f0',
        padding: '0 16px',
        boxSizing: 'border-box',
      }}
      key={keyValue}
    >
      {columns.map((col) => {
        const dataIndex = (col as { dataIndex?: string }).dataIndex;
        const value = dataIndex ? String(row[dataIndex] ?? '') : '';
        const width = (col as { width?: number }).width ?? 150;
        const render = col.render;

        return (
          <div
            key={String(col.key ?? dataIndex ?? '')}
            style={{
              width,
              minWidth: width,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              paddingRight: 16,
              flexShrink: 0,
            }}
          >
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
  rowHeight?: number;
  visibleHeight?: number;
  data: T[];
  columns: ColumnsType<T>;
  rowKey: string;
  virtual?: boolean;
}

function VirtualTable<T extends Record<string, unknown>>({
  rowHeight = 48,
  visibleHeight = 600,
  data,
  columns,
  rowKey,
  virtual = true,
}: VirtualTableProps<T>) {
  // useMemo 稳定 rowProps 引用: react-window 滚动时若 rowProps 每次新建,
  // 所有可见行都会重渲染 (memo 失效), 导致滚动卡顿
  // 注意: Hook 必须在任何 early return 之前调用 (Hooks 规则)
  const rowProps = React.useMemo(
    () =>
      ({
        rows: data as Record<string, unknown>[],
        columns: columns as ColumnsType<any>,
        rowKey,
      }) as any,
    [data, columns, rowKey],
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
      rowCount={data.length}
      rowHeight={rowHeight}
      overscanCount={5}
      defaultHeight={visibleHeight}
      rowComponent={RowRenderer as any}
      rowProps={rowProps}
    />
  );
}

export default VirtualTable;
