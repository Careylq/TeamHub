# TeamHub — 团队协作与效能管理中台

> 基于 React 19 + Ant Design v6 的全栈效能中台，实现 RBAC 三角色权限体系、构建优化和万级数据虚拟滚动。面向前端实习岗位的工程化面试作品。

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Ant Design](https://img.shields.io/badge/Ant%20Design-6-0170FE?logo=ant-design)](https://ant.design/)
[![Umi Max](https://img.shields.io/badge/Umi%20Max-4-028FE4)](https://umijs.org/)
[![Build With Utoo](https://img.shields.io/badge/build%20with-utoo-028fe4.svg)](https://utoo.land)
[![Checked with Biome](https://img.shields.io/badge/Checked_with-Biome-60a5fa?logo=biome)](https://biomejs.dev)

> 📸 项目截图（待补充）

---

## ✨ 核心亮点

> 在 Ant Design Pro v6 基础上进行 5 项工程化改造，每条均含量化数据。

### 1. RBAC 权限体系

从单一 `canAdmin` 布尔值重构为三角色 × 10 权限的策略模式：

| 角色 | 可见菜单 | 核心权限 |
|------|---------|---------|
| **Admin**（管理员） | 13 项（全量） | 管理面板 + 效能看板 + 团队管理 + 删除 + 导出 |
| **Lead**（Team Lead） | 11 项 | 效能看板 + 任务管理 + 审批 + 导出（不可删除/管理） |
| **Member**（普通成员） | 6 项 | 个人工作台 + AI 助手 + 个人设置 |

- **10 个语义化权限函数**：`canManageTeam` / `canDelete` / `canApprove` / `canExport` …，策略模式组合角色判断，新增角色只需加一行
- **路由级控制**：`config/routes.ts` 中 `access` 字段驱动，ProLayout 运行时自动过滤菜单
- **按钮级控制**：自研 `<AccessControl>` 组件，有权限渲染 children，无权限渲染 fallback（禁用按钮），8 个控制点（table-list 3 处 + Admin 演示 5 处）
- **一键演示**：Admin 页面可实时切换三角色，菜单和按钮即时变化

### 2. 通用组件与 Hooks 封装

TypeScript 泛型保证类型安全，loading/error 四态样板代码统一接管：

| 封装 | 类型 | 功能 | 复用 |
|------|------|------|------|
| `useAsyncData<T>` | Hook | 异步四态管理（data/loading/error/refresh），`useRef` 防竞态 | profile 2 页面 |
| `usePermission` | Hook | 权限判断封装，`is('canDelete')` 一行调用 | table-list |
| `useFormModal<T>` | Hook | `useReducer` 状态机，保证弹窗状态原子更新 | table-list 详情弹窗 |
| `ResultCard` | 组件 | 四态统一展示（Skeleton / Error+重试 / Empty / 正常） | 经 PageTemplate |
| `PageTemplate` | 组件 | 标准页面壳（PageContainer + ResultCard），开箱即用 | profile/basic |


### 3. 渲染性能优化

- 5 个图表组件接入 `React.memo`，渲染计数验证 Tab 切换时未变化图表跳过重渲染
- Web Vitals 监控埋点（LCP / FCP / CLS），`PerformanceObserver` 零依赖，Console 实时输出评分

### 4. 构建体积优化

| 指标 | 实测值（`npm run build` + 分析脚本）|
|------|-----------------------------------|
| JS 总大小 | **4.89 MB**（55 个 JS 产物）|
| 业务代码 | 568 KB（11.4%）|
| 第三方依赖 | 4.33 MB（88.6%，独立 vendor chunk）|
| 最大单 chunk | 1.48 MB（含 @ant-design/plots）|

- `codeSplitting: 'bigVendors'` 分包策略，大型依赖独立 chunk，配合 content hash 浏览器长期缓存
- 自研 Bundle 分析脚本（`scripts/analyze-bundle.js`），Top 20 chunk + vendor/app 分类 + 超大文件预警

### 5. 长列表虚拟滚动

基于 react-window v2 封装 `<VirtualTable>` 通用组件（10,000 条数据实测）：

| 指标 | 普通渲染（全量 DOM） | 虚拟滚动（react-window） | 变化 |
|------|--------------------|------------------------|------|
| 滚动帧率 | **~2 FPS（卡顿）** | **~36-56 FPS（流畅）** | ↑ ~20x |
| 挂载 DOM 行数 | 10,000+ | **~15**（可视区 + 缓冲区） | ↓ **~99%** |

配套 FPS 实时监控 + 性能对比演示页，一键切换普通/虚拟模式，支持 50K 数据。

- **固定/动态行高双方案**：固定 48px 走 `index × rowHeight` O(1) 定位；动态行高基于 ResizeObserver 测量 + 高度缓存 + 累积定位，演示页可一键切换，变长描述列自动换行撑高


---

## 🚀 快速开始

```bash
# 克隆仓库
git clone https://github.com/Careylq/TeamHub.git
cd TeamHub

# 安装依赖（Node ≥ 22）
npm install

# 启动开发服务器（含 Mock 数据）
npm start
```

浏览器访问 `http://localhost:8000`，使用以下账号登录体验 RBAC 权限：

| 角色 | 用户名 | 密码 | 可见菜单 |
|------|--------|------|---------|
| 管理员 | `admin` | `ant.design` | 13 项（全量） |
| Team Lead | `lead` | `ant.design` | 11 项 |
| 普通成员 | `member` | `ant.design` | 6 项 |

> 💡 登录后进入「管理面板」可一键切换角色，实时观察菜单和按钮权限变化。

### 常用命令

| 命令 | 说明 |
|------|------|
| `npm start` | 开发服务器（Mock 数据） |
| `npm run dev` | 开发模式（禁用 Mock，需后端） |
| `npm run build` | 生产构建 |
| `npm run analyze` | Bundle 体积分析（可视化 treemap） |
| `npm run lint` | Biome 代码检查 + TypeScript 类型检查 |
| `npm run test` | 运行单元测试（Vitest） |
| `npm run tsc` | TypeScript 类型检查 |

---

## 📁 项目结构

```
TeamHub/
├── config/                        # Umi 配置
│   ├── config.ts                  #   主配置（分包/主题/国际化/代理）
│   ├── routes.ts                  #   路由配置（含 access 权限字段）
│   └── defaultSettings.ts         #   ProLayout 布局设置
├── src/
│   ├── app.tsx                    # 运行时配置（getInitialState / layout / request）
│   ├── access.ts                  # RBAC 权限定义（3 角色 × 10 权限函数）
│   ├── global.tsx                 # 全局样式入口（Tailwind CSS）
│   ├── components/                # 通用组件
│   │   ├── AccessControl/         #   按钮级权限控制
│   │   ├── VirtualTable/          #   虚拟滚动表格（react-window）
│   │   ├── ResultCard/            #   四态结果展示
│   │   ├── PageTemplate/          #   标准页面壳
│   │   ├── ErrorBoundary/         #   错误边界（含离线感知）
│   │   └── ...                    #   Footer / HeaderDropdown / OfflineBanner …
│   ├── pages/                     # 页面（按功能域划分）
│   │   ├── Welcome.tsx            #   欢迎页（三角色差异化欢迎 + 暗色模式）
│   │   ├── Admin.tsx              #   ✨ RBAC 权限演示面板（角色切换 + 权限矩阵）
│   │   ├── dashboard/analysis/    #   效能看板（memo 图表）
│   │   ├── list/virtual-list/     #   ✨ 虚拟滚动演示页（FPS/内存监控）
│   │   ├── table-list/            #   CRUD 示例（按钮级权限 + useFormModal）
│   │   ├── profile/               #   详情页（useAsyncData + PageTemplate）
│   │   ├── chatbot/               #   AI 助手（Ant Design X + SSE 流式）
│   │   ├── result/ + exception/   #   系统反馈页（成功/失败/403/404/500）
│   │   └── user/                  #   登录 / 注册
│   ├── utils/                     # 工具模块
│   │   ├── auth.ts                #   Token 管理
│   │   ├── performance.ts         #   Web Vitals 性能监控
│   │   └── fpsMonitor.ts          #   虚拟滚动 FPS 实时监控
│   ├── services/                  # API 服务层
│   │   └── ant-design-pro/        #   OpenAPI 自动生成（勿手动修改）
│   └── locales/                   # 国际化（中文）
├── mock/                          # Mock 数据（Express 风格）
├── scripts/                       # 工具脚本
│   └── analyze-bundle.js          #   Bundle 体积分析
└── CLAUDE.md                      # AI 辅助开发配置
```

> ✨ 标注项为本次二次开发的核心改造模块。

---

## 🛠 技术栈

| 类别 | 技术 | 说明 |
|------|------|------|
| 框架 | React 19 | UI 渲染 |
| 语言 | TypeScript 6 | 严格模式 |
| 脚手架 | Umi Max 4 | 路由/布局/数据流/权限插件 |
| UI 组件库 | Ant Design 6 | 企业级组件库 |
| 业务组件 | ProComponents 3 | ProLayout / ProTable / PageContainer |
| 样式方案 | Tailwind CSS v4 + antd-style v4 | 原子化 + 主题 Token |
| 构建工具 | Utoopack | 基于 Rspack |
| 请求 | @umijs/max request（axios） | 统一请求/错误处理 |
| 服务端状态 | @tanstack/react-query 5 | 缓存/重取/乐观更新 |
| 虚拟滚动 | react-window 2 | 万级列表渲染 |
| 图表 | @ant-design/plots 2 | G2 封装 |
| AI | @ant-design/x 2 | 聊天助手 |
| 代码规范 | Biome 2 | Lint + Format |
| 测试 | Vitest 4 + Testing Library | 单元测试 |

---

## 🙏 致谢

本项目基于 [Ant Design Pro v6](https://github.com/ant-design/ant-design-pro) 二次开发，保留了原框架的页面模板、国际化、Mock 开发等基础设施，在此基础上进行了 RBAC 权限、性能优化等 5 项工程化改造。

感谢 Ant Design Pro 团队提供的优秀企业级中台模板。

---

## 📄 License

MIT
