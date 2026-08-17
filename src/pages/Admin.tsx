/**
 * 管理面板 — RBAC 权限系统演示页
 *
 * 功能:
 * 1. 一键切换角色 (admin / lead / member), 实时观察菜单和权限变化
 * 2. 展示当前角色的权限矩阵
 * 3. 展示按钮级权限控制 (AccessControl 组件示例)
 *
 * 面试话术: "Admin 页面是我做的权限演示面板,
 * 可以一键切换三种角色, 面试官可以直观看到路由差异化和按钮级权限控制效果。"
 */

import { PageContainer } from '@ant-design/pro-components';
import { useModel } from '@umijs/max';
import {
  Alert,
  Button,
  Card,
  Col,
  Row,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import React from 'react';

import AccessControl from '@/components/AccessControl';
import { Role } from '@/access';

const { Title, Text } = Typography;

/** 权限矩阵: 每个角色对应的权限列表 */
const PERMISSION_MATRIX = [
  {
    permission: '查看管理面板',
    accessKey: 'canViewAdminPanel',
    admin: true,
    lead: false,
    member: false,
  },
  {
    permission: '完整效能看板',
    accessKey: 'canViewFullDashboard',
    admin: true,
    lead: true,
    member: false,
  },
  {
    permission: '个人工作台',
    accessKey: 'canViewPersonalDashboard',
    admin: true,
    lead: true,
    member: true,
  },
  {
    permission: '团队管理',
    accessKey: 'canManageTeam',
    admin: true,
    lead: true,
    member: false,
  },
  {
    permission: '创建任务',
    accessKey: 'canCreate',
    admin: true,
    lead: true,
    member: false,
  },
  {
    permission: '编辑任务',
    accessKey: 'canEdit',
    admin: true,
    lead: true,
    member: false,
  },
  {
    permission: '删除任务',
    accessKey: 'canDelete',
    admin: true,
    lead: false,
    member: false,
  },
  {
    permission: '审批操作',
    accessKey: 'canApprove',
    admin: true,
    lead: true,
    member: false,
  },
  {
    permission: '导出数据',
    accessKey: 'canExport',
    admin: true,
    lead: true,
    member: false,
  },
  {
    permission: 'AI 助手',
    accessKey: 'canUseChatbot',
    admin: true,
    lead: true,
    member: true,
  },
];

/** 角色显示配置 */
const ROLE_CONFIG: Record<string, { label: string; color: string }> = {
  [Role.Admin]: { label: '管理员 (Admin)', color: 'red' },
  [Role.Lead]: { label: 'Team Lead', color: 'blue' },
  [Role.Member]: { label: '普通成员 (Member)', color: 'green' },
};

const Admin: React.FC = () => {
  // useModel('@@initialState'): 读写全局状态
  // setInitialState: 修改全局状态 → 所有 useModel('@@initialState') 订阅方自动更新
  // 这正是"一键切换角色, 菜单/按钮实时变化"的机制来源
  const { initialState, setInitialState } = useModel('@@initialState');
  const currentRole = initialState?.currentUser?.access ?? '';

  /**
   * 切换角色 (演示用 — 直接修改 @@initialState)
   * ★ 原理 (面试要点): 不改后端、不改路由配置, 只改全局状态里的 currentUser.access
   *   → useModel 订阅方 (access.ts / AccessControl / ProLayout 菜单) 全部自动重算
   *   → 菜单和按钮立即变化, 演示 RBAC 的"运行时生效"
   */
  const switchRole = (role: Role) => {
    if (!initialState?.currentUser) return;
    setInitialState((s) => {
      if (!s?.currentUser) return s;
      return {
        ...s,
        currentUser: {
          ...s.currentUser,
          access: role, // 只改角色字段
          name: ROLE_CONFIG[role]?.label ?? role, // 名字同步成角色标签 (便于观察)
        },
      };
    });
  };

  // 权限矩阵表格列定义
  const columns = [
    {
      title: '权限',
      dataIndex: 'permission',
      key: 'permission',
      width: 180,
    },
    {
      title: 'Admin',
      dataIndex: 'admin',
      key: 'admin',
      width: 100,
      render: (v: boolean) =>
        v ? <Tag color="success">✓</Tag> : <Tag color="default">✗</Tag>,
    },
    {
      title: 'Lead',
      dataIndex: 'lead',
      key: 'lead',
      width: 100,
      render: (v: boolean) =>
        v ? <Tag color="success">✓</Tag> : <Tag color="default">✗</Tag>,
    },
    {
      title: 'Member',
      dataIndex: 'member',
      key: 'member',
      width: 100,
      render: (v: boolean) =>
        v ? <Tag color="success">✓</Tag> : <Tag color="default">✗</Tag>,
    },
    {
      title: '当前角色',
      key: 'current',
      width: 120,
      render: (_: unknown, record: (typeof PERMISSION_MATRIX)[number]) => {
        const roleKey = currentRole as Role;
        const hasPermission =
          record[roleKey as keyof typeof record] === true;
        return hasPermission ? (
          <Tag color="processing">有权限</Tag>
        ) : (
          <Tag>无权限</Tag>
        );
      },
    },
  ];

  return (
    <PageContainer
      content={
        <span>
          当前角色:{' '}
          <Tag color={ROLE_CONFIG[currentRole]?.color ?? 'default'}>
            {ROLE_CONFIG[currentRole]?.label ?? '未登录'}
          </Tag>
        </span>
      }
    >
      {/* ====== 角色切换区域 ====== */}
      <Card
        title="🎭 角色切换 (演示面板)"
        style={{ marginBottom: 24 }}
      >
        <Alert
          message="面试演示提示"
          description="下方按钮可一键切换角色,切换后左侧菜单和页面按钮权限会实时变化。生产环境中角色由后端接口返回,前端不可自行切换。"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Space size="middle">
          <Button
            type={currentRole === Role.Admin ? 'primary' : 'default'}
            danger={currentRole === Role.Admin}
            onClick={() => switchRole(Role.Admin)}
          >
            🔑 管理员 (admin/ant.design)
          </Button>
          <Button
            type={currentRole === Role.Lead ? 'primary' : 'default'}
            onClick={() => switchRole(Role.Lead)}
          >
            📊 Team Lead (lead/ant.design)
          </Button>
          <Button
            type={currentRole === Role.Member ? 'primary' : 'default'}
            onClick={() => switchRole(Role.Member)}
          >
            👤 普通成员 (member/ant.design)
          </Button>
        </Space>
      </Card>

      {/* ====== 权限矩阵 ====== */}
      <Card title="📋 权限矩阵 (RBAC 策略表)" style={{ marginBottom: 24 }}>
        <Table
          dataSource={PERMISSION_MATRIX.map((item, i) => ({
            ...item,
            key: i,
          }))}
          columns={columns}
          pagination={false}
          size="small"
          bordered
        />
      </Card>

      {/* ====== 按钮级权限演示 ====== */}
      <Card title="🔘 按钮级权限控制 (AccessControl 组件演示)">
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Title level={5}>团队管理操作区</Title>
            <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
              下方按钮根据当前角色显示/隐藏,体现 AccessControl 组件的按钮级权限控制
            </Text>
          </Col>
          <Col>
            <AccessControl permission="canCreate">
              <Button type="primary">新建任务</Button>
            </AccessControl>
          </Col>
          <Col>
            <AccessControl permission="canEdit">
              <Button>编辑任务</Button>
            </AccessControl>
          </Col>
          <Col>
            <AccessControl
              permission="canDelete"
              fallback={<Button disabled>删除 (仅管理员)</Button>}
            >
              <Button danger>删除任务</Button>
            </AccessControl>
          </Col>
          <Col>
            <AccessControl permission="canApprove">
              <Button type="dashed">审批通过</Button>
            </AccessControl>
          </Col>
          <Col>
            <AccessControl
              permission="canExport"
              fallback={<Button disabled>导出 (无权限)</Button>}
            >
              <Button>导出报表</Button>
            </AccessControl>
          </Col>
        </Row>
      </Card>
    </PageContainer>
  );
};

export default Admin;
