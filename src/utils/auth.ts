/**
 * 简易 Token 管理工具
 *
 * 设计说明:
 * - 用 localStorage 存储 token,配合请求拦截器自动注入
 * - 非生产级方案 (生产建议用 httpOnly cookie),但对 Mock 项目已足够
 * - 面试追问时主动讲出 localStorage vs cookie 的安全差异是加分项
 */

const TOKEN_KEY = 'team_pulse_token';

export const auth = {
  /** 获取 token */
  getToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      // SSR / 隐私模式可能抛异常
      return null;
    }
  },

  /** 设置 token */
  setToken(token: string): void {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      console.warn('[auth] Failed to set token (localStorage may be unavailable)');
    }
  },

  /** 清除 token */
  clearToken(): void {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // noop
    }
  },

  /** 是否已登录 */
  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
