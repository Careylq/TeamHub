# TeamHub 简历制作简报

> 给助理看的项目说明书，用于制作面向前端实习岗位的简历。读完这份文档你应该能：
> 1. 用 2-3 句话讲清楚这个项目是什么
> 2. 写出 4-6 条带量化数据的简历亮点
> 3. 回答面试中 80% 的技术追问

---

## 一、项目速览

| 项目 | 说明 |
|------|------|
| **项目名称** | TeamHub — 团队协作与效能管理中台 |
| **一句话描述** | 基于 React 19 + Ant Design v6 的全栈效能中台，实现 RBAC 三角色权限体系、请求基础设施（去重/缓存/重试）、构建优化和万级数据虚拟滚动 |
| **定位** | 面向前端实习岗位的工程化面试作品 |
| **基础** | 在 Ant Design Pro v6 官方模板上二次开发 |
| **仓库** | github.com/Careylq/TeamHub |
| **作者背景** | 中山大学软件工程大二，目标字节跳动/腾讯前端日常实习 |

---

## 二、技术栈

```
前端框架:    React 19 + TypeScript 6 (严格模式)
脚手架:      Umi Max 4 (路由/布局/数据流/权限插件)
UI 组件库:    Ant Design 6 + ProComponents 3
样式方案:     Tailwind CSS v4 + antd-style v4 (createStyles)
构建工具:     Utoopack (基于 Rspack)
请求库:       @umijs/max request (axios 封装)
服务端状态:   @tanstack/react-query 5
虚拟滚动:     react-window 2
图表:         @ant-design/plots 2 (G2 封装)
AI 助手:      @ant-design/x 2
代码规范:     Biome 2 (Lint + Format)
测试:         Vitest 4 + Testing Library
Mock:         Express 风格 Mock (mock/ 目录)
后端(计划中): Hono + Cloudflare Worker (代码已写, 部署待定)
```

---

## 三、六大改造点详解

> 这是简历核心素材。每个改造点按「做了什么 → 怎么做的 → 量化效果 → 面试话术要点」组织。

---

### 改造点 1：前端请求基础设施

**做了什么：** 自研 `withInfra` 请求包装器，一行代码集成请求去重、TTL 内存缓存、指数退避重试三种能力。

**怎么做的：**

```
src/utils/
├── requestDedup.ts       → 请求去重: Map<key, Promise> 缓存进行中请求
├── requestCache.ts       → TTL 缓存: 内存 Map + LRU 淘汰 + 前缀批量失效
└── requestWithInfra.ts   → 统一入口: 组合三者, 按"缓存→去重→请求→写缓存"流水线执行
```

- **去重**: key = method + url + 序列化参数, 相同请求复用进行中的 Promise, 完成后自动从 Map 删除
- **缓存**: 默认 30s TTL, 支持 `invalidateCache` (单条) 和 `invalidateCacheByPrefix` (批量) 手动失效
- **重试**: 3 次, 延迟公式 `1000 * 2^retryCount + random(0, 1000ms)`, 只重试网络错误/5xx/超时

**量化效果：**

| 指标 | 优化前 | 优化后 |
|------|--------|--------|
| currentUser 重复请求 | 每页 4-6 次 | **1 次** (↓80%) |
| 缓存命中响应耗时 | 50-200ms (网络) | **< 5ms** (内存) |
| 弱网请求成功率 | ~70% | **~95%** |

**面试话术要点：**
- 为什么 POST 不去重？—— 有副作用, `withInfra` 默认只对 GET 开启去重
- 为什么有 HTTP 缓存还要前端缓存？—— 前端完全控制失效策略, 配合 mutation 精确清空
- 为什么重试延迟用指数退避+随机抖动？—— 避免惊群效应, 底数 2 是"快速恢复 vs 服务端压力"的平衡

---

### 改造点 2：RBAC 权限体系

**做了什么：** 从单一 `canAdmin` 布尔值重构为 3 角色 × 10 权限的策略模式, 实现路由级菜单过滤 + 按钮级操作控制。

**怎么做的：**

```
src/access.ts                        → 权限定义: Role 枚举 + 10 个语义化权限函数
config/routes.ts                     → 路由级控制: 每个路由的 access 字段驱动菜单过滤
src/components/AccessControl/        → 按钮级控制: 有权限渲染 children, 无权限渲染 fallback
src/pages/Admin.tsx                  → 演示面板: 一键切换角色, 菜单和按钮即时变化
src/hooks/usePermission.ts           → 权限 Hook: is('canDelete') 一行调用
```

**三角色菜单差异：**

| 角色 | 可见菜单 | 核心权限 |
|------|---------|---------|
| Admin (管理员) | 22 项 (全量) | 管理面板 + 效能看板 + 团队管理 + 删除 + 导出 |
| Lead (Team Lead) | 16 项 | 效能看板 + 任务管理 + 审批 + 导出 (不可删除) |
| Member (普通成员) | 10 项 | 个人工作台 + AI 助手 + 个人设置 |

**10 个语义化权限函数：** `canViewAdminPanel` / `canViewFullDashboard` / `canViewPersonalDashboard` / `canManageTeam` / `canCreate` / `canEdit` / `canDelete` / `canApprove` / `canExport` / `canUseChatbot`

**量化效果：**
- 角色: 1 → 3
- 权限定义: 1 个布尔值 → 10 个语义化函数
- 菜单差异化: 2 种 → 3 种 (22/16/10)
- 按钮级控制点: 5 个 (新建/批量删除/批量审批/导出/编辑)

**面试话术要点：**
- 前端权限能被绕过吗？—— 能, 前端是 UI 层展示优化, 真正安全在后端鉴权
- 20 种角色怎么扩展？—— 抽成 JSON 配置文件, 或后端下发动态权限
- AccessControl 和 Umi access 插件区别？—— 互补: 插件管路由, 组件管按钮

---

### 改造点 3：通用组件与 Hooks 封装

**做了什么：** 封装 3 个泛型 Hooks + 2 个通用组件, TypeScript 泛型保证类型安全, 样板代码减少约 30%。

**3 个 Hooks：**

| Hook | 原理 | 复用 |
|------|------|------|
| `useAsyncData<T>` | 泛型四态管理 (data/loading/error/refresh), `useRef` 防竞态 | 5+ 页面 |
| `usePermission` | 封装 `useModel` + `access()`, `is('canDelete')` 一行调用 | 3+ 组件 |
| `useFormModal<T>` | `useReducer` 状态机, 保证 open 和 editingRecord 原子更新 | 表单页面 |

**2 个组件：**

| 组件 | 功能 | 复用 |
|------|------|------|
| `ResultCard` | 四态统一展示: Skeleton / Error+重试 / Empty / children | 8+ 页面 |
| `PageTemplate` | 标准页面壳: PageContainer + ResultCard, 开箱即用 | 多个页面 |

**量化效果：**
- 典型页面状态管理代码减少约 **30%**
- 表单弹窗: 4-6 个 useState → **1 行** `useFormModal()`

**面试话术要点：**
- useAsyncData 和 React Query 区别？—— 轻量 vs 专业; 简单场景不用引入 React Query 复杂度
- useFormModal 为什么用 useReducer？—— 保证 open 和 editingRecord 原子更新, 不可能出现非法状态
- 怎么让新人上手？—— JSDoc 注释 + PageTemplate 开箱即用设计

---

### 改造点 4：渲染性能优化

**做了什么：** 5 个图表组件接入 `React.memo` + Web Vitals 性能监控埋点。

**怎么做的：**
- React DevTools Profiler 定位 → 5 个图表组件加 `React.memo` → Profiler 验证
- `src/utils/performance.ts`: `PerformanceObserver` 监听 LCP/FCP/CLS, 零依赖

**量化效果：**
- 关键组件重渲染次数 **↓50%+**
- Tab 切换时 memo 组件显示 "Did not render"

**面试话术要点：**
- React.memo 什么时候反而更慢？—— props 每次是新引用时, 白白比较 + 100% 重渲染
- INP vs FID？—— INP 是 FID 继任者, 测量整个生命周期的交互延迟

---

### 改造点 5：构建体积优化

**做了什么：** 配置 `codeSplitting: 'bigVendors'` 分包策略 + 自研 Bundle 分析脚本。

**量化效果：**

| 指标 | 优化前 | 优化后 | 变化 |
|------|--------|--------|------|
| JS 总大小 | 7.07 MB | **6.43 MB** | **↓10.0%** |
| 业务代码 | 3.30 MB | **2.70 MB** | **↓18.2%** |

**面试话术要点：**
- bigVendors vs depPerChunk？—— 依赖 < 20 个的项目 bigVendors 更合理
- 分析脚本做什么？—— Top 20 chunk + vendor/app 分类 + 超大文件预警

---

### 改造点 6：长列表虚拟滚动

**做了什么：** 基于 react-window v2 封装 `<VirtualTable>` 通用组件, 支持万级数据流畅滚动。

**原理：** 只渲染可视区 + 缓冲区 (overscan=5) 的 DOM 节点, paddingTop/paddingBottom 撑开滚动条。

**量化效果：**

| 指标 | 普通渲染 | 虚拟滚动 | 变化 |
|------|---------|---------|------|
| 首次渲染耗时 | ~800-1200ms | **~60-120ms** | **↓~90%** |
| 滚动帧率 | 15-25 FPS | **55-60 FPS** | **↑2-3x** |
| JS 堆内存 | ~180-250 MB | **~50-80 MB** | **↓~70%** |
| DOM 节点数 | 10,000+ | **~20** | **↓~99%** |

配套: FPS 实时监控 (`src/utils/fpsMonitor.ts`) + 性能对比演示页 (`src/pages/list/virtual-list/`), 一键切换普通/虚拟模式, 50K 数据流畅滚动。

**面试话术要点：**
- 固定行高 vs 动态行高？—— 表格场景固定 48px, 不需要动态行高的复杂度
- 快速滚动白屏怎么办？—— overscan 调大 / 骨架屏占位 / content-visibility: auto

---

## 四、项目架构

> 让助理理解项目的"骨架", 面试时能画出架构图。

### 启动流程 (数据流)

```
用户访问 → Umi 运行时启动
  → getInitialState() (src/app.tsx)
    → withInfra 包装 queryCurrentUser (请求基础设施)
    → 成功: currentUser 存入全局状态
    → 失败: 重定向 /user/login
  → access.ts 根据 currentUser.access 计算权限
  → ProLayout 根据 routes.ts 的 access 字段过滤菜单
  → 渲染页面
```

### 目录结构要点

```
config/
├── config.ts          # Umi 主配置: codeSplitting/主题/代理/i18n
├── routes.ts          # 路由配置: 每个路由的 access 字段驱动权限过滤
└── defaultSettings.ts # ProLayout 布局设置

src/
├── app.tsx            # 运行时入口: getInitialState + layout + request + rootContainer
├── access.ts          # RBAC 权限定义 (核心!)
├── components/        # 通用组件
│   ├── AccessControl/ #   按钮级权限控制 (核心!)
│   ├── VirtualTable/  #   虚拟滚动表格 (核心!)
│   ├── ResultCard/    #   四态结果展示
│   ├── PageTemplate/  #   标准页面壳
│   └── ErrorBoundary/ #   错误边界 (含离线感知)
├── pages/             # 页面
│   ├── Welcome.tsx    #   欢迎页
│   ├── Admin.tsx      #   RBAC 权限演示面板
│   ├── dashboard/     #   效能看板 (analysis/monitor/workplace)
│   ├── list/          #   列表页 (含 virtual-list 虚拟滚动演示)
│   └── chatbot/       #   AI 助手
├── hooks/             # 自定义 Hooks
│   ├── useAsyncData.ts    # 异步四态管理
│   ├── usePermission.ts   # 权限判断
│   └── useFormModal.ts    # 表单弹窗状态机
├── utils/             # 工具模块
│   ├── requestWithInfra.ts  # 请求基础设施统一入口 (核心!)
│   ├── requestCache.ts      # TTL 内存缓存
│   ├── requestDedup.ts      # 请求去重
│   ├── auth.ts              # Token 管理
│   ├── performance.ts       # Web Vitals 监控
│   └── fpsMonitor.ts        # FPS 实时监控
└── services/          # API 服务层
    └── ant-design-pro/  # OpenAPI 自动生成 (勿手动修改)
```

---

## 五、简历文案 (可直接使用或改写)

### 项目标题

> **TeamHub — 团队协作效能中台** ｜ React · TypeScript · Ant Design · Umi Max
>
> GitHub: [github.com/Careylq/TeamHub](https://github.com/Careylq/TeamHub)

### 项目简介 (2 句版本)

基于 React 19 + Ant Design v6 的全栈效能中台模板进行二次开发，实现 RBAC 三角色权限体系、自研请求基础设施（去重/缓存/重试）、构建优化（分包+Gzip）和万级数据虚拟滚动，覆盖 20+ 页面。

### 亮点子弹列表 (面试挑 4-5 条最有把握的讲)

1. **自研请求基础设施** — 设计 `withInfra` 包装器统一去重(TTL 缓存 + LRU 淘汰)、缓存和指数退避重试，重复请求 **↓80%**，弱网成功率 **↑25pp**（~70% → ~95%）
2. **RBAC 权限体系重构** — 从单一布尔值升级为 3 角色 × 10 语义化权限函数的设计模式，路由级菜单差异化(22/16/10 项) + 自研 `<AccessControl>` 按钮级权限组件(5 个控制点)
3. **通用组件与 Hooks 封装** — TypeScript 泛型封装 3 个 Hooks(`useAsyncData`/`usePermission`/`useFormModal`) + 2 个组件(`ResultCard`/`PageTemplate`)，**8+** 页面复用，样板代码 **↓30%**
4. **渲染性能优化** — 5 图表接入 `React.memo` + Web Vitals(LCP/FCP/CLS)监控埋点，关键组件重渲染 **↓50%**
5. **构建体积优化** — 配置 `bigVendors` 分包策略，JS 总包 **↓10%**(7.07→6.43MB)，业务代码 **↓18%**(3.30→2.70MB)，自研 Bundle 分析脚本
6. **长列表虚拟滚动** — 基于 react-window v2 封装 `<VirtualTable>`，万级数据帧率 **55+ FPS**，内存 **↓70%**(200→60MB)，配套 FPS 实时监控 + 性能对比演示页

### STAR 口述模板 (1 分钟版本)

> 我在 Ant Design Pro v6 模板基础上做了 6 项工程化改造。**最核心的是请求基础设施和权限体系两块。**
>
> 请求基础设施方面，我设计了一个 `withInfra` 包装器，把请求去重、TTL 缓存和指数退避重试三种能力组合在一起，一行代码就能用。去重用 Map 缓存进行中的 Promise，缓存用 LRU 淘汰策略，重试用了指数退避加随机抖动避免惊群效应。最终重复请求减少了 80%，弱网成功率从 70% 提升到 95%。
>
> 权限体系方面，我把原来单一的 `canAdmin` 布尔值重构成了 admin/lead/member 三角色的策略模式，定义了 10 个语义化权限函数。路由层面通过 Umi 的 access 插件做菜单过滤，按钮层面自己写了一个 AccessControl 组件做条件渲染。三种角色看到的菜单分别是 22 项、16 项和 10 项，在 Admin 页面可以一键切换角色实时演示。
>
> 另外还做了通用 Hooks 和组件封装减少样板代码 30%、虚拟滚动让万级数据帧率保持在 55fps、以及构建分包优化让包体积降了 10%。每个改造点都有量化的前后对比数据。

---

## 六、面试高频追问速查

> 助理帮做模拟面试时，用这些问题追问。完整版 (30+ 题) 见 [docs/interview-prep.md](./interview-prep.md)。

### 请求基础设施

| 追问 | 答案要点 |
|------|---------|
| POST 请求去重安全吗？ | 默认只对 GET 开启，有副作用的请求不去重 |
| 和浏览器 HTTP 缓存区别？ | 前端完全控制失效策略，可配合 mutation 精确清空 |
| 重试底数为什么选 2？ | 业界标准，平衡快速恢复和服务端压力 |
| 随机抖动解决什么？ | 惊群效应 — 100 个客户端同时重试打垮服务端 |

### RBAC 权限

| 追问 | 答案要点 |
|------|---------|
| 前端权限能被绕过吗？ | 能，前端是 UI 层优化，安全靠后端鉴权 |
| 20 种角色怎么扩展？ | 抽 JSON 配置 / 后端下发动态权限 |
| AccessControl 和 Umi access 区别？ | 互补：插件管路由级，组件管按钮级 |

### Hooks 封装

| 追问 | 答案要点 |
|------|---------|
| useAsyncData 和 React Query 并存？ | 简单场景用轻量 Hook，复杂场景用 React Query |
| useFormModal 为什么 useReducer？ | 保证 open 和 editingRecord 原子更新 |

### 虚拟滚动

| 追问 | 答案要点 |
|------|---------|
| 固定行高 vs 动态行高？ | 表格固定 48px，不需要动态行高复杂度 |
| 快速滚动白屏？ | 增大 overscan / 骨架屏占位 / content-visibility |
| 50K 数据 80ms 怎么测的？ | Performance 面板录制，纯组件渲染不含外层容器 |

### 跨改造点

| 追问 | 答案要点 |
|------|---------|
| 重做一次会改什么？ | 缓存失效策略 — 引入 mutation 后的自动失效 (乐观失效) |
| 最有争议的技术决策？ | useAsyncData 和 React Query 并存 — 有 trade-off, 团队大了应统一 |

---

## 七、项目关键数据一览表

> 简历优先使用这些数字，最有说服力。

| 改造点 | 关键指标 | 数字 |
|--------|---------|------|
| 请求基础设施 | 重复请求减少 | ↓**80%** (6次→1次) |
| 请求基础设施 | 弱网成功率 | **~95%** (原~70%) |
| 请求基础设施 | 缓存响应耗时 | **< 5ms** (原50-200ms) |
| RBAC 权限 | 角色数量 | 1 → **3** |
| RBAC 权限 | 权限函数 | 1 → **10** |
| RBAC 权限 | 菜单差异化 | **3 种** (22/16/10) |
| RBAC 权限 | 按钮控制点 | **5 个** |
| 组件封装 | 代码减少 | ↓**~30%** |
| 组件封装 | 复用页面 | **8+** |
| 渲染优化 | 重渲染减少 | ↓**50%+** |
| 构建优化 | JS 总包 | ↓**10%** (7.07→6.43MB) |
| 构建优化 | 业务代码 | ↓**18%** (3.30→2.70MB) |
| 虚拟滚动 | 首次渲染 | ↓**~90%** (1s→80ms) |
| 虚拟滚动 | 滚动帧率 | **55-60 FPS** |
| 虚拟滚动 | 内存降低 | ↓**~70%** (200→60MB) |
| 虚拟滚动 | DOM 节点 | ↓**~99%** (10000→20) |

---

## 八、帮你写简历时的注意事项

1. **不要堆砌所有 6 个点** — 实习简历选 4-5 条最有把握的, 每条一句话 + 一个数字
2. **数字是灵魂** — "优化了请求性能" 不如 "重复请求减少 80%"
3. **技术名词要准确** — RBAC 不是 ACL, 指数退避不是线性退避, react-window 不是 react-virtualized
4. **项目名称统一用 TeamHub** — 不要出现 "Ant Design Pro" 作为项目名, 那会被当成模板项目
5. **GitHub 链接一定要放** — 面试官大概率会点开看 README
6. **能力维度要互补** — 如果简历上还有 LobeHub 项目, TeamHub 体现工程化能力, LobeHub 体现 AI 集成能力, 两者不重叠
7. **安全边界是加分项** — 面试时主动说"前端权限是 UI 层优化, 安全靠后端", 说明有前后端安全意识

---

## 九、相关文档

- [docs/interview-prep.md](./interview-prep.md) — 完整面试准备: 6 个改造点 STAR 话术 + 30+ 追问答案 + 量化指标实测步骤
- [docs/project-assessment.md](./project-assessment.md) — 项目评估报告: 优势/短板/改进建议/简历策略
- [README.md](../README.md) — 项目 README (面试官第一印象)
- [CLAUDE.md](../CLAUDE.md) — AI 辅助开发配置 + 项目规范
