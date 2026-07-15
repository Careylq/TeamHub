# TeamHub 项目完整学习路线

> 目标：从零开始，系统性地把 TeamHub 项目的每一行关键代码理解透彻。
> 预计总时长：**5-7 天**（每天 3-4 小时），分 7 个阶段。

---

## 学习地图总览

```
Phase 0  启动项目，建立体感               (0.5h)
Phase 1  理解 Ant Design Pro 框架骨架     (3-4h)
Phase 2  改造点① 请求基础设施             (3-4h)
Phase 3  改造点② RBAC 权限体系            (3-4h)
Phase 4  改造点③ 通用组件与 Hooks 封装    (2-3h)
Phase 5  改造点④⑤⑥ 性能优化 + 构建 + 虚拟滚动 (3-4h)
Phase 6  综合串联 + 面试模拟               (2-3h)
```

每个阶段有明确的 **入口文件** → **阅读顺序** → **验证目标** → **动手练习**。

---

## Phase 0：启动项目，建立体感（0.5 小时）

### 目标

在浏览器里把项目跑起来，用三种角色分别登录，直观感受这个项目"长什么样"。

### 操作步骤

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器（含 Mock 数据）
npm start
# 浏览器访问 http://localhost:8000
```

### 体验清单（按顺序做，每条 3-5 分钟）

| 序号 | 操作 | 观察什么 |
|------|------|---------|
| 1 | 用 `admin` / `ant.design` 登录 | 看左侧菜单 — 这是全量 22 项 |
| 2 | 退出，用 `lead` / `ant.design` 登录 | 对比菜单 — 少了哪些？ |
| 3 | 退出，用 `member` / `ant.design` 登录 | 对比菜单 — 只剩 10 项 |
| 4 | 用 admin 进入「管理面板」(`/admin`) | 看角色切换按钮和权限矩阵 |
| 5 | 在管理面板切换到 Member 角色 | 观察按钮变化 — 哪些变灰了？ |
| 6 | 进入「虚拟滚动」(`/list/virtual-list`) | 点 "普通渲染" → 10K 数据，看卡顿 |
| 7 | 回到虚拟滚动模式 → 50K 数据 | 看 FPS 和内存指标，滚动感受 |
| 8 | 打开 Chrome DevTools → Network | 刷新页面，搜索 `/api/currentUser` 请求数 |

### ✅ Phase 0 验证标准

- [ ] 能说出三种角色各自能看到几个菜单项
- [ ] 能说出虚拟滚动和普通渲染的性能差异（肉眼可见）
- [ ] 能在 Network 面板看到 currentUser 请求只有 1 次

---

## Phase 1：理解框架骨架（3-4 小时）

> 这是理解一切的基石。先搞清楚 Ant Design Pro / Umi Max 框架是怎么运转的，你的改造代码才有上下文。

### 1.1 配置层（45 分钟）

**阅读顺序：**

| 文件 | 重点关注 | 时间 |
|------|---------|------|
| [config/config.ts](../config/config.ts) | `codeSplitting: 'bigVendors'`、`routes`、`proxy`、`plugins`、`antd` | 20min |
| [config/routes.ts](../config/routes.ts) | 每个路由的 `access` 字段、`name` 字段、嵌套结构 | 15min |
| [config/defaultSettings.ts](../config/defaultSettings.ts) | ProLayout 的 title/logo/layout 等 | 5min |
| [config/proxy.ts](../config/proxy.ts) | 开发代理配置 | 5min |

**关键理解：**
- `config/routes.ts` 里的 `access: 'canAdmin'` 是怎么和 `src/access.ts` 里的 `canAdmin` 关联起来的？→ Umi 的 access 插件自动调用 `access()` 函数，匹配返回值中的 key
- `codeSplitting: { jsStrategy: 'bigVendors' }` 做了什么？→ 把 antd、@ant-design/plots 等大依赖合并成独立 chunk

**✅ 检验：** 不看代码，能说出 routes.ts 中权限字段的名字和 access.ts 中函数名的对应关系。

---

### 1.2 运行时入口 — `src/app.tsx`（30 分钟）

**文件：** [src/app.tsx](../src/app.tsx)（219 行，三个导出函数）

| 函数 | 做什么 | 面试考点 |
|------|--------|---------|
| `getInitialState()` | 应用启动时拉用户信息 → 存入全局状态 | `withInfra` 包装 `queryCurrentUser` |
| `layout()` | ProLayout 运行时配置（菜单/头像/国际化） | `ErrorBoundary`、`SettingDrawer` |
| `rootContainer()` | 最外层包裹（OfflineBanner + ErrorBoundary） | `initWebVitals()` 初始化 |

**关键数据流：** `getInitialState()` → 设置 `currentUser` → Umi 全局状态 → `access.ts` 读取角色 → 计算权限 → `routes.ts` 过滤菜单 → ProLayout 渲染

**✅ 检验：** 能画出「用户登录 → 菜单渲染」的完整数据流图（5 个节点）。

---

### 1.3 权限定义 — `src/access.ts`（20 分钟）

**文件：** [src/access.ts](../src/access.ts)（82 行）

**重点理解：**
- `Role` 枚举：三种角色（admin/lead/member）
- 10 个语义化权限函数：`canManageTeam = isAdmin || isLead`
- **策略模式**：不直接暴露角色字符串，组合角色判断生成权限
- 为什么这样设计？→ 新增角色只需加一行判断，路由/组件代码不用改

**✅ 检验：** 假想需求「新增 Designer 角色，有查看看板和 AI 助手权限，不能管理团队」，写出 access.ts 的新增代码。

---

### 1.4 请求配置 — `src/requestErrorConfig.ts`（15 分钟）

**文件：** [src/requestErrorConfig.ts](../src/requestErrorConfig.ts)（118 行）

| 机制 | 位置 | 作用 |
|------|------|------|
| Token 注入 | `requestInterceptors` | 从 localStorage 读 token → 附加到 Authorization 头 |
| 业务错误处理 | `errorThrower` + `errorHandler` | 按 showType 分级展示（message/notification/redirect） |
| 网络错误处理 | `errorHandler` 最后分支 | 离线/无响应/请求错误分别提示 |

**✅ 检验：** 说出请求从发出到错误展示经历的 4 个环节（拦截器 → 发送 → 响应 → 错误处理）。

---

### 1.5 Mock 层（15 分钟）

| 文件 | 内容 |
|------|------|
| [mock/user.ts](../mock/user.ts) | **核心**：login 接口一一把 account 设为对应角色 |
| [mock/route.ts](../mock/route.ts) | 路由权限配置 |
| [mock/notices.ts](../mock/notices.ts) | 通知消息 |
| [mock/listTableList.ts](../mock/listTableList.ts) | 规则列表 CRUD 数据 |

**关键理解：** `POST /api/login/account` 的逻辑：
- `admin/ant.design` → `access = 'admin'`
- `lead/ant.design` → `access = 'lead'`
- `member/ant.design` → `access = 'member'`

**✅ 检验：** 能解释为什么登录后 `GET /api/currentUser` 返回的角色取决于刚才登录的账号。

---

### 1.6 请求链路全景串联（30 分钟）

用 admin 登录，打开 Chrome DevTools Network 面板，追踪一次完整的 `/api/currentUser` 请求：

```
1. 前端调用 getInitialState() → queryCurrentUser()
   ├── 应用 withInfra() 包装器
   │   ├── Step 1: 检查 requestCache 有没有缓存 → 无
   │   ├── Step 2: 检查 pendingRequests 有没有进行中的 → 无
   │   └── Step 3: 发起实际请求
   ├── 经过 requestInterceptors → 注入 Authorization: Bearer token
   ├── 经过 Umi request → axios → HTTP GET /api/currentUser
   ├── Mock 拦截 → mock/user.ts 返回 currentUser 数据
   ├── 经过 errorThrower → 检查 success 字段
   ├── withInfra Step 4: 写缓存（下次 30s 内直接返回）
   └── 返回 data → setInitialState
2. access.ts 读取 currentUser.access → 计算权限对象
3. ProLayout 读取权限对象 → 过滤菜单 → 渲染
```

**✅ Phase 1 验证标准：**
- [ ] 能不看代码画出上述请求链路图
- [ ] 能说出 Umi 的 `access` 插件、`initialState` 插件、`request` 插件各自的职责
- [ ] 能解释为什么 config/routes.ts 中每个路由的 `access` 字段是一个字符串而不是函数

---

## Phase 2：改造点 ① — 请求基础设施（3-4 小时）

> 这是 6 个改造点中 **最底层** 的模块，其他改造点（权限、页面数据加载）都依赖它。必须第一个学深。

### 2.1 请求去重 — `src/utils/requestDedup.ts`（40 分钟）

**文件：** [src/utils/requestDedup.ts](../src/utils/requestDedup.ts)（108 行）

**核心机制：**

```
Map<string, Promise> → key = JSON.stringify({ method, url, params, data })

请求进来 → pendingRequests.get(key)
  ├── 命中 → 返回已有 Promise（复用！）
  └── 未命中 → 执行请求 → promise.finally(() => delete key) → set(key, promise)
```

**提问自己：**
- 如果两个请求参数顺序不同但内容相同，key 一样吗？→ `JSON.stringify` 保证一样
- POST 请求会被去重吗？→ `isSerializable` 过滤 FormData/Blob/File
- 请求完成后为什么要把 key 删掉？→ 否则下次相同请求永远不会重新发起

**✅ 检验：** 自己能写出 `withDedup` 的核心逻辑（10 行内）。

---

### 2.2 TTL 缓存 — `src/utils/requestCache.ts`（30 分钟）

**文件：** [src/utils/requestCache.ts](../src/utils/requestCache.ts)（122 行）

**核心机制：**

```
Map<string, CacheEntry<T>> → CacheEntry = { data, timestamp, ttl }

get(key) → entry.timestamp + entry.ttl > Date.now() ?
  ├── 是 → 返回 data
  └── 否 → delete key → 返回 undefined

set(key, data, ttl) → size >= MAX(50) → 删最旧的 key（LRU）
```

**提问自己：**
- 为什么用内存 Map 而不是 localStorage？→ 避免序列化开销，支持任意类型，不存在存储限制
- LRU 淘汰是怎么做的？→ `Map.keys().next().value` 取第一个（最旧），不是真正的双向链表 LRU
- `invalidateByPrefix` 有什么用？→ mutation 成功后批量清空相关缓存，如删了 rule 后清 `/api/rule*`

**✅ 检验：** 说出缓存的三层失效策略：TTL 自动 / 单条手动 / 前缀批量。

---

### 2.3 统一包装器 — `src/utils/requestWithInfra.ts`（1 小时）

**文件：** [src/utils/requestWithInfra.ts](../src/utils/requestWithInfra.ts)（187 行）

**核心 — 流水线执行顺序：**
```
读缓存 → 去重检查 → 发起请求（带重试） → 写缓存
```

**重试机制：**
- 3 次重试，延迟公式：`baseDelay * 2^retryCount + random(0, jitterMax)`
- 实际延迟：第 1 次 ~1-2s，第 2 次 ~2-3s，第 3 次 ~4-5s
- 只重试：网络错误、408/429/500/502/503/504、超时
- 不重试：400/401/403/404（客户端错误）、已达最大次数

**提问自己：**
- 为什么指数退避的底数是 2 而不是 1.5 或 3？→ 业界标准，平衡恢复速度和服务器压力
- 为什么不加重试抖动（jitter）会怎样？→ 惊群效应：100 个客户端同时重试打垮服务器
- 缓存和去重的执行顺序为什么是先缓存后去重？→ 读缓存命中直接跳过所有网络操作，最快

**✅ 检验：** 自己画出 `withInfra` 的执行流程图（4 个分支判断）。

---

### 2.4 Token 管理 — `src/utils/auth.ts`（10 分钟）

**文件：** [src/utils/auth.ts](../src/utils/auth.ts)（46 行）

简单模块，但要注意面试追问：
- localStorage 存 token vs httpOnly cookie？→ localStorage 有 XSS 风险，生产用 cookie
- 这里为什么用 localStorage？→ Mock 项目够用，在代码注释里主动说了安全边界

---

### 2.5 实战练习（1 小时）

**练习 1：验证去重效果**
```bash
npm start
# 打开 Chrome DevTools → Network → 勾选 "Disable cache"
# 刷新页面 → 搜索 /api/currentUser → 应该只有 1 次请求
```

**练习 2：验证缓存效果**
```js
// 在 src/utils/requestCache.ts 的 get() 函数内临时加：
const result = cacheStore.get(key);
console.log(`[Cache] ${key}: ${result ? 'HIT 🎯' : 'MISS ⚠️'} — ${cacheStore.size} entries`);
```
切换几个页面，再回到首页，观察控制台输出 "HIT" 还是 "MISS"。

**练习 3：验证重试效果**
```bash
# Chrome DevTools → Network → Throttling → Slow 3G
# 刷新页面，观察控制台是否有错误恢复
```

**练习 4：改造 — 让缓存支持 lead 角色**
需求：lead 角色的 currentUser 缓存 TTL 应该是 60s（admin 是 30s）。
你怎么改 `withInfra` 来支持这个？（不改代码，说出思路即可）

---

### ✅ Phase 2 验证标准

- [ ] 能画出请求去重的 Map 状态变化图（空 → 1 个请求 → 第 2 个相同请求 → 请求完成 → Map 恢复空）
- [ ] 能解释请求重试的延迟公式每个变量的含义
- [ ] 能说出 `invalidateCache` 的两个实际使用场景（删 rule 后清列表缓存、退出登录后清所有缓存）
- [ ] 完成至少 2 个实战练习并能解释观察到的现象

---

## Phase 3：改造点 ② — RBAC 权限体系（3-4 小时）

> 面试的重头戏。不仅要知道怎么写的，更要知道 **为什么这样设计**。

### 3.1 权限定义 — `src/access.ts`（精读，30 分钟）

**文件：** [src/access.ts](../src/access.ts)（82 行）

这次重读时关注 **设计决策**：

| 设计决策 | 为什么这样做 |
|---------|------------|
| 用 `Role` 枚举而不是字符串 | 类型安全，IDE 自动补全，重构时编译器报错 |
| 权限函数名是动词+名词 | `canDelete` 比 `deletePermission` 更语义化 |
| `canManageTeam = isAdmin \|\| isLead` | 不暴露角色，通过组合表达权限——策略模式 |
| 保留了旧的 `canAdmin` 并标记 deprecated | 向后兼容旧代码，渐进式迁移 |
| 新增角色只需加一个 boolean | `isDesigner = role === Role.Designer`，然后改权限函数 |

**提问自己：**
- 如果需求变成 «Lead 在周末不能删除数据»，怎么改？→ 在 `canDelete` 中加 `&& !(isLead && isWeekend())`
- 为什么权限在 access.ts 用函数（带逻辑）而不是直接一个 JSON 配置文件？→ 支持复杂判断逻辑

---

### 3.2 路由级权限控制 — `config/routes.ts`（精读，20 分钟）

**文件：** [config/routes.ts](../config/routes.ts)（316 行）

**关注所有带 `access` 字段的路由：**

| 路由 | access 值 | 谁可见 |
|------|----------|--------|
| `/admin` | `canAdmin` | 仅 admin |
| `/dashboard` 父级 | `isLoggedIn` | 全员（登录后） |
| `/dashboard/analysis` | `canViewFullDashboard` | admin + lead |
| `/dashboard/monitor` | `canViewFullDashboard` | admin + lead |
| `/dashboard/workplace` | `canViewPersonalDashboard` | 全员 |
| `/form/*` | `canManageTeam` | admin + lead |
| `/list/search/*` | `canManageTeam` | admin + lead |
| `/list/table-list` | `canManageTeam` | admin + lead |
| `/list/virtual-list` | `canManageTeam` | admin + lead |
| `/list/basic-list` | `canViewPersonalDashboard` | 全员 |
| `/list/card-list` | `canViewPersonalDashboard` | 全员 |
| `/profile/advanced` | `canManageTeam` | admin + lead |

**关键理解：** 父级路由有 `isLoggedIn` → 子路由各自有更严格的 access → Umi 取**最严格**的（登录 + 角色）做交集。

---

### 3.3 按钮级权限控制 — `src/components/AccessControl/`（30 分钟）

**文件：** [src/components/AccessControl/index.tsx](../src/components/AccessControl/index.tsx)（51 行）

**设计分析：**
```tsx
// 核心逻辑（仅 5 行）
const permissions = accessFn(initialState);  // 计算所有权限
const allowed = permissions[permission];      // 取当前按钮对应权限
return allowed ? children : fallback;         // 条件渲染
```

**`fallback` 为什么重要？**
- 有 fallback → 用户看到禁用的按钮，知道 "有这个功能但我没权限"
- 无 fallback (fallback=null) → 按钮完全消失，用户不知道有这个功能

**提问自己：**
- 为什么 `permission` 类型是 `keyof ReturnType<typeof accessFn>`？→ 保证传入的 permission 一定是 access.ts 中定义的 key，拼写错误编译器会报错
- `<AccessControl>` 和 Umi 的 `access` 插件有什么区别？→ 互补：插件管「这个页面能不能进」，组件管「这个按钮能不能点」

---

### 3.4 Admin 演示页 — `src/pages/Admin.tsx`（30 分钟）

**文件：** [src/pages/Admin.tsx](../src/pages/Admin.tsx)（289 行）

**三个板块：**
1. **角色切换区**（3 个按钮）→ 调用 `setInitialState` 直接改 `currentUser.access`
2. **权限矩阵**（Table）→ 一目了然看 10 个权限在 3 个角色上的分布
3. **按钮级权限演示**（5 个 AccessControl 实例）→ 切换角色看按钮实时变化

**面试话术要点：**
- "这个页面可以一键切换角色，面试官可以直观看到菜单和按钮的实时变化"
- "生产环境中角色由后端接口返回，前端不可自行切换——这个页面里写的注意事项明确说了这一点"

---

### 3.5 `usePermission` Hook — `src/hooks/usePermission.ts`（15 分钟）

**文件：** [src/hooks/usePermission.ts](../src/hooks/usePermission.ts)（51 行）

**设计要点：**
- `useMemo` 缓存权限计算结果 → 只有 `initialState` 变化时才重新计算
- 返回 `is()` 函数而不是静态 boolean → 让调用方在条件渲染中灵活使用
- 同时暴露 `isAdmin/isLead/isMember` 快捷方式 → 方便快捷判断

---

### 3.6 权限在 table-list 页面的实际应用（20 分钟）

**文件：** [src/pages/table-list/index.tsx](../src/pages/table-list/index.tsx)（362 行）

**找到 3 处 AccessControl 的使用：**

| 位置 | permission | fallback |
|------|-----------|----------|
| `toolBarRender` (新建按钮) | `canCreate` | 无（不展示） |
| `FooterToolbar` (批量删除) | `canDelete` | 无 |
| `FooterToolbar` (批量审批) | `canApprove` | 无 |

还有一处在 `handleRemove` 函数中：`is('canDelete')` — **前端守卫**，即使绕过 UI 直接调函数也能拦截。

---

### 3.7 实战练习（45 分钟）

**练习 1：新增 Designer 角色**
需求：Designer 能看到 Dashboard 所有页面、个人工作台、AI 助手，但不能管理团队、不能删除、不能编辑。按以下步骤完成：
1. `access.ts`：加 `Role.Designer = 'designer'`，加角色判断，调整权限函数
2. `mock/user.ts`：`POST /api/login/account` 加 `designer` / `ant.design` 分支
3. `config/routes.ts`：检查现有 access 是否需要调整

**练习 2：验证权限控制**
用 member 登录 → 访问 `/list/table-list` → 确认新建按钮不展示 → 切换到 admin → 确认所有按钮恢复。

**练习 3：给删除按钮加 fallback**
把 [table-list/index.tsx](../src/pages/table-list/index.tsx) 中批量删除的 AccessControl 加上 `fallback={<Button disabled>删除 (仅管理员)</Button>}`，用 lead 登录看效果。

---

### ✅ Phase 3 验证标准

- [ ] 能说出 3 角色 × 10 权限的完整矩阵（不看代码）
- [ ] 能解释为什么前端权限可被绕过，以及后端该怎么防
- [ ] 能说出 AccessControl 组件的 3 个 props 及各自作用
- [ ] 完成练习 1（新增角色），能做到用新角色登录后菜单正确过滤

---

## Phase 4：改造点 ③ — 通用组件与 Hooks 封装（2-3 小时）

> 这体现了你的 **抽象能力和 TypeScript 泛型掌握程度**。

### 4.1 `useAsyncData<T>`（30 分钟）

**文件：** [src/hooks/useAsyncData.ts](../src/hooks/useAsyncData.ts)（103 行）

**核心机制：**

| 问题 | 解决方案 |
|------|---------|
| 组件卸载后 setState（内存泄漏） | `mountedRef` 追踪卸载状态 |
| 旧请求结果覆盖新请求（竞态） | `requestIdRef` 序列号，只取最新 |
| refresh 引用不稳定导致子组件重渲染 | `useCallback` 稳定引用 |
| 泛型 T 自动推断类型 | `useAsyncData(() => fetchUser())` → data 自动是 `User` 类型 |

**提问自己：**
- 如果请求进行了 3 次重试，`requestIdRef` 的变化过程是怎样的？→ `++requestIdRef.current` 只执行一次，所以 requestId 只在 `execute` 调用时递增，重试循环内不变
- `mountedRef` 和 `requestIdRef` 有什么区别？→ 前者防组件卸载，后者防请求覆盖

**✅ 检验：** 能说出 useAsyncData 和 React Query 的三个区别（复杂度/缓存策略/适用场景）。

---

### 4.2 `useFormModal<T>`（25 分钟）

**文件：** [src/hooks/useFormModal.ts](../src/hooks/useFormModal.ts)（73 行）

**状态机设计（精华所在）：**

```
        OPEN_CREATE           OPEN_EDIT(record)
CLOSED ────────────→ CREATE  ←──────────────── CLOSED
                         │                        ↑
                         └── CLOSE ───────────────┘
```

**为什么不用 3 个 useState？**
```tsx
// ❌ 多个 useState — 可能产生非法状态
const [open, setOpen] = useState(false);
const [editingRecord, setEditingRecord] = useState(null);  // open=true 但 record=undefined？

// ✅ useReducer — 原子性更新，不可能出现非法状态
dispatch({ type: 'OPEN_EDIT', record }); // open=true 和 record=T 同时生效
```

**提问自己：**
- 状态机有几种状态？→ 3 种：CLOSED / CREATE(=open+record=null) / EDIT(=open+record=T)
- 为什么 `isEdit` 不单独存储？→ 从 `editingRecord !== null` 推导，单一数据源

---

### 4.3 `ResultCard`（20 分钟）

**文件：** [src/components/ResultCard/index.tsx](../src/components/ResultCard/index.tsx)（83 行）

**四态优先级（if/else 链）：**
```
loading → error → isEmpty → children
```

**为什么用 Skeleton 而不是 Spin？**
- Spin 只在页面中心转圈，用户不知道页面结构
- Skeleton 模拟了真实内容的形状，用户感知等待时间更短

**✅ 检验：** 能说出为什么 error 判断在 isEmpty 前面（error 状态下即使数据为空也应该展示错误而非空状态）。

---

### 4.4 `PageTemplate`（15 分钟）

**文件：** [src/components/PageTemplate/index.tsx](../src/components/PageTemplate/index.tsx)（83 行）

**组合模式：** PageContainer (外层壳) + ResultCard (四态处理) = 标准页面模板

好处：新页面只需传 props，不需要自己写 if/else 四态判断。

---

### 4.5 `ErrorBoundary`（15 分钟）

**文件：** [src/components/ErrorBoundary/index.tsx](../src/components/ErrorBoundary/index.tsx)（161 行）

**亮点：**
- Class Component（Error Boundary 必须用 class，这是 React 的限制）
- **离线感知**：chunk 加载失败 + 离线 → 提示"请检查网络"
- **自动恢复**：网络恢复时检测到是 chunk 错误 → 自动 `window.location.reload()`
- **重试机制**：通过改变 `retryCount` → 改变 children 的 key → React 强制 remount → 重新 import() chunk

---

### 4.6 实战练习（30 分钟）

**练习 1：统计复用**
```bash
grep -r "useAsyncData" src/ --include="*.tsx" | grep -v "useAsyncData.ts" | wc -l
grep -r "usePermission" src/ --include="*.tsx" | grep -v "usePermission.ts" | wc -l
grep -r "ResultCard" src/ --include="*.tsx" | grep -v "ResultCard/index.tsx" | wc -l
```

**练习 2：给一个现有页面加上 PageTemplate**
找一个还没用 PageTemplate 的页面，改成用 PageTemplate。观察代码减少了多少行。

---

### ✅ Phase 4 验证标准

- [ ] 能手写 `useFormModal` 的 reducer 函数（10 行内）
- [ ] 能解释 `useRef` 在 `useAsyncData` 中的两个用途（防卸载 + 防竞态）
- [ ] 能说出 ErrorBoundary 中 `retryCount` 触发 remount 的原理

---

## Phase 5：改造点 ④⑤⑥ — 性能优化 + 构建 + 虚拟滚动（3-4 小时）

### 5.1 Web Vitals 监控 — `src/utils/performance.ts`（30 分钟）

**文件：** [src/utils/performance.ts](../src/utils/performance.ts)（146 行）

**四个 PerformanceObserver 实例：**

| Observer | 监听类型 | 指标 | Google 标准（good） |
|----------|---------|------|-------------------|
| LCP | `largest-contentful-paint` | 最大内容绘制 | < 2.5s |
| CLS | `layout-shift` | 累计布局偏移 | < 0.1 |
| FCP | `paint` | 首次内容绘制 | < 1.8s |
| INP | `first-input` | 交互延迟 | < 200ms |

**提问自己：**
- 为什么 INP 用 `first-input` 而不是所有输入的统计？→ 当前是简化版实现，生产环境建议用 `web-vitals` npm 包获取准确 INP
- `buffered: true` 的作用？→ 即使 Observer 在事件发生后注册，也能拿到之前的事件

---

### 5.2 FPS 监控 — `src/utils/fpsMonitor.ts`（20 分钟）

**文件：** [src/utils/fpsMonitor.ts](../src/utils/fpsMonitor.ts)（75 行）

**`measureFPS` vs `createFPSCounter` 的区别：**
- `measureFPS`：一次性测量，2 秒后返回平均值（用于基准测试）
- `createFPSCounter`：持续回调，每 500ms 报告一次帧率（用于实时显示）

**原理：** `requestAnimationFrame` 每秒约 60 次回调，统计 callback 次数 / 时间 = FPS。

---

### 5.3 虚拟滚动表格 — `src/components/VirtualTable/`（45 分钟）

**文件：** [src/components/VirtualTable/index.tsx](../src/components/VirtualTable/index.tsx)（143 行）

**核心原理（必须理解到能画图的程度）：**

```
┌─────────────────────────────────┐
│  paddingTop = visibleStart * 48 │ ← 不可见区域（撑高）
├─────────────────────────────────┤
│  Row 7  (可视区第1行)            │ ← 实际渲染的 DOM
│  Row 8                          │
│  ...                            │
│  Row 18 (可视区最后一行)          │
├─────────────────────────────────┤
│  paddingBottom                  │ ← 不可见区域（撑高）
└─────────────────────────────────┘

可视区计算: visibleStart = floor(scrollTop / 48)
           visibleCount = ceil(600 / 48) = 13
           overscan = 5 (上下各多渲染 5 行)
           实际渲染: 13 + 5*2 = ~23 行
```

**提问自己：**
- 为什么要有 overscan？→ 快速滚动时，如果只渲染可视区，新行来不及渲染会出现白屏
- overscan 设为 0 会怎样？设为 20 会怎样？→ 0 = 可能白屏，20 = 安全但浪费性能
- 滚动条是怎么「骗」用户的？→ 用 paddingTop/paddingBottom 撑开高度，用户感觉像全量渲染

---

### 5.4 虚拟滚动演示页 — `src/pages/list/virtual-list/`（20 分钟）

**文件：** [src/pages/list/virtual-list/index.tsx](../src/pages/list/virtual-list/index.tsx)（213 行）

**对比两种模式：**
- `virtual=true` → react-window List，只渲染 ~23 个 DOM 节点
- `virtual=false` → antd Table + pagination，渲染全部 DOM

**性能指标面板：** FPS（createFPSCounter）+ 渲染耗时（requestAnimationFrame 差值）+ JS 堆内存（performance.memory）

---

### 5.5 构建优化（20 分钟）

**关键配置（在 `config/config.ts`）：**
- `codeSplitting: { jsStrategy: 'bigVendors' }` → 大依赖独立 chunk
- `hash: true` → 文件名带 content hash，长期缓存
- `ignoreMomentLocale: true` → dayjs 不需要 locale 文件

**分析脚本（`scripts/analyze-bundle.js`）：** 遍历 dist/ → 按大小排序 → 分类 vendor/app → 超大文件标记。

---

### 5.6 React.memo 优化（15 分钟）

**在 Dashboard 页面的 5 个图表组件上应用：**

```bash
grep -r "React.memo\|memo(" src/pages/dashboard/ --include="*.tsx"
```

**为什么只对图表加 memo？**
- 图表组件渲染成本高（Canvas/SVG 绘制）
- Tab 切换时图表数据不变 → props 没变 → memo 跳过渲染
- 简单文本组件不值得加 memo（比较开销 > 渲染开销）

---

### 5.7 实战练习（1 小时）

**练习 1：Profiler 验证 memo**
```bash
npm start
# 安装 React DevTools → Profiler 标签 → 录制 → 切换 SalesCard Tab 3 次 → 停止
# 观察：IntroduceRow（memo 组件）应显示 "Did not render"
```

**练习 2：虚拟滚动 50K 测试**
访问 `/list/virtual-list` → 选 50K → 切换普通渲染 → 观察页面卡死。切回虚拟滚动 → 观察流畅性。

**练习 3：Bundle 分析**
```bash
npm run build
node scripts/analyze-bundle.js
# 观察输出：Top 20 chunk / vendor vs app 占比 / 超大文件警告
```

---

### ✅ Phase 5 验证标准

- [ ] 能画出虚拟滚动的可视区/缓冲区/padding 结构图
- [ ] 能解释 `overscanCount` 的含义和默认值（5）
- [ ] 能说出 LCP/FCP/CLS 各自的 Google 优秀标准值
- [ ] 完成 Profiler 验证，截图火焰图中 "Did not render" 的组件

---

## Phase 6：综合串联 + 面试模拟（2-3 小时）

### 6.1 架构全景图（30 分钟）

**自己动手画（推荐用纸笔或 Excalidraw）：**

```
┌──────────────────────────────────────────────────────┐
│                    浏览器加载                          │
│                        │                              │
│              Umi Max 运行时启动                        │
│                        │                              │
│         ┌──────────────┼──────────────┐              │
│         │              │              │               │
│   getInitialState  access.ts    config/routes.ts     │
│   (拉用户信息)     (算权限)      (路由过滤)            │
│         │              │              │               │
│     withInfra     10个权限函数    access 字段          │
│   ┌────┼────┐      │              │               │
│  去重 缓存 重试     └──────┬───────┘               │
│                           │                          │
│                    ProLayout 渲染                    │
│                    (菜单 + 内容区)                     │
│                           │                          │
│              ┌────────────┼────────────┐            │
│              │            │            │             │
│         AccessControl  ResultCard  VirtualTable     │
│         (按钮级权限)   (四态展示)   (虚拟滚动)        │
│                           │                          │
│                    PerformanceObserver               │
│                    (Web Vitals 监控)                  │
└──────────────────────────────────────────────────────┘
```

---

### 6.2 数据流串联（30 分钟）

**追踪一个完整场景：admin 登录后访问 table-list 页面，执行批量删除**

```
1. 登录 → POST /api/login/account {"username":"admin","password":"ant.design"}
   → mock/user.ts 设置 access='admin' → 返回 currentAuthority: 'admin'

2. 页面跳转 → getInitialState() → withInfra(queryCurrentUser)
   → GET /api/currentUser → access='admin' → 写缓存 → 返回

3. access.ts → isAdmin=true → canDelete=true → canCreate=true → canApprove=true

4. ProLayout → 读取 routes.ts → canManageTeam=true → table-list 菜单可见

5. table-list 页面渲染
   → AccessControl permission="canCreate" → allowed=true → 显示新建按钮
   → FooterToolbar → AccessControl permission="canDelete" → 显示删除按钮

6. 用户勾选 3 行 → 点批量删除
   → handleRemove → is('canDelete')=true → delRun → 成功 → invalidateQueries

7. 生产环境中：后端收到 DELETE 请求 → JWT 验证 → 查 DB 角色 → 判断权限 → 执行删除
```

---

### 6.3 默写 6 个改造点（30 分钟）

**不看任何资料，用自己的话写出：**

| 改造点 | 写了什么 | 为什么做 | 怎么实现的 | 效果数据 |
|--------|---------|---------|-----------|---------|
| ① 请求基础设施 | | | | |
| ② RBAC 权限 | | | | |
| ③ 组件封装 | | | | |
| ④ 渲染优化 | | | | |
| ⑤ 构建优化 | | | | |
| ⑥ 虚拟滚动 | | | | |

写完对照 [docs/interview-prep.md](./interview-prep.md) 检查遗漏。

---

### 6.4 模拟面试（30 分钟）

找一个人（朋友/同学），让他从下面的追问题库中随机抽 10 题问。白板作答，控制在 1-2 分钟/题。

**高频必考 10 题：**

1. 你的请求去重是怎么处理 POST 请求的？
2. 前端权限控制能被绕过吗？后端怎么保证安全？
3. `useFormModal` 为什么用 `useReducer` 而不是多个 `useState`？
4. `useAsyncData` 和 React Query 有什么区别？
5. react-window 的固定行高和动态行高有什么区别？你为什么选固定？
6. 重试机制的指数退避为什么选底数 2？不做随机抖动会怎样？
7. 如果角色从 3 种扩展到 20 种，权限体系怎么改？
8. `<AccessControl>` 和 Umi 的 `access` 插件有什么区别？
9. 你的缓存和浏览器 HTTP 缓存有什么区别？
10. 这六个改造点里，如果让你重做一次，哪个地方会做不同的选择？

**完整 30+ 题库** 在 [docs/interview-prep.md](./interview-prep.md) 第三、四章。

---

### 6.5 改造代码验证理解（30 分钟）

选 2-3 个小改动，动手改，看效果：

| 改动 | 目的 | 验证方法 |
|------|------|---------|
| 给 lead 也加上 `canDelete` | 验证权限修改链路 | 用 lead 登录，看删除按钮是否出现 |
| 把 `cacheTTL` 从 30s 改为 5s | 验证缓存机制 | Network 面板观察 `/api/currentUser` 请求间隔 |
| 把 `overscanCount` 从 5 改为 0 | 验证虚拟滚动缓冲区 | 快速滚动观察是否出现白屏 |
| 在 `withInfra` 里加 `console.log` | 验证执行顺序 | 看缓存→去重→请求→写缓存的调用顺序 |

---

### ✅ Phase 6 验证标准

- [ ] 能不看代码画出项目的完整架构图
- [ ] 能脱稿把 6 个改造点各讲 1 分钟（含量化数据）
- [ ] 能回答 10 题高频追问中 ≥ 8 题
- [ ] 完成了至少 2 个代码改动，验证了理解

---

## 附录 A：关键文件索引（按学习顺序）

```
配置层 (Phase 1)
├── config/config.ts              # Umi 主配置
├── config/routes.ts              # 路由 + access 字段
├── config/defaultSettings.ts     # ProLayout 设置
└── config/proxy.ts               # 开发代理

运行时 (Phase 1)
├── src/app.tsx                   # 三大导出函数 (getInitialState/layout/rootContainer)
├── src/access.ts                 # RBAC 权限定义 (核心!)
├── src/requestErrorConfig.ts     # 请求错误处理 + Token 注入
└── src/global.tsx                # Tailwind CSS 入口

请求基础设施 (Phase 2)
├── src/utils/requestDedup.ts     # 请求去重
├── src/utils/requestCache.ts     # TTL 缓存
├── src/utils/requestWithInfra.ts # 统一包装器 (核心!)
└── src/utils/auth.ts             # Token 管理

权限体系 (Phase 3)
├── src/access.ts                 # (重读)
├── config/routes.ts              # (重读)
├── src/components/AccessControl/ # 按钮级权限
├── src/hooks/usePermission.ts    # 权限 Hook
├── src/pages/Admin.tsx           # 演示面板
└── src/pages/table-list/index.tsx # 权限实际应用

组件封装 (Phase 4)
├── src/hooks/useAsyncData.ts     # 异步四态管理
├── src/hooks/useFormModal.ts     # 表单弹窗状态机
├── src/components/ResultCard/    # 四态展示
├── src/components/PageTemplate/  # 标准页面壳
└── src/components/ErrorBoundary/ # 错误边界

性能优化 (Phase 5)
├── src/utils/performance.ts      # Web Vitals
├── src/utils/fpsMonitor.ts       # FPS 监控
├── src/components/VirtualTable/  # 虚拟滚动
└── src/pages/list/virtual-list/  # 虚拟滚动演示
```

## 附录 B：概念速查表

| 概念 | 一句话解释 | 对应文件 |
|------|----------|---------|
| **Umi Max** | React 脚手架，内置路由/布局/权限/请求插件 | config/ |
| **ProLayout** | antd 的企业级布局组件，自动生成菜单和面包屑 | app.tsx → layout() |
| **initialState** | Umi 的全局状态，`getInitialState()` 的返回值所有组件可访问 | app.tsx |
| **access 插件** | Umi 权限插件，调用 `access.ts` 返回值过滤路由 | access.ts + routes.ts |
| **request 插件** | Umi 请求插件（基于 axios），统一配置 errorConfig | requestErrorConfig.ts |
| **withInfra** | 自研请求包装器：去重 + 缓存 + 重试 | utils/requestWithInfra.ts |
| **TTL** | Time To Live，缓存过期时间，默认 30s | utils/requestCache.ts |
| **LRU** | Least Recently Used，缓存淘汰策略，删最旧的 | utils/requestCache.ts |
| **指数退避** | 重试延迟 = 2^attempt × baseDelay | utils/requestWithInfra.ts |
| **惊群效应** | 多客户端同时重试 → 加随机抖动（jitter）分散请求 | utils/requestWithInfra.ts |
| **RBAC** | Role-Based Access Control，基于角色的权限控制 | access.ts |
| **策略模式** | 用函数组合角色判断而非硬编码角色字符串 | access.ts |
| **竞态条件** | 旧请求结果覆盖新请求 → 用 requestIdRef 解决 | hooks/useAsyncData.ts |
| **状态机** | 用 reducer 保证状态原子更新，避免非法中间状态 | hooks/useFormModal.ts |
| **LCP** | Largest Contentful Paint，< 2.5s 为优 | utils/performance.ts |
| **INP** | Interaction to Next Paint，FID 的继任者 | utils/performance.ts |
| **CLS** | Cumulative Layout Shift，< 0.1 为优 | utils/performance.ts |
| **overscan** | 虚拟滚动缓冲区行数，防快速滚动白屏 | components/VirtualTable/ |
| **codeSplitting** | Utoopack 分包策略，bigVendors = 大依赖独立 chunk | config/config.ts |

## 附录 C：和助理协作时的分工建议

如果你让助理帮你准备面试，可以这样分工：

| 你（自己） | 助理（AI 或人） |
|-----------|---------------|
| 读代码、改代码、运行验证 | 帮你做模拟面试（按追问表提问） |
| 理解技术原理、画架构图 | 帮你在模拟面试中录像 + 回看找问题 |
| 准备 STAR 话术的口述 | 计时 + 反馈语速/逻辑/遗漏 |
| GitHub README 美化 | 润色简历文案 |
| 记薄弱点清单 | 针对薄弱点多轮追问直到你答顺 |

---

> **核心理念：** 6 个改造点你不用每个都讲到大师级水平。大二实习面试的期望是 **"把 4-5 个点讲清楚、有量化数据、能回应 2-3 层追问"**。这份路线图就是帮你达到这个标准的。
>
> 如果时间不够，优先级排序：**Phase 2 (请求) > Phase 3 (权限) > Phase 6 (串联+模拟) > Phase 5 (性能) > Phase 4 (组件) > Phase 1 (骨架)**。
