/**
 * Web Vitals 性能监控工具
 *
 * 原理: 封装 Web Vitals API,在页面关键指标 (LCP/INP/CLS) 变化时回调。
 * 面试追问点: 为什么用 INP 而不是 FID? → FID 只测量首次交互延迟,
 * INP (Interaction to Next Paint) 是 FID 的继任者,测量整个生命周期。
 *
 * 指标说明:
 * - LCP (Largest Contentful Paint): 最大内容绘制, <2.5s 为优
 * - INP (Interaction to Next Paint): 交互响应延迟, <200ms 为优
 * - CLS (Cumulative Layout Shift): 累计布局偏移, <0.1 为优
 */

// vitest Web Vitals 类型声明
interface WebVitalsMetric {
  name: 'LCP' | 'INP' | 'CLS' | 'FCP' | 'TTFB';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
}

/** 指标评分阈值 (Google Web Vitals 标准) */
const THRESHOLDS: Record<string, { good: number; poor: number }> = {
  LCP: { good: 2500, poor: 4000 },
  INP: { good: 200, poor: 500 },
  CLS: { good: 0.1, poor: 0.25 },
  FCP: { good: 1800, poor: 3000 },
  TTFB: { good: 800, poor: 1800 },
};

/** 根据阈值计算评分 */
function getRating(name: string, value: number): 'good' | 'needs-improvement' | 'poor' {
  const threshold = THRESHOLDS[name];
  if (!threshold) return 'needs-improvement';
  if (value <= threshold.good) return 'good';
  if (value <= threshold.poor) return 'needs-improvement';
  return 'poor';
}

/** 存储已收集的指标 (避免重复上报) */
const collectedMetrics = new Map<string, WebVitalsMetric>();

/**
 * 上报指标到控制台 (生产环境可替换为 analytics 上报)
 */
function reportMetric(metric: WebVitalsMetric): void {
  // 每个指标只上报最终值 (delta 趋近于 0 时的稳定值)
  const prev = collectedMetrics.get(metric.name);
  if (prev && Math.abs(metric.delta) > Math.abs(prev.delta)) return;

  collectedMetrics.set(metric.name, metric);

  // 开发环境: 控制台输出
  if (process.env.NODE_ENV === 'development') {
    const emoji = metric.rating === 'good' ? '🟢' : metric.rating === 'needs-improvement' ? '🟡' : '🔴';
    console.log(
      `[WebVitals] ${emoji} ${metric.name}: ${metric.value.toFixed(2)} (${metric.rating})`,
    );
  }

  // 生产环境: 可替换为 sendBeacon 上报到 analytics
  // navigator.sendBeacon('/api/vitals', JSON.stringify(metric));
}

/**
 * 初始化 Web Vitals 监控
 * 在根组件挂载后调用一次即可
 *
 * @example
 * // 在 app.tsx 的 rootContainer 中调用
 * initWebVitals();
 */
export function initWebVitals(): void {
  // 动态 import web-vitals 库 (如果项目安装了)
  // 这里使用 PerformanceObserver API 原始实现,无额外依赖

  try {
    // LCP: 最大内容绘制
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1] as PerformanceEntry & { startTime: number };
      if (lastEntry) {
        reportMetric({
          name: 'LCP',
          value: lastEntry.startTime,
          rating: getRating('LCP', lastEntry.startTime),
          delta: lastEntry.startTime - (collectedMetrics.get('LCP')?.value ?? 0),
          id: 'lcp',
        });
      }
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

    // CLS: 累计布局偏移
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]) {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
        }
      }
      reportMetric({
        name: 'CLS',
        value: clsValue,
        rating: getRating('CLS', clsValue),
        delta: clsValue - (collectedMetrics.get('CLS')?.value ?? 0),
        id: 'cls',
      });
    });
    clsObserver.observe({ type: 'layout-shift', buffered: true });

    // FCP: 首次内容绘制
    const fcpObserver = new PerformanceObserver((list) => {
      const entry = list.getEntries()[0] as PerformanceEntry & { startTime: number };
      if (entry) {
        reportMetric({
          name: 'FCP',
          value: entry.startTime,
          rating: getRating('FCP', entry.startTime),
          delta: entry.startTime,
          id: 'fcp',
        });
      }
    });
    fcpObserver.observe({ type: 'paint', buffered: true });

    // INP: 交互延迟 (简化版,用首次输入延迟近似)
    // ★ 诚实标注 (面试要点): 这里监听的是 'first-input' 类型,
    //   实际测的是 FID (首次输入延迟), 不是真正的 INP (整个生命周期的交互延迟)
    //   真正的 INP 需要监听 'event' 类型 + 取接近最大值, 或直接用 web-vitals 库
    //   面试主动说明这个近似 → 展示你清楚两者的区别 (比被追问穿帮强)
    const inpObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { processingStart: number; startTime: number; duration: number })[]) {
        const delay = entry.processingStart - entry.startTime;
        reportMetric({
          name: 'INP',
          value: delay,
          rating: getRating('INP', delay),
          delta: delay,
          id: entry.name || 'inp',
        });
      }
    });
    inpObserver.observe({ type: 'first-input', buffered: true });
  } catch {
    // PerformanceObserver 不可用时静默降级
    console.warn('[WebVitals] PerformanceObserver not supported');
  }
}

/**
 * 获取已收集的所有指标 (调试用)
 */
export function getCollectedMetrics(): WebVitalsMetric[] {
  return Array.from(collectedMetrics.values());
}
