/**
 * 虚拟列表性能演示页
 *
 * 功能:
 * 1. 生成 10k / 50k 测试数据
 * 2. 一键切换 普通渲染 vs 虚拟滚动
 * 3. 实时显示 FPS 和内存占用
 * 4. 渲染耗时参考值 (注意: 双 rAF 测的是帧间隔, 非纯渲染耗时, 仅作参考)
 *
 * 面试话术:
 * "这是虚拟滚动的性能对比演示页,
 * 可以加载 10,000 条数据对比普通表格和虚拟滚动表格的帧率差异——
 * 普通全量渲染滚动仅 ~2 FPS, 虚拟滚动 ~36-56 FPS, 现场可复现。"
 */

import { PageContainer } from '@ant-design/pro-components';
import {
  Alert,
  Button,
  Card,
  Col,
  Radio,
  Row,
  Space,
  Statistic,
  Tag,
  Typography,
} from 'antd';
import React, { useEffect, useMemo, useRef, useState } from 'react';

import VirtualTable from '@/components/VirtualTable';
import { createFPSCounter, getMemoryUsage } from '@/utils/fpsMonitor';

/** 生成测试数据 */
function generateData(count: number) {
  const statuses = ['active', 'inactive', 'pending', 'archived'];
  const priorities = ['high', 'medium', 'low', 'critical'];
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Task #${i + 1} — ${Math.random().toString(36).slice(2, 8)} project`,
    // 变长描述: 动态行高模式下换行撑开行高, 固定模式下单行截断 — 同一份数据对比两种行高策略
    description:
      `任务 ${i + 1} 的详细描述：` +
      '动态行高演示文本，用于展示 react-window 对不同高度 item 的测量与定位。'.repeat(
        (i % 5) + 1,
      ),
    assignee: ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'][i % 5],
    status: statuses[i % 4],
    priority: priorities[i % 4],
    progress: Math.round(Math.random() * 100),
    updatedAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000)
      .toISOString()
      .slice(0, 10),
    callNo: Math.floor(Math.random() * 1000),
  }));
}

// 列定义 (不依赖 useIntl,直接硬编码中文以简化)
const columns = [
  { title: 'ID', dataIndex: 'id', width: 80, key: 'id' },
  { title: '任务名称', dataIndex: 'name', width: 300, key: 'name' },
  { title: '描述', dataIndex: 'description', width: 320, key: 'description' },
  {
    title: '负责人',
    dataIndex: 'assignee',
    width: 120,
    key: 'assignee',
    render: (v: string) => <Tag color="blue">{v}</Tag>,
  },
  {
    title: '状态',
    dataIndex: 'status',
    width: 100,
    key: 'status',
    render: (v: string) => {
      const colors: Record<string, string> = {
        active: 'green',
        inactive: 'default',
        pending: 'orange',
        archived: 'red',
      };
      return <Tag color={colors[v]}>{v}</Tag>;
    },
  },
  { title: '优先级', dataIndex: 'priority', width: 100, key: 'priority' },
  {
    title: '进度',
    dataIndex: 'progress',
    width: 80,
    key: 'progress',
    render: (v: number) => `${v}%`,
  },
  { title: '更新日期', dataIndex: 'updatedAt', width: 120, key: 'updatedAt' },
  { title: '调用量', dataIndex: 'callNo', width: 80, key: 'callNo' },
];

const VirtualListDemo: React.FC = () => {
  const [dataSize, setDataSize] = useState<number>(10000);
  const [virtual, setVirtual] = useState(true);
  const [dynamicRowHeight, setDynamicRowHeight] = useState(false);
  const [fps, setFps] = useState<number>(60);
  const [renderTime, setRenderTime] = useState<number>(0);
  const [memory, setMemory] = useState<number | null>(null);
  const fpsStopRef = useRef<(() => void) | null>(null);

  // 生成数据 (memo,避免每次 render 重新生成)
  const data = useMemo(() => generateData(dataSize), [dataSize]);

  // 测量渲染耗时
  // ★ 注意 (实测发现的坑): 双 rAF 测法在 useEffect 里记录起点,
  //   useEffect 在绘制后才执行 → 测的是"两帧间隔"而非纯渲染耗时
  //   卡顿时该数字会被拉大, 两种模式对比参考价值有限
  const renderStartRef = useRef(0);
  useEffect(() => {
    renderStartRef.current = performance.now();
    // 用 requestAnimationFrame 确保在渲染完成后测量
    const rafId = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setRenderTime(performance.now() - renderStartRef.current);
      });
    });
    return () => cancelAnimationFrame(rafId);
  }, [dataSize, virtual]);

  // FPS 监控: 持续采样, 每 500ms 更新一次显示 (滚动中才有差异, 静止都是 60)
  useEffect(() => {
    const stop = createFPSCounter(setFps, 500);
    fpsStopRef.current = stop;
    return stop; // 组件卸载时停止 rAF
  }, []);

  // 内存监控: 每秒采样一次 JS 堆内存 (近似值, 仅供演示参考)
  useEffect(() => {
    const intervalId = setInterval(() => {
      setMemory(getMemoryUsage());
    }, 1000);
    return () => clearInterval(intervalId);
  }, []);

  return (
    <PageContainer
      title="虚拟滚动性能演示"
      content={
        <span>
          数据量: <Tag color="volcano">{dataSize.toLocaleString()} 条</Tag> |
          模式:{' '}
          <Tag color={virtual ? 'green' : 'orange'}>
            {virtual ? '虚拟滚动 (react-window)' : '普通渲染 (全量 DOM)'}
          </Tag>
        </span>
      }
    >
      {/* 控制面板 */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={[24, 12]} align="middle">
          <Col>
            <Space>
              <Typography.Text strong>数据量:</Typography.Text>
              <Radio.Group
                value={dataSize}
                onChange={(e) => setDataSize(e.target.value)}
                optionType="button"
              >
                <Radio.Button value={1000}>1K</Radio.Button>
                <Radio.Button value={10000}>10K</Radio.Button>
                <Radio.Button value={50000}>50K</Radio.Button>
              </Radio.Group>
            </Space>
          </Col>
          <Col>
            <Button
              type={virtual ? 'primary' : 'default'}
              onClick={() => setVirtual(!virtual)}
            >
              {virtual
                ? '🔲 虚拟滚动 (点此切换到普通)'
                : '📄 普通渲染 (点此切换到虚拟)'}
            </Button>
          </Col>
          <Col>
            <Button
              type={dynamicRowHeight ? 'primary' : 'default'}
              onClick={() => setDynamicRowHeight(!dynamicRowHeight)}
            >
              {dynamicRowHeight
                ? '📏 动态行高 (ResizeObserver 测量)'
                : '📏 固定行高 48px (点此切换动态)'}
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 性能指标 */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={24}>
          <Col span={6}>
            <Statistic
              title="实时 FPS"
              value={fps}
              suffix="fps"
              valueStyle={{
                color:
                  fps >= 55 ? '#52c41a' : fps >= 30 ? '#faad14' : '#ff4d4f',
              }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="渲染耗时"
              value={renderTime.toFixed(1)}
              suffix="ms"
              valueStyle={{
                color:
                  renderTime < 200
                    ? '#52c41a'
                    : renderTime < 500
                      ? '#faad14'
                      : '#ff4d4f',
              }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="JS 堆内存"
              value={memory ?? '-'}
              suffix="MB"
              valueStyle={{
                color: (memory ?? 0) < 100 ? '#52c41a' : '#faad14',
              }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="总数据量"
              value={dataSize.toLocaleString()}
              suffix="行"
            />
          </Col>
        </Row>
      </Card>

      {/* 性能提示 */}
      {!virtual && dataSize >= 10000 && (
        <Alert
          type="warning"
          showIcon
          message="⚠️ 普通渲染模式"
          description={`当前渲染 ${dataSize.toLocaleString()} 行数据，全部 DOM 节点都会挂载。尝试滚动观察帧率下降和卡顿。切换到虚拟滚动模式仅渲染可视区域约 15 行。`}
          style={{ marginBottom: 16 }}
        />
      )}

      {/* 表格主体 */}
      <Card>
        <VirtualTable
          data={data}
          columns={columns}
          rowKey="id"
          rowHeight={48}
          dynamicRowHeight={dynamicRowHeight}
          visibleHeight={600}
          virtual={virtual}
        />
      </Card>
    </PageContainer>
  );
};

export default VirtualListDemo;
