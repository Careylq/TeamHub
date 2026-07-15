/**
 * Welcome — 角色感知欢迎页入口
 *
 * 根据当前用户角色 (admin / lead / member) 自动渲染对应的欢迎页面。
 * 未登录时显示通用项目介绍页。
 *
 * 设计要点:
 * - 同一路径 /welcome,根据 @@initialState 中的 currentUser.access 切换内容
 * - 不依赖路由跳转,只在 UI 层做条件渲染
 * - 与 RBAC 权限体系联动: 角色来自 access.ts 的返回值,保证一致性
 */

import { PageContainer } from '@ant-design/pro-components';
import { useModel } from '@umijs/max';
import { Tag } from 'antd';
import React from 'react';

import { Role } from '@/access';

import AdminWelcome from './Welcome/AdminWelcome';
import LeadWelcome from './Welcome/LeadWelcome';
import MemberWelcome from './Welcome/MemberWelcome';

const ROLE_CONFIG: Record<string, { label: string; color: string }> = {
  [Role.Admin]: { label: '管理员', color: 'red' },
  [Role.Lead]: { label: 'Team Lead', color: 'blue' },
  [Role.Member]: { label: '团队成员', color: 'green' },
};

const Welcome: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const role = (initialState?.currentUser?.access as string) ?? '';

  const roleMeta = ROLE_CONFIG[role];

  // 根据角色渲染对应欢迎页
  const renderContent = () => {
    switch (role) {
      case Role.Admin:
        return <AdminWelcome />;
      case Role.Lead:
        return <LeadWelcome />;
      case Role.Member:
        return <MemberWelcome />;
      default:
        return <WelcomeFallback />;
    }
  };

  return (
    <PageContainer
      title={
        roleMeta ? (
          <span>
            👋 欢迎，{initialState?.currentUser?.name ?? roleMeta.label}
            <Tag
              color={roleMeta.color}
              style={{ marginLeft: 8, verticalAlign: 'middle' }}
            >
              {roleMeta.label}
            </Tag>
          </span>
        ) : (
          '欢迎使用 TeamPulse'
        )
      }
    >
      {renderContent()}
    </PageContainer>
  );
};

/** 未登录/未知角色时的降级页面 */
const WelcomeFallback: React.FC = () => (
  <div style={{ maxWidth: 600, margin: '60px auto', textAlign: 'center' }}>
    <h2 style={{ marginBottom: 16 }}>敏捷团队效能可视化中台</h2>
    <p style={{ color: '#666', marginBottom: 24 }}>
      TeamPulse 是一款面向 20-50 人技术团队的内部效能工具，
      覆盖管理员、Team Lead、普通成员三类角色。
    </p>
    <p style={{ color: '#999', fontSize: 12 }}>
      请使用 admin / lead / member 登录（密码均为 ant.design），
      体验不同角色的差异化功能。
    </p>
  </div>
);

export default Welcome;
