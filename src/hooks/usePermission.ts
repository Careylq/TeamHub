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
  const { initialState } = useModel('@@initialState');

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
