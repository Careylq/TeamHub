/**
 * ResultCard — 统一的异步结果展示组件
 *
 * 覆盖四种状态:
 * - loading: Skeleton 骨架屏
 * - error:   Result 错误卡片 + 重试按钮
 * - empty:   Empty 空状态 (数据为空但请求成功)
 * - data:    正常渲染 children
 *
 * 设计要点:
 * - 单一组件替代各页面分散的 if/else 四态判断
 * - error 自带重试按钮 (调用 onRetry)
 * - loading 使用 Skeleton 而非 Spin,对复杂页面更友好
 *
 * @example
 * <ResultCard loading={loading} error={error} onRetry={refresh} isEmpty={!data?.length}>
 *   <Table dataSource={data} />
 * </ResultCard>
 */

import { ReloadOutlined } from '@ant-design/icons';
import { Button, Empty, Result, Skeleton } from 'antd';
import type React from 'react';

interface ResultCardProps {
  /** 加载中 */
  loading?: boolean;
  /** 错误对象 */
  error?: Error | null;
  /** 数据是否为空 (请求成功但无数据) */
  isEmpty?: boolean;
  /** 空状态描述 */
  emptyText?: string;
  /** 错误重试回调 */
  onRetry?: () => void;
  /** 正常内容 */
  children: React.ReactNode;
}

const ResultCard: React.FC<ResultCardProps> = ({
  loading = false,
  error = null,
  isEmpty = false,
  emptyText = '暂无数据',
  onRetry,
  children,
}) => {
  // 加载态
  if (loading) {
    return <Skeleton active paragraph={{ rows: 8 }} />;
  }

  // 错误态
  if (error) {
    return (
      <Result
        status="error"
        title="加载失败"
        subTitle={error.message || '未知错误,请稍后重试'}
        extra={
          onRetry && (
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              onClick={onRetry}
            >
              重试
            </Button>
          )
        }
      />
    );
  }

  // 空数据态
  if (isEmpty) {
    return <Empty description={emptyText} />;
  }

  // 正常数据态
  return <>{children}</>;
};

export default ResultCard;
