import type { ProColumns } from '@ant-design/pro-components';
import { ProTable } from '@ant-design/pro-components';
import type { DescriptionsProps } from 'antd';
import { Badge, Card, Descriptions, Divider, Table } from 'antd';
import type { FC } from 'react';
import React from 'react';
import PageTemplate from '@/components/PageTemplate';
import { useAsyncData } from '@/hooks/useAsyncData';
import type { BasicGood, BasicProgress } from './data.d';
import { queryBasicProfile } from './service';

const progressColumns: ProColumns<BasicProgress>[] = [
  {
    title: '时间',
    dataIndex: 'time',
  },
  {
    title: '当前进度',
    dataIndex: 'rate',
  },
  {
    title: '状态',
    dataIndex: 'status',
    render: (text: React.ReactNode) => {
      if (text === 'success') {
        return <Badge status="success" text="成功" />;
      }
      return <Badge status="processing" text="进行中" />;
    },
  },
  {
    title: '操作员ID',
    dataIndex: 'operator',
  },
  {
    title: '耗时',
    dataIndex: 'cost',
  },
];
const goodsColumns: ProColumns<BasicGood>[] = [
  {
    title: '商品编号',
    dataIndex: 'id',
  },
  {
    title: '商品名称',
    dataIndex: 'name',
  },
  {
    title: '商品条码',
    dataIndex: 'barcode',
  },
  {
    title: '单价',
    dataIndex: 'price',
  },
  {
    title: '数量（件）',
    dataIndex: 'num',
    align: 'right',
  },
  {
    title: '金额',
    dataIndex: 'amount',
    align: 'right',
  },
];

const Descriptions1: DescriptionsProps['items'] = [
  {
    key: '1',
    label: '取货单号',
    children: '1000000000',
  },
  {
    key: '2',
    label: '状态',
    children: '已取货',
  },
  {
    key: '3',
    label: '销售单号',
    children: '1234123421',
  },
  {
    key: '4',
    label: '子订单',
    children: '3214321432',
  },
];
const Descriptions2: DescriptionsProps['items'] = [
  {
    key: '1',
    label: '用户姓名',
    children: '付小小',
  },
  {
    key: '2',
    label: '联系电话',
    children: '18100000000',
  },
  {
    key: '3',
    label: '常用快递',
    children: '菜鸟仓储',
  },
  {
    key: '4',
    label: '取货地址',
    children: '浙江省杭州市西湖区万塘路18号',
  },
  {
    key: '5',
    label: '备注',
    children: '无',
  },
];

const Basic: FC = () => {
  // useAsyncData: 一次性获取 profile 数据, 无需 react-query 的缓存/重取特性
  // (react-query 适合需要缓存失效/乐观更新的复杂服务端状态, 这里用轻量 hook 更合适)
  //
  // ★ 改造叙事 (面试要点): 原代码用 react-query 只做"一次性加载",
  //   完全没用它的缓存/失效/重取能力 → 属于"大材小用"
  //   换成自研 useAsyncData (四态 + 防竞态 + refresh) → 更轻, 职责更清晰
  //   react-query 保留在表格/表单场景 (需要缓存失效和乐观更新)
  const { data, loading, error, refresh } = useAsyncData(async () => {
    const res = await queryBasicProfile();
    return res.data;
  });
  // data 可能是 null (加载中/失败) → 解构时给默认值, 避免渲染期报错
  const { basicGoods, basicProgress } = data || {
    basicGoods: [],
    basicProgress: [],
  };
  return (
    // PageTemplate: 标准页面壳 (PageContainer + ResultCard 四态)
    // loading/error/empty 由模板统一处理, 页面只关注数据展示
    <PageTemplate
      pageTitle="基础详情页"
      pageDescription="展示订单退款申请、用户信息、退货商品与退货进度"
      loading={loading}
      error={error}
      onRetry={refresh} // 错误时"重试"按钮 → 重新拉数据
      isEmpty={!data}
      emptyText="暂无详情数据"
    >
      <Card variant="borderless">
        <Descriptions title="退款申请" items={Descriptions1} />
        <Divider size="large" />
        <Descriptions title="用户信息" items={Descriptions2} />
        <Divider size="large" />
        <ProTable
          headerTitle="退货商品"
          style={{
            marginBottom: 24,
          }}
          pagination={false}
          search={false}
          loading={loading}
          options={false}
          dataSource={basicGoods}
          ghost
          columns={goodsColumns}
          rowKey="id"
          summary={(pageData) => {
            let totalNum = 0;
            let totalAmount = 0;
            pageData.forEach(({ num, amount }) => {
              totalNum += Number(num);
              totalAmount += Number(amount);
            });
            return (
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={4}>
                  <span style={{ fontWeight: 600 }}>总计</span>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={4} align="right">
                  <span style={{ fontWeight: 600 }}>{totalNum}</span>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={5} align="right">
                  <span style={{ fontWeight: 600 }}>{totalAmount}</span>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            );
          }}
        />
        <ProTable
          headerTitle="退货进度"
          pagination={false}
          loading={loading}
          search={false}
          options={false}
          ghost
          dataSource={basicProgress}
          columns={progressColumns}
        />
      </Card>
    </PageTemplate>
  );
};
export default Basic;
