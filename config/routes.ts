/**
 * @name umi 的路由配置
 * @description 只支持 path,component,routes,redirect,wrappers,name,icon 的配置
 * @param path  path 只支持两种占位符配置，第一种是动态参数 :id 的形式，第二种是 * 通配符，通配符只能出现路由字符串的最后。
 * @param component 配置 location 和 path 匹配后用于渲染的 React 组件路径。可以是绝对路径，也可以是相对路径，如果是相对路径，会从 src/pages 开始找起。
 * @param routes 配置子路由，通常在需要为多个路径增加 layout 组件时使用。
 * @param redirect 配置路由跳转
 * @param wrappers 配置路由组件的包装组件，通过包装组件可以为当前的路由组件组合进更多的功能。 比如，可以用于路由级别的权限校验
 * @param name 配置路由的标题，默认读取国际化文件 menu.ts 中 menu.xxxx 的值，如配置 name 为 login，则读取 menu.ts 中 menu.login 的取值作为标题
 * @param icon 配置路由的图标，取值参考 https://ant.design/components/icon-cn， 注意去除风格后缀和大小写，如想要配置图标为 <StepBackwardOutlined /> 则取值应为 stepBackward 或 StepBackward，如想要配置图标为 <UserOutlined /> 则取值应为 user 或者 User
 * @doc https://umijs.org/docs/guides/routes
 */
export default [
  // ============================================================
  // 路由权限模型（面试要点）
  // ------------------------------------------------------------
  // 1. 每个路由可配 access: 'canXXX' 字段, 对应 src/access.ts 返回的权限 key
  // 2. 父子路由权限是"与"关系:
  //    - 子路由【没有】access → 继承父级权限 (如 /form 的三个子路由)
  //    - 子路由【有】access   → 父 && 子 都要满足 (如 /dashboard/analysis)
  // 3. access 为 false 的路由 → 不出现在菜单; 直接访问 URL → 重定向 403
  // 4. 有 name + icon 的路由 → 生成菜单项; 有 routes 子级 → 可展开分组
  // ============================================================
  {
    path: '/user',
    layout: false, // 不套 ProLayout 外壳 (登录/注册是独立全屏页, 无侧边菜单)
    routes: [
      {
        path: '/user/login',
        name: 'login',
        component: './user/login', // 相对 src/pages 解析 → src/pages/user/login/index.tsx
      },
      {
        path: '/user',
        redirect: '/user/login', // 访问 /user 自动跳登录页 (客户端跳转, 非 HTTP 302)
      },
      {
        name: 'register-result',
        icon: 'checkCircle',
        path: '/user/register-result',
        component: './user/register-result',
      },
      {
        name: 'register',
        icon: 'userAdd',
        path: '/user/register',
        component: './user/register',
      },
      {
        name: '404',
        component: './exception/404',
        path: '/user/*', // 用户区通配符: 未匹配的 /user/xxx 都走 404
      },
    ],
  },
  {
    path: '/welcome',
    name: 'welcome',
    icon: 'home',
    component: './Welcome',
    // 无 access → 全员可见 (欢迎页)
  },
  {
    path: '/admin',
    name: 'admin',
    icon: 'crown',
    access: 'canViewAdminPanel', // ★ 仅 admin: access.ts 里 canViewAdminPanel = isAdmin
    routes: [
      {
        path: '/admin',
        redirect: '/admin/sub-page',
      },
      {
        path: '/admin/sub-page',
        name: 'sub-page',
        component: './Admin', // 权限演示面板 (一键切换角色)
      },
    ],
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    icon: 'dashboard',
    access: 'isLoggedIn', // 分组级: 登录可见
    routes: [
      {
        path: '/dashboard',
        redirect: '/dashboard/analysis',
      },
      {
        name: 'analysis',
        icon: 'barChart',
        path: '/dashboard/analysis',
        component: './dashboard/analysis',
        access: 'canViewFullDashboard', // 子级: admin+lead (父 isLoggedIn && 子 canViewFullDashboard)
      },
      {
        name: 'monitor',
        icon: 'monitor',
        path: '/dashboard/monitor',
        component: './dashboard/monitor',
        access: 'canViewFullDashboard', // admin+lead
      },
      {
        name: 'workplace',
        icon: 'desktop',
        path: '/dashboard/workplace',
        component: './dashboard/workplace',
        access: 'canViewPersonalDashboard', // 全员 (登录即可) → member 的 dashboard 下只有这一项
      },
    ],
  },
  {
    path: '/form',
    icon: 'form',
    name: 'form',
    access: 'canManageTeam', // 分组级: admin+lead → member 整个 form 分组不可见
    routes: [
      {
        path: '/form',
        redirect: '/form/basic-form',
      },
      {
        name: 'basic-form',
        icon: 'form',
        path: '/form/basic-form',
        component: './form/basic-form',
        // 子路由无 access → 继承父级 canManageTeam
      },
      {
        name: 'step-form',
        icon: 'orderedList',
        path: '/form/step-form',
        component: './form/step-form',
      },
      {
        name: 'advanced-form',
        icon: 'profile',
        path: '/form/advanced-form',
        component: './form/advanced-form',
      },
    ],
  },
  {
    path: '/list',
    icon: 'table',
    name: 'list',
    access: 'isLoggedIn',
    routes: [
      {
        path: '/list/search',
        name: 'search-list',
        component: './list/search',
        access: 'canManageTeam', // 二级分组: admin+lead
        routes: [
          {
            path: '/list/search',
            redirect: '/list/search/articles',
          },
          {
            name: 'articles',
            icon: 'read',
            path: '/list/search/articles',
            component: './list/search/articles',
          },
          {
            name: 'projects',
            icon: 'project',
            path: '/list/search/projects',
            component: './list/search/projects',
          },
          {
            name: 'applications',
            icon: 'appstore',
            path: '/list/search/applications',
            component: './list/search/applications',
          },
        ],
      },
      {
        path: '/list',
        redirect: '/list/table-list',
      },
      {
        name: 'table-list',
        icon: 'table',
        path: '/list/table-list',
        component: './table-list',
        access: 'canManageTeam', // admin+lead
      },
      {
        name: 'virtual-list',
        icon: 'thunderbolt',
        path: '/list/virtual-list',
        component: './list/virtual-list',
        access: 'canManageTeam', // 虚拟滚动演示页: admin+lead
      },
      {
        name: 'basic-list',
        icon: 'unorderedList',
        path: '/list/basic-list',
        component: './list/basic-list',
        access: 'canViewPersonalDashboard', // 全员
      },
      {
        name: 'card-list',
        icon: 'creditCard',
        path: '/list/card-list',
        component: './list/card-list',
        access: 'canViewPersonalDashboard', // 全员
      },
    ],
  },
  {
    path: '/profile',
    name: 'profile',
    icon: 'profile',
    access: 'isLoggedIn',
    routes: [
      {
        path: '/profile',
        redirect: '/profile/basic',
      },
      {
        name: 'basic',
        icon: 'idcard',
        path: '/profile/basic',
        component: './profile/basic',
        // 无 access → 继承 isLoggedIn (全员)
      },
      {
        name: 'advanced',
        icon: 'crown',
        path: '/profile/advanced',
        component: './profile/advanced',
        access: 'canManageTeam', // 高级详情: admin+lead
      },
    ],
  },
  {
    name: 'result',
    icon: 'checkCircle',
    path: '/result',
    // 无 access → 全员可见 (系统反馈页, 任何人可能遇到提交成功/失败)
    routes: [
      {
        path: '/result',
        redirect: '/result/success',
      },
      {
        name: 'success',
        icon: 'checkCircle',
        path: '/result/success',
        component: './result/success',
      },
      {
        name: 'fail',
        icon: 'closeCircle',
        path: '/result/fail',
        component: './result/fail',
      },
    ],
  },
  {
    name: 'exception',
    icon: 'warning',
    path: '/exception',
    // 无 access → 全员可见 (错误页)
    routes: [
      {
        path: '/exception',
        redirect: '/exception/403',
      },
      {
        name: '403',
        icon: 'stop',
        path: '/exception/403',
        component: './exception/403',
      },
      {
        name: '404',
        icon: 'warning',
        path: '/exception/404',
        component: './exception/404',
      },
      {
        name: '500',
        icon: 'bug',
        path: '/exception/500',
        component: './exception/500',
      },
    ],
  },
  {
    name: 'account',
    icon: 'user',
    path: '/account',
    // 无 access → 全员可见 (个人中心/设置, 每个人都能改自己资料)
    routes: [
      {
        path: '/account',
        redirect: '/account/center',
      },
      {
        name: 'center',
        icon: 'user',
        path: '/account/center',
        component: './account/center',
      },
      {
        name: 'settings',
        icon: 'setting',
        path: '/account/settings',
        component: './account/settings',
      },
    ],
  },
  {
    path: '/chatbot',
    name: 'chatbot',
    icon: 'robot',
    component: './chatbot',
    // 无 access → 全员可见 (AI 助手全员可用)
  },
  {
    path: '/',
    redirect: '/dashboard/analysis', // 根路径 → 跳效能看板
  },
  {
    component: './exception/404',
    path: '/*', // 全局兜底 404
  },
];
