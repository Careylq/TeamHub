/**
 * 权限定义 — RBAC (Role-Based Access Control)
 *
 * 角色模型:
 * - admin:  管理员 — 全部权限 (数据看板、团队管理、系统设置)
 * - lead:   Team Lead — 团队效能 + 任务管理 (不可管理系统设置)
 * - member: 普通成员 — 个人工作台 + AI 助手 + 个人信息
 *
 * 设计理念 (面试要点):
 * - 策略模式: 权限函数组合角色判断,而非直接硬编码角色字符串
 * - 单一职责: access.ts 只做权限计算,不做 UI 渲染
 * - 可扩展: 新增角色只需在 Role 枚举加一项 + 调整权限映射
 *
 * @see https://umijs.org/docs/max/access#access
 */

/** 角色枚举 */
export enum Role {
  Admin = 'admin',
  Lead = 'lead',
  Member = 'member',
}

export default function access(
  initialState: { currentUser?: API.CurrentUser } | undefined,
) {
  const { currentUser } = initialState ?? {};
  const role = (currentUser?.access as Role) ?? '';

  // ---- 角色基础判断 ----
  const isAdmin = role === Role.Admin;
  const isLead = role === Role.Lead;
  const isMember = role === Role.Member;
  const isLoggedIn = !!role;

  return {
    // ======== 兼容旧代码 ========
    /** @deprecated 建议使用 isAdmin */
    canAdmin: isAdmin,

    // ======== 角色标识 ========
    isAdmin,
    isLead,
    isMember,
    isLoggedIn,

    // ======== 语义化权限 (路由用) ========
    /** 管理面板 (仅 admin) */
    canViewAdminPanel: isAdmin,

    /** 完整效能看板 (admin + lead) */
    canViewFullDashboard: isAdmin || isLead,

    /** 个人工作台 (全员) */
    canViewPersonalDashboard: isLoggedIn,

    /** 团队管理 (admin + lead): 表单、任务CRUD、列表管理 */
    canManageTeam: isAdmin || isLead,

    // ======== 语义化权限 (按钮用) ========
    /** 创建任务/项目 */
    canCreate: isAdmin || isLead,

    /** 编辑任务/项目 */
    canEdit: isAdmin || isLead,

    /** 删除 (仅 admin) */
    canDelete: isAdmin,

    /** 审批操作 (admin + lead) */
    canApprove: isAdmin || isLead,

    /** 导出数据 (admin + lead) */
    canExport: isAdmin || isLead,

    /** AI 助手 (全员可用) */
    canUseChatbot: isLoggedIn,

    /** 个人设置 (全员可用) */
    canManageSettings: isLoggedIn,
  };
}
