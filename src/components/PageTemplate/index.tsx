/**
 * PageTemplate — 标准页面壳组件
 *
 * 组合 PageContainer + ResultCard,提供开箱即用的页面模板。
 * 新页面只需关注数据和内容,loading/error/empty 四态由模板统一处理。
 *
 * 设计要点:
 * - PageContainer 自动透传面包屑和页面标题
 * - ResultCard 处理四态展示
 * - header 区域可注入操作按钮 (如新建/导出)
 *
 * @example
 * const { data, loading, error, refresh } = useAsyncData(() => fetchUsers());
 *
 * <PageTemplate
 *   pageTitle="用户列表"
 *   loading={loading}
 *   error={error}
 *   onRetry={refresh}
 *   isEmpty={!data?.length}
 *   header={<Button onClick={openCreate}>新建</Button>}
 * >
 *   <Table dataSource={data} />
 * </PageTemplate>
 */

import { PageContainer } from '@ant-design/pro-components';
import type React from 'react';

import ResultCard from '@/components/ResultCard';

interface PageTemplateProps {
  /** 页面标题 (显示在面包屑) */
  pageTitle?: string;
  /** 页面副标题/描述 */
  pageDescription?: string;
  /** 加载中 */
  loading?: boolean;
  /** 错误对象 */
  error?: Error | null;
  /** 数据是否为空 */
  isEmpty?: boolean;
  /** 空状态文案 */
  emptyText?: string;
  /** 错误重试 */
  onRetry?: () => void;
  /** 页面头部操作区 (按钮等) */
  header?: React.ReactNode;
  /** 页面主体内容 */
  children: React.ReactNode;
}

const PageTemplate: React.FC<PageTemplateProps> = ({
  pageTitle,
  pageDescription,
  loading,
  error,
  isEmpty,
  emptyText,
  onRetry,
  header,
  children,
}) => {
  // 组合: PageContainer(页面壳) + ResultCard(四态展示)
  // 调用方只需传数据状态, 不用自己写 if(loading)/if(error)/if(empty) 判断
  return (
    <PageContainer
      title={pageTitle}
      content={pageDescription}
      extra={header} // 页面头部操作区 (如"新建"按钮)
    >
      <ResultCard
        loading={loading}
        error={error}
        isEmpty={isEmpty}
        emptyText={emptyText}
        onRetry={onRetry}
      >
        {children}
      </ResultCard>
    </PageContainer>
  );
};

export default PageTemplate;
