/**
 * usePermission — 权限判断 Hook
 *
 * 原理: 封装 useModel('@@initialState') + access() 的调用,
 * 返回语义化权限判断函数和当前角色信息。
 *
 * 相比直接用 access() 函数:
 * - 自动订阅 initialState 变化 (角色切换时自动更新)
 * - 返回 is() 函数而非静态 boolean,适合条件渲染中调用
 * - 类型安全,permission key 有自动补全
 *
 * ★ 与 AccessControl 组件的分工:
 * - AccessControl: 声明式组件, 适合 JSX 里包一层 (有权限渲染 children)
 * - usePermission: 命令式 hook, 适合在逻辑里判断 (如 handleRemove 里 if (!is('canDelete')))
 *   → table-list 页两者都用: 按钮显示用 AccessControl, 删除逻辑用 usePermission
 *
 * @example
 * const { is, role, isAdmin, isLead } = usePermission();
 * if (is('canDelete')) { ... }
 * {isAdmin && <AdminPanel />}
 */

import { useModel } from '@umijs/max';
import { useMemo } from 'react';

import accessFn from '@/access';

type PermissionKey = keyof ReturnType<typeof accessFn>;

export function usePermission() {
  // useModel: 订阅全局状态 → 角色切换时这里自动重新计算 (响应式)
  const { initialState } = useModel('@@initialState');

  // useMemo: 只有 initialState 变化时才重新计算权限对象
  // 避免每次渲染都重新调用 accessFn (虽然开销小, 但保持引用稳定有助于子组件 memo)
  const permissions = useMemo(
    () => accessFn(initialState),
    [initialState],
  );

  const role = initialState?.currentUser?.access ?? '';

  return {
    /** 权限判断函数: is('canDelete') → boolean */
    is: (key: PermissionKey): boolean => !!permissions[key],

    /** 当前角色字符串 */
    role,

    /** 便捷的角色判断 (等价于 is('isAdmin') 等) */
    isAdmin: !!permissions.isAdmin,
    isLead: !!permissions.isLead,
    isMember: !!permissions.isMember,
    isLoggedIn: !!permissions.isLoggedIn,

    /** 完整权限对象 (用于批量判断或调试) */
    permissions,
  };
}
