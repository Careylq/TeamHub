/**
 * 请求基础设施增强包装器
 *
 * 组合三种能力,按优先级顺序执行:
 * 1. 缓存检查 → 命中则直接返回 (跳过网络)
 * 2. 请求去重 → 进行中的相同请求复用首个 Promise
 * 3. 请求重试 → 网络错误/5xx 自动指数退避重试 (最多3次)
 *
 * 用法:
 *   const data = await withInfra(
 *     () => request('/api/currentUser', { method: 'GET' }),
 *     { cacheKey: 'currentUser', cacheTTL: 60000 }
 *   );
 */

import { withDedup } from './requestDedup';
import { requestCache } from './requestCache';

// ============================================================
// 重试配置
// ============================================================

interface RetryConfig {
  /** 最大重试次数, 默认 3 */
  maxRetries: number;
  /** 指数退避基数 (ms), 延迟 = baseDelay * 2^retryCount + jitter */
  baseDelay: number;
  /** 随机抖动上限 (ms), 避免惊群效应 (thundering herd) */
  jitterMax: number;
  /** 应重试的 HTTP 状态码 */
  retryStatuses: number[];
}

const defaultRetryConfig: RetryConfig = {
  maxRetries: 3,
  baseDelay: 1000, // 第1次重试: 1s, 第2次: 2s, 第3次: 4s
  jitterMax: 1000,
  retryStatuses: [408, 429, 500, 502, 503, 504],
};

/** 计算指数退避延迟: baseDelay * 2^retryCount + random(0, jitterMax) */
function getRetryDelay(retryCount: number, config: RetryConfig): number {
  const exponential = config.baseDelay * 2 ** retryCount;
  const jitter = Math.random() * config.jitterMax;
  return exponential + jitter;
}

/** 判断错误是否应重试 */
function shouldRetry(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const err = error as any;

  // 网络错误 (请求已发出但无响应)
  if (!err.response && err.request) return true;

  // HTTP 状态码在重试白名单中
  if (err.response?.status) {
    if (defaultRetryConfig.retryStatuses.includes(err.response.status)) {
      return true;
    }
  }

  // 超时错误
  if (err.code === 'ECONNABORTED') return true;

  return false;
}

// ============================================================
// 主接口
// ============================================================

interface InfraOptions {
  /** 缓存键,不传则不做缓存 */
  cacheKey?: string;
  /** 缓存过期时间 (ms), 默认 30s */
  cacheTTL?: number;
  /** 是否启用去重, 默认 true */
  dedup?: boolean;
  /** 自定义去重键, 不传则自动生成 (同 cacheKey) */
  dedupKey?: string;
  /** 是否启用重试, 默认 true */
  retry?: boolean;
  /** 最大重试次数, 默认 3 (仅在 retry=true 时生效) */
  maxRetries?: number;
}

/**
 * 带基础设施的请求包装器
 *
 * 执行流程 (按优先级):
 * 1. 读缓存 → 命中则直接返回 (跳过后续所有步骤)
 * 2. 请求去重 → 有进行中的相同请求则复用其 Promise
 * 3. 发起请求 → 失败则重试 (带指数退避)
 * 4. 写缓存 → 成功后缓存结果
 */
export async function withInfra<T>(
  requestFn: () => Promise<T>,
  options: InfraOptions = {},
): Promise<T> {
  const {
    cacheKey,
    cacheTTL = requestCache.DEFAULT_TTL,
    dedup = true,
    retry = true,
    maxRetries = defaultRetryConfig.maxRetries,
  } = options;

  // ==========================================================
  // Step 1: 读缓存
  // ==========================================================
  if (cacheKey) {
    const cached = requestCache.get<T>(cacheKey);
    if (cached !== undefined) {
      return cached;
    }
  }

  // ==========================================================
  // Step 2 & 3 & 4: 去重 + 重试 + 写缓存
  // ==========================================================
  const dedupKey =
    options.dedupKey ?? cacheKey ?? `dedup_${Math.random().toString(36).slice(2)}`;

  const executor = async (): Promise<T> => {
    const retryConfig = { ...defaultRetryConfig, maxRetries };
    let lastError: unknown;

    for (let attempt = 0; attempt <= retryConfig.maxRetries; attempt++) {
      try {
        const data = await requestFn();

        // Step 4: 写缓存
        if (cacheKey) {
          requestCache.set(cacheKey, data, cacheTTL);
        }

        return data;
      } catch (error) {
        lastError = error;

        // 不重试的情况: 已达最大次数 / 业务错误不重试 / 禁用了重试
        if (attempt >= retryConfig.maxRetries || !retry || !shouldRetry(error)) {
          throw error;
        }

        // 指数退避等待后重试
        const delay = getRetryDelay(attempt, retryConfig);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  };

  // Step 2: 去重包装
  if (dedup && dedupKey) {
    return withDedup(dedupKey, executor);
  }

  return executor();
}

// ============================================================
// 缓存管理工具
// ============================================================

/**
 * 手动使缓存失效 (配合 mutation 使用)
 * @example
 * // 删除规则后清除列表缓存
 * invalidateCache('/api/rule');
 */
export function invalidateCache(key: string): void {
  requestCache.invalidate(key);
}

/**
 * 按前缀批量使缓存失效
 * @example
 * // 创建/更新/删除规则后,清除所有规则相关缓存
 * invalidateCacheByPrefix('/api/rule');
 */
export function invalidateCacheByPrefix(prefix: string): void {
  requestCache.invalidateByPrefix(prefix);
}
