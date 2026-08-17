/**
 * useAsyncData<T> — 异步数据四态管理 Hook
 *
 * 原理: 泛型 Hook,将任意异步请求包装为标准的 {data, loading, error, refresh} 四态。
 * 对标 React Query 的简化版,适用于非列表/非分页的简单异步场景。
 *
 * 设计要点 (面试追问):
 * - 泛型 T 保证返回的 data 类型与 fetchFn 一致
 * - useCallback 稳定 refresh 引用,避免子组件不必要的重渲染
 * - ignore 标记防止组件卸载后的 setState (React 经典竞态问题)
 *
 * @example
 * const { data, loading, error, refresh } = useAsyncData(
 *   () => queryCurrentUser({ skipErrorHandler: true }),
 *   { immediate: true }
 * );
 */

import { useCallback, useEffect, useRef, useState } from 'react';

interface UseAsyncDataOptions {
  /** 是否在挂载时立即执行,默认 true */
  immediate?: boolean;
  /** 错误重试次数,默认 0 (不重试) */
  retryCount?: number;
  /** 重试间隔 (ms), 默认 2000 */
  retryDelay?: number;
}

interface UseAsyncDataReturn<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  /** 手动刷新数据 */
  refresh: () => Promise<void>;
}

export function useAsyncData<T>(
  fetchFn: () => Promise<T>,
  options: UseAsyncDataOptions = {},
): UseAsyncDataReturn<T> {
  const { immediate = true, retryCount = 0, retryDelay = 2000 } = options;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState<Error | null>(null);

  // 追踪组件是否已卸载,防止内存泄漏
  // 场景: 请求还没返回, 用户就切走了页面 → 组件卸载 → setState 在卸载后调用
  //   React 18+ 会警告 (不再崩溃), 但仍是内存/状态泄漏隐患
  const mountedRef = useRef(true);
  // 追踪请求序列号,防止旧请求覆盖新请求结果
  // 场景: 连续调用 refresh 两次 → 第一次的慢请求后返回, 会覆盖第二次的结果
  //   解法: 每次 execute 递增 requestId, 返回时若发现不是最新一次, 直接丢弃
  const requestIdRef = useRef(0);

  // 挂载/卸载生命周期标记 (仅设置标志位, 不触发渲染)
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const execute = useCallback(async () => {
    // 本次请求的"身份证号" — 之后用它判断结果是否过期
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);

    let lastError: Error | null = null;

    // 重试循环: retryCount=0 时只执行一次
    for (let attempt = 0; attempt <= retryCount; attempt++) {
      try {
        const result = await fetchFn();

        // ★ 竞态防护 1: 请求序列号变了 → 说明有更新的请求发出 → 丢弃本次结果
        if (requestId !== requestIdRef.current) return;
        // ★ 竞态防护 2: 组件已卸载 → 不再 setState
        if (!mountedRef.current) return;

        setData(result);
        setLoading(false);
        return;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));

        // 最后一次尝试不等待 (重试间隙用 setTimeout, 非指数退避 — 简单场景够用)
        if (attempt < retryCount) {
          await new Promise((resolve) => setTimeout(resolve, retryDelay));
        }
      }
    }

    // 所有重试都失败 — 同样要过竞态检查
    if (requestId !== requestIdRef.current) return;
    if (!mountedRef.current) return;

    setError(lastError);
    setLoading(false);
    // 依赖数组: fetchFn 引用变化时 (父组件传新函数) 重新创建 execute
  }, [fetchFn, retryCount, retryDelay]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate, execute]);

  return { data, loading, error, refresh: execute };
}
