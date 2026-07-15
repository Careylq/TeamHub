/**
 * AdminWelcome — 管理员欢迎页
 *
 * 内容定位: 系统管理员入职指南
 * 展示全部可访问功能 + 权限清单 + 快速管理入口
 */

import {
  CrownOutlined,
  DashboardOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  TeamOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import { ProCard, StatisticCard } from '@ant-design/pro-components';
import { history } from '@umijs/max';
import { Card, Col, List, Row, Space, Tag, Typography } from 'antd';
import React from 'react';

const { Title, Text, Paragraph } = Typography;

/** 权限清单 */
const FULL_PERMISSIONS = [
  { name: '查看管理面板', desc: '系统设置和角色管理' },
  { name: '完整效能看板', desc: 'Analysis + Monitor + Workplace' },
  { name: '个人工作台', desc: '个人任务和工作面板' },
  { name: '团队管理', desc: '表单、任务 CRUD、列表管理' },
  { name: '创建任务', desc: '新建项目和任务' },
  { name: '编辑任务', desc: '修改已有任务信息' },
  { name: '删除任务', desc: '永久删除 (仅管理员)' },
  { name: '审批操作', desc: '审批团队成员提交' },
  { name: '导出数据', desc: '导出报表和数据' },
  { name: 'AI 助手', desc: '智能问答和工作辅助' },
];

/** 功能模块卡片 */
const MODULES = [
  {
    title: '效能看板',
    icon: <DashboardOutlined />,
    path: '/dashboard/analysis',
    items: ['团队效能分析', '实时监控面板', '个人工作台'],
  },
  {
    title: '团队管理',
    icon: <TeamOutlined />,
    path: '/list/table-list',
    items: ['任务 CRUD 管理', '搜索列表', '成员信息查看'],
  },
  {
    title: '系统设置',
    icon: <SettingOutlined />,
    path: '/admin/sub-page',
    items: ['角色切换演示', '权限矩阵查看', '按钮级权限控制'],
  },
];

const AdminWelcome: React.FC = () => {
  return (
    <div style={{ maxWidth: 960 }}>
      {/* ====== Hero 区域 ====== */}
      <ProCard style={{ marginBottom: 24 }}>
        <Row align="middle" gutter={24}>
          <Col>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: 'linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CrownOutlined style={{ fontSize: 32, color: '#fff' }} />
            </div>
          </Col>
          <Col flex={1}>
            <Title level={3} style={{ marginBottom: 4 }}>
              管理员控制台
            </Title>
            <Space>
              <Tag color="red">admin</Tag>
              <Text type="secondary">系统最高权限角色</Text>
            </Space>
            <Paragraph
              type="secondary"
              style={{ marginTop: 12, marginBottom: 0, maxWidth: 600 }}
            >
              作为系统管理员，你可以访问 TeamPulse 的全部功能模块。
              你可以从左侧菜单直接导航到任意页面，或在下方快速入口跳转到常用管理功能。
              需要查看不同角色的视角时，前往「管理面板」一键切换角色演示。
            </Paragraph>
          </Col>
        </Row>
      </ProCard>

      {/* ====== 统计概览 ====== */}
      <StatisticCard.Group style={{ marginBottom: 24 }}>
        <StatisticCard
          statistic={{
            title: '可访问功能模块',
            value: 22,
            suffix: '个',
            icon: <ThunderboltOutlined style={{ color: '#1677ff' }} />,
          }}
        />
        <StatisticCard
          statistic={{
            title: '操作权限',
            value: 10,
            suffix: '/ 10',
            icon: <SafetyCertificateOutlined style={{ color: '#52c41a' }} />,
          }}
        />
        <StatisticCard
          statistic={{
            title: '角色',
            value: 'Admin',
            icon: <CrownOutlined style={{ color: '#ff4d4f' }} />,
          }}
        />
      </StatisticCard.Group>

      {/* ====== 功能模块入口 ====== */}
      <Title level={4}>📂 功能模块</Title>
      <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
        {MODULES.map((mod) => (
          <Col xs={24} sm={8} key={mod.path}>
            <Card
              hoverable
              size="small"
              onClick={() => history.push(mod.path)}
              style={{ cursor: 'pointer' }}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                <Space>
                  {mod.icon}
                  <Text strong>{mod.title}</Text>
                </Space>
                <List
                  size="small"
                  dataSource={mod.items}
                  renderItem={(item) => (
                    <List.Item style={{ padding: '2px 0', border: 'none' }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        · {item}
                      </Text>
                    </List.Item>
                  )}
                />
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      {/* ====== 权限清单 ====== */}
      <Title level={4}>🔑 全部权限清单</Title>
      <Card size="small">
        <Row gutter={[8, 8]}>
          {FULL_PERMISSIONS.map((perm) => (
            <Col xs={24} sm={12} md={8} key={perm.name}>
              <Space>
                <Tag color="success" style={{ margin: 0 }}>
                  ✓
                </Tag>
                <Text>{perm.name}</Text>
              </Space>
            </Col>
          ))}
        </Row>
      </Card>
    </div>
  );
};

export default AdminWelcome;
