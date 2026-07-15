/**
 * LeadWelcome — Team Lead 欢迎页
 *
 * 内容定位: 团队管理者入职指南
 * 展示可用功能 + 受限功能说明 + 团队管理快速上手
 */

import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  TeamOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import { ProCard, StatisticCard } from '@ant-design/pro-components';
import { history } from '@umijs/max';
import { Card, Col, Row, Space, Tag, Typography } from 'antd';
import React from 'react';

const { Title, Text, Paragraph } = Typography;

/** Lead 可用权限 */
const AVAILABLE = [
  '完整效能看板 (Analysis + Monitor)',
  '个人工作台',
  '团队管理 — 表单、任务 CRUD',
  '创建 / 编辑任务',
  '审批操作',
  '导出数据报表',
  'AI 助手',
  '个人设置',
];

/** Lead 受限权限 */
const RESTRICTED = [
  {
    name: '管理面板',
    reason: '仅管理员可访问，包含角色配置和系统参数',
  },
  {
    name: '删除任务',
    reason: '仅管理员可永久删除，防止误操作',
  },
];

/** 快速上手步骤 */
const QUICK_STEPS = [
  {
    step: 1,
    title: '查看团队效能',
    desc: '前往 Dashboard → Analysis，了解团队整体进度和关键指标。',
    path: '/dashboard/analysis',
  },
  {
    step: 2,
    title: '创建和分配任务',
    desc: '前往表单页创建新任务，或通过表格列表批量管理任务状态。',
    path: '/form/basic-form',
  },
  {
    step: 3,
    title: '审批团队提交',
    desc: '在表格列表页使用「批量审批」操作，统一处理团队成员的提交。',
    path: '/list/table-list',
  },
];

const LeadWelcome: React.FC = () => {
  return (
    <div style={{ maxWidth: 960 }}>
      {/* ====== Hero ====== */}
      <ProCard style={{ marginBottom: 24 }}>
        <Row align="middle" gutter={24}>
          <Col>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: 'linear-gradient(135deg, #1677ff 0%, #4096ff 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TeamOutlined style={{ fontSize: 32, color: '#fff' }} />
            </div>
          </Col>
          <Col flex={1}>
            <Title level={3} style={{ marginBottom: 4 }}>
              Team Lead 工作台
            </Title>
            <Space>
              <Tag color="blue">lead</Tag>
              <Text type="secondary">团队管理角色</Text>
            </Space>
            <Paragraph
              type="secondary"
              style={{ marginTop: 12, marginBottom: 0, maxWidth: 600 }}
            >
              作为 Team Lead，你负责团队的效能管理和任务协调。
              你可以访问效能看板、管理团队任务、审批提交，但无法访问系统设置和删除操作。
              左侧菜单已根据你的权限自动配置，只会显示你可用的功能入口。
            </Paragraph>
          </Col>
        </Row>
      </ProCard>

      {/* ====== 统计概览 ====== */}
      <StatisticCard.Group style={{ marginBottom: 24 }}>
        <StatisticCard
          statistic={{
            title: '可访问功能模块',
            value: 16,
            suffix: '个',
            icon: <ThunderboltOutlined style={{ color: '#1677ff' }} />,
          }}
        />
        <StatisticCard
          statistic={{
            title: '操作权限',
            value: 8,
            suffix: '/ 10',
            icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
          }}
        />
        <StatisticCard
          statistic={{
            title: '角色',
            value: 'Lead',
            icon: <TeamOutlined style={{ color: '#1677ff' }} />,
          }}
        />
      </StatisticCard.Group>

      {/* ====== 可用功能 + 受限 ====== */}
      <Row gutter={24} style={{ marginBottom: 32 }}>
        <Col xs={24} md={14}>
          <Title level={4}>✅ 可用功能</Title>
          <Card size="small">
            {AVAILABLE.map((item) => (
              <div
                key={item}
                style={{
                  padding: '6px 0',
                  borderBottom: '1px solid #f5f5f5',
                }}
              >
                <Space>
                  <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  <Text>{item}</Text>
                </Space>
              </div>
            ))}
          </Card>
        </Col>
        <Col xs={24} md={10}>
          <Title level={4}>🚫 受限功能</Title>
          {RESTRICTED.map((item) => (
            <Card key={item.name} size="small" style={{ marginBottom: 12 }}>
              <Space>
                <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
                <Text strong>{item.name}</Text>
              </Space>
              <br />
              <Text type="secondary" style={{ fontSize: 12, marginLeft: 22 }}>
                {item.reason}
              </Text>
            </Card>
          ))}
        </Col>
      </Row>

      {/* ====== 快速上手 ====== */}
      <Title level={4}>🚀 快速上手指南</Title>
      <Row gutter={[16, 16]}>
        {QUICK_STEPS.map((item) => (
          <Col xs={24} sm={8} key={item.step}>
            <Card
              hoverable
              size="small"
              onClick={() => history.push(item.path)}
              style={{ cursor: 'pointer', height: '100%' }}
            >
              <Space direction="vertical">
                <Tag color="blue">Step {item.step}</Tag>
                <Text strong>{item.title}</Text>
                <Paragraph
                  type="secondary"
                  style={{ fontSize: 12, marginBottom: 0 }}
                >
                  {item.desc}
                </Paragraph>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default LeadWelcome;
