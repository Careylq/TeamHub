/**
 * AccessControl — 按钮级权限控制组件 (自研)
 *
 * 原理:
 * - 从 @@initialState 获取 currentUser.access (角色)
 * - 调用 access() 函数计算权限
 * - 根据 permission prop 判断是否渲染 children
 *
 * ★ 与 Umi access 插件的分工 (面试要点):
 * - Umi access 插件 → 路由级: 控制整个页面/菜单是否可见
 * - AccessControl → 组件级: 控制页面内某个按钮/操作是否显示
 * - 两者互补: 路由级决定"能不能进这个页面", 组件级决定"页面里能不能点这个按钮"
 *
 * 用法:
 *   <AccessControl permission="canCreate">
 *     <Button type="primary">新建</Button>
 *   </AccessControl>
 *
 *   <AccessControl permission="canDelete" fallback={<Button disabled>删除</Button>}>
 *     <Button danger>删除</Button>
 *   </AccessControl>
 *   // fallback: 无权限时显示禁用按钮而非消失 → 用户体验更好 (用户知道有这功能只是没权限)
 */

import { useModel } from '@umijs/max';
import type React from 'react';

import accessFn from '@/access';

/**
 * 从 access() 返回值推导所有权限 key
 * keyof ReturnType<typeof accessFn> → 'canAdmin' | 'isAdmin' | 'canViewAdminPanel' | ...
 * 好处: permission 传错字符串时 TS 编译报错 (类型安全)
 */
type PermissionKey = keyof ReturnType<typeof accessFn>;

interface AccessControlProps {
  /** 权限 key, 对应 access.ts 中定义的权限 */
  permission: PermissionKey;
  /** 无权限时展示的内容, 默认不渲染任何内容 */
  fallback?: React.ReactNode;
  /** 有权限时渲染的内容 (通常是按钮) */
  children: React.ReactNode;
}

const AccessControl: React.FC<AccessControlProps> = ({
  permission,
  fallback = null,
  children,
}) => {
  // useModel('@@initialState'): 订阅全局状态 → 角色切换时组件自动更新
  const { initialState } = useModel('@@initialState');
  // 实时计算当前用户的全部权限 (与 access.ts 同一份逻辑)
  const permissions = accessFn(initialState);
  const allowed = permissions[permission];

  // 权限未初始化时不渲染 (避免闪烁: 用户信息还没加载时先不显示按钮)
  if (typeof allowed !== 'boolean') return null;

  return allowed ? children : fallback;
};

export default AccessControl;
