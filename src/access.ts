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
 * ★ 运行机制 (Umi access 插件约定):
 *   1. 文件名必须是 access.ts + 默认导出函数 → Umi 插件才能自动识别
 *   2. 插件启动时调用 access(initialState), 把返回值注入全局
 *   3. config/routes.ts 里的 access: 'canXXX' 按字符串名匹配返回值
 *   4. 返回 false 的路由 → 菜单过滤 + 访问重定向 403
 *
 * @see https://umijs.org/docs/max/access#access
 */

/** 角色枚举 — 统一角色字符串, 避免魔法字符串散落各处 */
export enum Role {
  Admin = 'admin',
  Lead = 'lead',
  Member = 'member',
}

/**
 * 权限计算函数 — 输入"当前用户", 输出"能干什么"
 *
 * @param initialState - Umi 全局状态 (@@initialState), 由 app.tsx getInitialState 填充
 *                       currentUser 来自 GET /api/currentUser 接口
 *                       可能是 undefined (插件调用时可能还没拿到用户数据)
 * @returns 权限对象 — 每个 key 对应 routes 的 access 字段或组件里的权限判断
 */
export default function access(
  initialState: { currentUser?: API.CurrentUser } | undefined,
) {
  // ?? {}: 防御 initialState 为 undefined (插件早期调用), 避免解构崩溃
  const { currentUser } = initialState ?? {};
  // as Role: currentUser.access 类型是 string, 但我们知道它是角色枚举
  // ?? '': 未登录时 role 为空串 → 所有 isXXX 都是 false
  const role = (currentUser?.access as Role) ?? '';

  // ---- 角色基础判断 (所有权限的"原始素材") ----
  const isAdmin = role === Role.Admin;
  const isLead = role === Role.Lead;
  const isMember = role === Role.Member;
  // !! 转布尔: 有任意角色字符串就算登录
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
