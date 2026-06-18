/**
 * 请求去重工具
 *
 * 原理: 维护一个进行中请求的 Map, key 为 "method+url+序列化参数"。
 * 相同请求并发时,复用首个 Promise,请求完成后自动清除,
 * 确保下次能重新发起。
 *
 * 不适用场景:
 * - 文件上传 (FormData 不可序列化)
 * - 需要每次获取最新数据的实时请求
 * - POST 请求默认不做去重 (可能有副作用)
 */

// 存储进行中的请求
const pendingRequests = new Map<string, Promise<unknown>>();

/**
 * 生成请求唯一标识
 * @param method - HTTP 方法
 * @param url - 请求路径
 * @param params - 查询参数
 * @param data - 请求体
 * @returns 唯一标识字符串
 */
function generateKey(
  method: string,
  url: string,
  params?: Record<string, unknown>,
  data?: unknown,
): string {
  const normalized = {
    method: method.toUpperCase(),
    url,
    params: params ?? {},
    // 请求体只序列化可安全序列化的部分
    data: isSerializable(data) ? data : '[unserializable]',
  };
  return JSON.stringify(normalized);
}

/**
 * 判断值是否可安全 JSON 序列化
 * FormData / Blob / File 等不可序列化
 */
function isSerializable(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'function') return false;
  if (value instanceof FormData) return false;
  if (value instanceof Blob) return false;
  if (value instanceof File) return false;
  if (ArrayBuffer.isView(value)) return false;
  if (typeof value === 'object') {
    try {
      JSON.stringify(value);
      return true;
    } catch {
      return false;
    }
  }
  return true;
}

/**
 * 请求去重包装器
 *
 * @param key - 唯一标识
 * @param requestFn - 实际发起请求的函数
 * @returns requestFn 的返回值 (如果是重复请求则返回首个 Promise)
 *
 * @example
 * const key = generateKey('GET', '/api/users', { page: 1 });
 * const result = await withDedup(key, () => request('/api/users', { params: { page: 1 } }));
 */
export async function withDedup<T>(
  key: string,
  requestFn: () => Promise<T>,
): Promise<T> {
  const existing = pendingRequests.get(key);
  if (existing) {
    return existing as Promise<T>;
  }

  const promise = requestFn().finally(() => {
    pendingRequests.delete(key);
  });

  pendingRequests.set(key, promise);
  return promise;
}

/**
 * 手动清除某个请求的去重缓存
 * 用于需要强制刷新的场景
 */
export function clearDedupKey(key: string): void {
  pendingRequests.delete(key);
}

/**
 * 清除所有进行中的请求
 * 用于页面卸载时清理
 */
export function clearAllDedup(): void {
  pendingRequests.clear();
}

export { generateKey, isSerializable };
