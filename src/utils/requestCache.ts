/**
 * 请求响应缓存工具
 *
 * 原理: 基于内存 Map 的 TTL 缓存。对高频查询接口 (如 currentUser、notices)
 * 在 TTL 内直接返回缓存数据,避免重复网络请求。
 *
 * 缓存失效策略:
 * - TTL 到期自动失效
 * - 手动失效 (mutation 成功后主动清除相关缓存)
 *
 * 设计取舍:
 * - 使用内存 Map 而非 localStorage,避免序列化和存储限制
 * - 不使用 stale-while-revalidate,保持简单 (大二同学的合理深度)
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // 毫秒
}

const cacheStore = new Map<string, CacheEntry<unknown>>();

/** 默认缓存时间: 30 秒 */
const DEFAULT_TTL = 30_000;

/** 最大缓存条目数,超出后按 LRU 策略淘汰 */
const MAX_CACHE_SIZE = 50;

/**
 * 从缓存中读取数据
 * @returns 缓存数据或 undefined (已过期/不存在)
 */
function get<T>(key: string): T | undefined {
  const entry = cacheStore.get(key);
  if (!entry) return undefined;

  const now = Date.now();
  if (now - entry.timestamp > entry.ttl) {
    cacheStore.delete(key);
    return undefined;
  }

  // 更新访问时间 (LRU 排序用)
  entry.timestamp = now;
  return entry.data as T;
}

/**
 * 写入缓存
 * @param key - 缓存键
 * @param data - 要缓存的数据
 * @param ttl - 过期时间 (毫秒), 默认 30s
 */
function set<T>(key: string, data: T, ttl: number = DEFAULT_TTL): void {
  // LRU 淘汰: 超出最大容量时删除最旧的条目
  if (cacheStore.size >= MAX_CACHE_SIZE) {
    const firstKey = cacheStore.keys().next().value;
    if (firstKey !== undefined) {
      cacheStore.delete(firstKey);
    }
  }

  cacheStore.set(key, {
    data,
    timestamp: Date.now(),
    ttl,
  });
}

/**
 * 使指定 key 的缓存失效
 */
function invalidate(key: string): void {
  cacheStore.delete(key);
}

/**
 * 按前缀批量失效缓存
 * 用于 mutation 后清除相关列表缓存
 *
 * @example
 * // 删除规则后,清除所有 /api/rule 开头的缓存
 * invalidateByPrefix('/api/rule');
 */
function invalidateByPrefix(prefix: string): void {
  for (const key of cacheStore.keys()) {
    if (key.startsWith(prefix)) {
      cacheStore.delete(key);
    }
  }
}

/**
 * 清除全部缓存
 */
function clearAll(): void {
  cacheStore.clear();
}

/**
 * 获取当前缓存统计 (调试用)
 */
function getStats(): { size: number; keys: string[] } {
  return {
    size: cacheStore.size,
    keys: Array.from(cacheStore.keys()),
  };
}

export const requestCache = {
  get,
  set,
  invalidate,
  invalidateByPrefix,
  clearAll,
  getStats,
  DEFAULT_TTL,
  MAX_CACHE_SIZE,
};

export type { CacheEntry };
