/**
 * MemberWelcome — 普通成员欢迎页
 *
 * 内容定位: 团队成员入职指南
 * 展示个人可用功能 + 受限功能透明说明 + AI 助手和设置引导
 */

import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DesktopOutlined,
  RobotOutlined,
  SettingOutlined,
  ThunderboltOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { ProCard, StatisticCard } from '@ant-design/pro-components';
import { history } from '@umijs/max';
import { Card, Col, Row, Space, Tag, Typography } from 'antd';
import React from 'react';

const { Title, Text, Paragraph } = Typography;

/** Member 可用功能 */
const AVAILABLE = [
  {
    name: '个人工作台',
    desc: '查看个人任务和工作面板',
    path: '/dashboard/workplace',
    icon: <DesktopOutlined />,
  },
  {
    name: '基础列表',
    desc: '查看团队的基础信息列表',
    path: '/list/basic-list',
    icon: <ThunderboltOutlined />,
  },
  {
    name: 'AI 助手',
    desc: '智能问答和工作辅助工具',
    path: '/chatbot',
    icon: <RobotOutlined />,
  },
  {
    name: '个人中心 & 设置',
    desc: '管理个人信息和通知偏好',
    path: '/account/center',
    icon: <SettingOutlined />,
  },
];

/** Member 受限功能 */
const RESTRICTED = [
  { name: '效能分析 / 监控', reason: '仅 admin 和 lead 可访问团队级看板' },
  { name: '团队管理 (表单/任务 CRUD)', reason: '任务管理由 Team Lead 负责' },
  { name: '搜索列表', reason: '全局搜索功能仅管理角色可用' },
  { name: '审批 / 导出', reason: '审批和导出仅管理角色可用' },
  { name: '管理面板', reason: '系统设置仅管理员可访问' },
];

const MemberWelcome: React.FC = () => {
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
                background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <UserOutlined style={{ fontSize: 32, color: '#fff' }} />
            </div>
          </Col>
          <Col flex={1}>
            <Title level={3} style={{ marginBottom: 4 }}>
              成员工作台
            </Title>
            <Space>
              <Tag color="green">member</Tag>
              <Text type="secondary">团队成员角色</Text>
            </Space>
            <Paragraph
              type="secondary"
              style={{ marginTop: 12, marginBottom: 0, maxWidth: 600 }}
            >
              作为团队成员，你可以使用个人工作台管理日常任务，
              通过 AI 助手提升工作效率，以及管理个人信息和通知设置。
              左侧菜单已根据你的角色权限自动配置——只会显示你可访问的功能。
              如需更多权限（如查看团队效能、管理任务），请联系 Team Lead 或管理员。
            </Paragraph>
          </Col>
        </Row>
      </ProCard>

      {/* ====== 统计概览 ====== */}
      <StatisticCard.Group style={{ marginBottom: 24 }}>
        <StatisticCard
          statistic={{
            title: '可访问功能模块',
            value: 10,
            suffix: '个',
            icon: <ThunderboltOutlined style={{ color: '#1677ff' }} />,
          }}
        />
        <StatisticCard
          statistic={{
            title: '操作权限',
            value: 1,
            suffix: '/ 10',
            icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
          }}
        />
        <StatisticCard
          statistic={{
            title: '角色',
            value: 'Member',
            icon: <UserOutlined style={{ color: '#52c41a' }} />,
          }}
        />
      </StatisticCard.Group>

      {/* ====== 可用功能 ====== */}
      <Title level={4}>✅ 可用功能</Title>
      <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
        {AVAILABLE.map((item) => (
          <Col xs={24} sm={12} key={item.name}>
            <Card
              hoverable
              size="small"
              onClick={() => history.push(item.path)}
              style={{ cursor: 'pointer' }}
            >
              <Space>
                {item.icon}
                <div>
                  <Text strong>{item.name}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {item.desc}
                  </Text>
                </div>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      {/* ====== 受限功能 ====== */}
      <Title level={4}>🚫 当前不可用的功能</Title>
      <Paragraph type="secondary" style={{ marginBottom: 16 }}>
        以下功能对你的角色不可见。如需使用，请向 Team Lead 申请权限调整。
      </Paragraph>
      <Card size="small">
        {RESTRICTED.map((item) => (
          <div
            key={item.name}
            style={{
              padding: '8px 0',
              borderBottom: '1px solid #f5f5f5',
            }}
          >
            <Space>
              <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
              <Text>{item.name}</Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                — {item.reason}
              </Text>
            </Space>
          </div>
        ))}
      </Card>
    </div>
  );
};

export default MemberWelcome;
