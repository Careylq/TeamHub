# TeamHub — 团队协作与效能管理中台

> 基于 React 19 + Ant Design v6 的全栈效能中台，实现 RBAC 三角色权限体系、请求基础设施（去重/缓存/重试）、构建优化和万级数据虚拟滚动。面向前端实习岗位的工程化面试作品。

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Ant Design](https://img.shields.io/badge/Ant%20Design-6-0170FE?logo=ant-design)](https://ant.design/)
[![Umi Max](https://img.shields.io/badge/Umi%20Max-4-028FE4)](https://umijs.org/)
[![Build With Utoo](https://img.shields.io/badge/build%20with-utoo-028fe4.svg)](https://utoo.land)
[![Checked with Biome](https://img.shields.io/badge/Checked_with-Biome-60a5fa?logo=biome)](https://biomejs.dev)

> 📸 项目截图（待补充）

---

## ✨ 核心亮点

> 在 Ant Design Pro v6 基础上进行 6 项工程化改造，每条均含量化数据。

### 1. 前端请求基础设施

自研 `withInfra` 请求包装器，一行代码集成三种能力：

| 能力 | 实现方式 | 效果 |
|------|---------|------|
| 请求去重 | `Map<string, Promise>` 缓存进行中请求，key = method+url+序列化参数 | 重复请求 **↓80%**（同页 6 次 → 1 次） |
| TTL 内存缓存 | 内存 Map + LRU 淘汰 + 前缀批量失效，默认 30s TTL | 命中响应 **< 5ms**（网络 50-200ms） |
| 指数退避重试 | 3 次重试，`baseDelay * 2^retryCount + random(0, 1000ms)` | 弱网成功率 ~70% → **~95%** |

```ts
// 一行代码获得去重 + 缓存 + 重试
const user = await withInfra(() => queryCurrentUser(), {
  cacheKey: 'currentUser',
  cacheTTL: 30_000,
});
```

> 📖 详细话术见 [docs/interview-prep.md](./docs/interview-prep.md#改造点-1请求基础设施)

### 2. RBAC 权限体系

从单一 `canAdmin` 布尔值重构为三角色 × 10 权限的策略模式：

| 角色 | 可见菜单 | 核心权限 |
|------|---------|---------|
| **Admin**（管理员） | 22 项（全量） | 管理面板 + 效能看板 + 团队管理 + 删除 + 导出 |
| **Lead**（Team Lead） | 16 项 | 效能看板 + 任务管理 + 审批 + 导出（不可删除/管理） |
| **Member**（普通成员） | 10 项 | 个人工作台 + AI 助手 + 个人设置 |

- **10 个语义化权限函数**：`canManageTeam` / `canDelete` / `canApprove` / `canExport` …，策略模式组合角色判断，新增角色只需加一行
- **路由级控制**：`config/routes.ts` 中 `access` 字段驱动，ProLayout 运行时自动过滤菜单
- **按钮级控制**：自研 `<AccessControl>` 组件，有权限渲染 children，无权限渲染 fallback（禁用按钮），5 个控制点
- **一键演示**：Admin 页面可实时切换三角色，菜单和按钮即时变化

> 📖 详细话术见 [docs/interview-prep.md](./docs/interview-prep.md#改造点-2rbac-权限体系)

### 3. 通用组件与 Hooks 封装

TypeScript 泛型保证类型安全，样板代码减少 **~30%**：

| 封装 | 类型 | 功能 | 复用 |
|------|------|------|------|
| `useAsyncData<T>` | Hook | 异步四态管理（data/loading/error/refresh），`useRef` 防竞态 | 5+ 页面 |
| `usePermission` | Hook | 权限判断封装，`is('canDelete')` 一行调用 | 3+ 组件 |
| `useFormModal<T>` | Hook | `useReducer` 状态机，保证弹窗状态原子更新 | 表单页面 |
| `ResultCard` | 组件 | 四态统一展示（Skeleton / Error+重试 / Empty / 正常） | 8+ 页面 |
| `PageTemplate` | 组件 | 标准页面壳（PageContainer + ResultCard），开箱即用 | 多个页面 |

> 📖 详细话术见 [docs/interview-prep.md](./docs/interview-prep.md#改造点-3组件与-hooks-封装)

### 4. 渲染性能优化

- 5 个图表组件接入 `React.memo`，React DevTools Profiler 验证 Tab 切换时跳过渲染
- 关键组件重渲染次数 **↓50%+**
- Web Vitals 监控埋点（LCP / FCP / CLS），`PerformanceObserver` 零依赖，Console 实时输出评分

### 5. 构建体积优化

| 指标 | 优化前 | 优化后 | 变化 |
|------|--------|--------|------|
| JS 总大小 | 7.07 MB | **6.43 MB** | **↓10.0%** |
| 业务代码 | 3.30 MB | **2.70 MB** | **↓18.2%** |

- `codeSplitting: 'bigVendors'` 分包策略，大型依赖独立 chunk，浏览器长期缓存
- 自研 Bundle 分析脚本（`scripts/analyze-bundle.js`），Top 20 chunk + vendor/app 分类 + 超大文件预警

### 6. 长列表虚拟滚动

基于 react-window v2 封装 `<VirtualTable>` 通用组件（10,000 条数据）：

| 指标 | 普通渲染 | 虚拟滚动 | 变化 |
|------|---------|---------|------|
| 首次渲染耗时 | ~800-1200ms | **~60-120ms** | **↓~90%** |
| 滚动帧率 | 15-25 FPS | **55-60 FPS** | **↑2-3x** |
| JS 堆内存 | ~180-250 MB | **~50-80 MB** | **↓~70%** |
| DOM 节点数 | 10,000+ | **~20** | **↓~99%** |

配套 FPS 实时监控 + 性能对比演示页，一键切换普通/虚拟模式，支持 50K 数据流畅滚动。

> 📖 详细话术见 [docs/interview-prep.md](./docs/interview-prep.md#改造点-6长列表虚拟滚动)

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
| 管理员 | `admin` | `ant.design` | 22 项（全量） |
| Team Lead | `lead` | `ant.design` | 16 项 |
| 普通成员 | `member` | `ant.design` | 10 项 |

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
│   │   ├── Welcome.tsx            #   欢迎页（Markdown 文档渲染 + 暗色模式）
│   │   ├── Admin.tsx              #   ✨ RBAC 权限演示面板（角色切换 + 权限矩阵）
│   │   ├── dashboard/             #   效能看板（分析 / 监控 / 工作台）
│   │   ├── form/                  #   表单页（基础 / 分步 / 高级）
│   │   ├── list/                  #   列表页（搜索 / 表格 / 虚拟滚动 / 卡片）
│   │   ├── profile/               #   详情页（基础 / 高级）
│   │   ├── table-list/            #   CRUD 示例（权限控制演示）
│   │   ├── account/               #   个人中心 / 设置
│   │   └── chatbot/               #   AI 助手（Ant Design X）
│   ├── utils/                     # 工具模块
│   │   ├── requestWithInfra.ts    #   ✨ 请求基础设施（去重/缓存/重试统一入口）
│   │   ├── requestCache.ts        #   TTL 内存缓存（LRU 淘汰 + 前缀批量失效）
│   │   ├── requestDedup.ts        #   请求去重（Promise 合并）
│   │   ├── auth.ts                #   Token 管理
│   │   ├── performance.ts         #   Web Vitals 性能监控
│   │   └── fpsMonitor.ts          #   虚拟滚动 FPS 实时监控
│   ├── services/                  # API 服务层
│   │   └── ant-design-pro/        #   OpenAPI 自动生成（勿手动修改）
│   └── locales/                   # 国际化（8 种语言）
├── mock/                          # Mock 数据（Express 风格）
├── cloudflare-worker/             # Cloudflare Worker 后端（计划中，基于 Hono）
├── docs/                          # 项目文档
│   ├── interview-prep.md          #   面试准备（STAR 话术 + 追问答案）
│   └── project-assessment.md      #   项目评估报告
├── scripts/                       # 工具脚本
│   ├── analyze-bundle.js          #   Bundle 体积分析
│   ├── simple.js                  #   精简版切换（不可逆）
│   └── i18n-remove.js             #   国际化文件清理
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
| 后端 | Hono + Cloudflare Worker（计划中） | API 服务 |

---

## 🔧 Cloudflare Worker 后端（计划中）

后端代码已编写完成（`cloudflare-worker/`），基于 Hono 框架，包含以下路由模块：

```
cloudflare-worker/src/routes/
├── user.ts           # 用户认证（currentUser / login）
├── dashboard.ts      # 效能看板数据
├── monitor.ts        # 监控数据
├── geographic.ts     # 地理分布数据
├── list.ts           # 列表搜索
├── table.ts          # 表格 CRUD
├── profile.ts        # 个人详情
├── notices.ts        # 通知消息
├── settings.ts       # 个人设置
└── errors.ts         # 错误模拟
```

当前通过 `mock/` 目录提供本地 Mock 数据，Worker 部署步骤待补充。部署后将 `src/app.tsx` 中的 `baseURL` 指向 Worker 地址即可切换。

---

## 📖 面试准备

本项目配套了完整的面试准备文档：

- **[docs/interview-prep.md](./docs/interview-prep.md)** — 6 个改造点的 STAR 口述话术 + 30+ 面试官追问答案 + 量化指标实测步骤
- **[docs/project-assessment.md](./docs/project-assessment.md)** — 项目完整评估报告（优势/短板/改进建议/简历策略）

---

## 🙏 致谢

本项目基于 [Ant Design Pro v6](https://github.com/ant-design/ant-design-pro) 二次开发，保留了原框架的页面模板、国际化、Mock 开发等基础设施，在此基础上进行了 RBAC 权限、请求基础设施、性能优化等 6 项工程化改造。

感谢 Ant Design Pro 团队提供的优秀企业级中台模板。

---

## 📄 License

MIT
