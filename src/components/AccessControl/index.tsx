/**
 * AccessControl — 按钮级权限控制组件
 *
 * 原理:
 * - 从 @@initialState 获取 currentUser.access (角色)
 * - 调用 access() 函数计算权限
 * - 根据 permission prop 判断是否渲染 children
 *
 * 用法:
 *   <AccessControl permission="canCreate">
 *     <Button type="primary">新建</Button>
 *   </AccessControl>
 *
 *   <AccessControl permission="canDelete" fallback={<Button disabled>删除</Button>}>
 *     <Button danger>删除</Button>
 *   </AccessControl>
 */

import { useModel } from '@umijs/max';
import type React from 'react';

import accessFn from '@/access';

/** 从 access() 返回值推导所有权限 key */
type PermissionKey = keyof ReturnType<typeof accessFn>;

interface AccessControlProps {
  /** 权限 key,对应 access.ts 中定义的权限 */
  permission: PermissionKey;
  /** 无权限时展示的内容,默认不渲染任何内容 */
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

const AccessControl: React.FC<AccessControlProps> = ({
  permission,
  fallback = null,
  children,
}) => {
  const { initialState } = useModel('@@initialState');
  const permissions = accessFn(initialState);
  const allowed = permissions[permission];

  // 权限未初始化时不渲染 (避免闪烁)
  if (typeof allowed !== 'boolean') return null;

  return allowed ? children : fallback;
};

export default AccessControl;
