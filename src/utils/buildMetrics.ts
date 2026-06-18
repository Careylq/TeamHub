/**
 * 构建性能指标收集工具
 *
 * 用法 (开发环境):
 *   import { getBuildMetrics } from '@/utils/buildMetrics';
 *   console.table(getBuildMetrics());
 *
 * 指标说明:
 * - APP_VERSION / UMI_VERSION: 当前版本
 * - COMMIT_HASH: 构建对应的 git commit
 */

declare const __APP_VERSION__: string;
declare const __UMI_VERSION__: string;
declare const __UTOO_VERSION__: string;

interface BuildMetrics {
  appVersion: string;
  umiVersion: string;
  utooVersion: string;
  commitHash: string;
  buildEnv: string;
  userAgent: string;
}

export function getBuildMetrics(): BuildMetrics {
  return {
    appVersion: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'N/A',
    umiVersion: typeof __UMI_VERSION__ !== 'undefined' ? __UMI_VERSION__ : 'N/A',
    utooVersion: typeof __UTOO_VERSION__ !== 'undefined' ? __UTOO_VERSION__ : 'N/A',
    commitHash:
      typeof process !== 'undefined' && process.env?.COMMIT_HASH
        ? process.env.COMMIT_HASH
        : 'N/A',
    buildEnv:
      typeof process !== 'undefined' && process.env?.NODE_ENV
        ? process.env.NODE_ENV
        : 'N/A',
    userAgent:
      typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 80) : 'N/A',
  };
}
