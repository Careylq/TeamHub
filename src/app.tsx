import { LinkOutlined } from '@ant-design/icons';
import type { Settings as LayoutSettings } from '@ant-design/pro-components';
import { SettingDrawer } from '@ant-design/pro-components';
import type { RequestConfig, RunTimeLayoutConfig } from '@umijs/max';
import { history, Link } from '@umijs/max';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import React from 'react';

// Initialize dayjs plugins globally
dayjs.extend(relativeTime);

import { AvatarDropdown, DocLink, ErrorBoundary, Footer, LangDropdown, OfflineBanner, VersionDropdown } from '@/components';
import { currentUser as queryCurrentUser } from '@/services/ant-design-pro/api';
import { auth } from '@/utils/auth';
import { initWebVitals } from '@/utils/performance';
import defaultSettings from '../config/defaultSettings';
import { errorConfig } from './requestErrorConfig';

const isDev = process.env.NODE_ENV === 'development';
const loginPath = '/user/login';

/**
 * getInitialState — Umi 运行时配置: 应用启动时执行一次
 *
 * ★ 职责 (面试要点):
 * - 返回的对象成为全局状态 @@initialState, 所有 useModel('@@initialState') 的订阅方共享
 * - 在这里拉取 currentUser → 塞进全局状态 → access.ts / ProLayout / 各组件都能读到
 * - 未登录 (请求失败) → 跳转登录页, 带 redirect 参数 (登录后跳回原页面)
 *
 * ★ 执行时机: 应用启动时执行一次, 路由切换不会重新执行
 *   → 这就是"currentUser 每次刷新只请求 1 次"的原因
 *
 * @see https://umijs.org/docs/api/runtime-config#getinitialstate
 * */
export async function getInitialState(): Promise<{
  settings?: Partial<LayoutSettings>;
  currentUser?: API.CurrentUser;
  loading?: boolean;
  fetchUserInfo?: () => Promise<API.CurrentUser | undefined>;
  settingDrawerOpen?: boolean;
}> {
  /**
   * fetchUserInfo — 拉取用户信息 (闭包函数)
   * - 放在 getInitialState 内部: 既能启动时调用, 也能暴露给其他组件 (登录页)
   * - skipErrorHandler: 跳过全局错误提示 (401 自己处理, 不弹错误消息)
   * - 成功后把 token 存 localStorage (模拟真实后端返回 token 的场景)
   */
  const fetchUserInfo = async () => {
    try {
      const msg = await queryCurrentUser({
        skipErrorHandler: true,
      });
      // 模拟 token 存储 (生产环境由后端返回)
      if (msg.data) {
        auth.setToken(`team_pulse_token_${msg.data.access ?? 'guest'}`);
      }
      return msg.data;
    } catch (_error) {
      // 401 等错误 → 跳登录页, 带当前路径作为 redirect (登录后跳回)
      const { pathname, search, hash } = history.location;
      history.replace(
        `${loginPath}?redirect=${encodeURIComponent(pathname + search + hash)}`,
      );
    }
    return undefined;
  };
  // 如果不是登录页面，执行
  const { location } = history;
  // 登录/注册页不需要拉用户信息 (还没登录), 其他页面才拉
  if (
    ![loginPath, '/user/register', '/user/register-result'].includes(
      location.pathname,
    )
  ) {
    const currentUser = await fetchUserInfo();
    return {
      fetchUserInfo,
      currentUser,
      settings: defaultSettings as Partial<LayoutSettings>,
      settingDrawerOpen: false,
    };
  }
  // 登录页分支: 不拉用户, 只提供 fetchUserInfo 给登录页用
  return {
    fetchUserInfo,
    settings: defaultSettings as Partial<LayoutSettings>,
    settingDrawerOpen: false,
  };
}

// ProLayout 支持的api https://procomponents.ant.design/components/layout
export const layout: RunTimeLayoutConfig = ({
  initialState,
  setInitialState,
}) => {
  return {
    menuItemRender: (item, dom) => {
      if (item.path) {
        return (
          <Link to={item.path} prefetch>
            {dom}
          </Link>
        );
      }
      return dom;
    },
    actionsRender: () => {
      // `locale: false` opts out of the language switcher. ProLayout's own
      // `locale` prop is a locale string, so narrow to the boolean toggle here.
      const localeEnabled =
        (initialState?.settings as { locale?: boolean })?.locale !== false;
      return [
        <DocLink key="doc" />,
        <VersionDropdown key="version" />,
        localeEnabled && <LangDropdown key="lang" />,
      ].filter(Boolean);
    },
    avatarProps: {
      src: initialState?.currentUser?.avatar,
      title: 'ProUser',
      render: (_, avatarChildren) => (
        <AvatarDropdown>{avatarChildren}</AvatarDropdown>
      ),
    },
    // waterMarkProps: {
    //   content: initialState?.currentUser?.name,
    // },
    footerRender: () => <Footer />,
    onPageChange: () => {
      const { location } = history;
      // 如果没有登录，重定向到 login
      if (!initialState?.currentUser && location.pathname !== loginPath) {
        history.replace(
          `${loginPath}?redirect=${encodeURIComponent(location.pathname + location.search + location.hash)}`,
        );
      }
    },
    bgLayoutImgList: [
      {
        src: 'https://mdn.alipayobjects.com/yuyan_qk0oxh/afts/img/D2LWSqNny4sAAAAAAAAAAAAAFl94AQBr',
        left: 85,
        bottom: 100,
        height: '303px',
      },
      {
        src: 'https://mdn.alipayobjects.com/yuyan_qk0oxh/afts/img/C2TWRpJpiC0AAAAAAAAAAAAAFl94AQBr',
        bottom: -68,
        right: -45,
        height: '303px',
      },
      {
        src: 'https://mdn.alipayobjects.com/yuyan_qk0oxh/afts/img/F6vSTbj8KpYAAAAAAAAAAAAAFl94AQBr',
        bottom: 0,
        left: 0,
        width: '331px',
      },
    ],
    links: isDev
      ? [
          <Link key="openapi" to="/umi/plugin/openapi" target="_blank">
            <LinkOutlined />
            <span>OpenAPI 文档</span>
          </Link>,
        ]
      : [],
    // Replace ProLayout's default ErrorBoundary with our offline-aware version,
    // so chunk load errors show friendly messages instead of "Something went wrong."
    ErrorBoundary,
    menuHeaderRender: undefined,
    // 自定义 403 页面
    // unAccessible: <div>unAccessible</div>,
    // 增加一个 loading 的状态
    childrenRender: (children) => {
      // if (initialState?.loading) return <PageLoading />;
      return (
        <>
          {children}
          <SettingDrawer
            disableUrlParams
            enableDarkTheme
            collapse={initialState?.settingDrawerOpen}
            onCollapseChange={(open) => {
              setInitialState((s) => ({
                ...s,
                settingDrawerOpen: open,
              }));
            }}
            settings={initialState?.settings}
            onSettingChange={(settings) => {
              setInitialState((s) => ({
                ...s,
                settings,
              }));
            }}
          />
        </>
      );
    },
    ...initialState?.settings,
  };
};

/**
 * @name request 配置，可以配置错误处理
 * 它基于 axios 提供了一套统一的网络请求和错误处理方案。
 * @doc https://umijs.org/docs/max/request#配置
 */
/**
 * request — Umi 全局请求配置 (基于 axios 封装)
 * ★ 职责 (面试要点): 所有页面调 request() 都走这里
 * - baseURL: 开发环境空 (走 mock), 生产指向 demo worker
 * - ...errorConfig: 合并错误处理配置 (requestErrorConfig.ts)
 *   → 包含 token 注入拦截器 + 统一错误提示
 */
export const request: RequestConfig = {
  baseURL: isDev ? '' : 'https://pro-api.ant-design-demo.workers.dev',
  ...errorConfig,
};

/**
 * rootContainer — Umi 运行时配置: 包裹整个应用的根组件
 * ★ 用途 (面试要点): 全局副作用/全局包裹都放这
 * - OfflineBanner: 离线提示条 (navigator.onLine 监听)
 * - ErrorBoundary: 全局错误边界 (渲染崩溃时显示友好页面而非白屏)
 * - initWebVitals: 启动性能监控 (延迟到下一 tick, 确保 DOM 就绪)
 */
export function rootContainer(container: React.ReactNode) {
  // 初始化 Web Vitals 性能监控 (LCP/INP/CLS/FCP)
  // rootContainer 是 umi 运行时配置函数,在应用启动时执行一次
  if (typeof window !== 'undefined') {
    // 延迟初始化以确保 DOM 就绪 (setTimeout 0 → 推到事件循环末尾)
    setTimeout(() => initWebVitals(), 0);
  }

  return (
    <>
      <OfflineBanner />
      <ErrorBoundary>{container}</ErrorBoundary>
    </>
  );
}
