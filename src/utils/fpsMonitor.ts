/**
 * FPS 帧率监控工具
 *
 * 原理: 用 requestAnimationFrame 统计每秒回调次数,
 * 持续 2 秒采样后取平均值。
 *
 * ★ 为什么用 rAF 数帧率 (面试要点):
 * - requestAnimationFrame 由浏览器在每次重绘前调用, 1 秒内回调次数 ≈ 实际帧率
 * - 滚动卡顿时主线程忙 → rAF 回调被延后 → 每秒次数下降 → FPS 掉
 * - 静止页面浏览器空闲时 rAF 约 60 次/秒 → 60 FPS
 * - 所以 FPS 差异要在"滚动中"测, 静止时都是 60
 *
 * @example
 * const fps = await measureFPS(2000);
 * console.log(`平均帧率: ${fps} FPS`);
 */

export function measureFPS(durationMs: number = 2000): Promise<number> {
  return new Promise((resolve) => {
    let frameCount = 0;
    const startTime = performance.now();

    function tick() {
      frameCount++;
      const elapsed = performance.now() - startTime;
      if (elapsed >= durationMs) {
        // frameCount / elapsed * 1000 = 每秒回调次数 = FPS
        resolve(Math.round((frameCount / elapsed) * 1000));
        return;
      }
      requestAnimationFrame(tick); // 递归注册下一帧
    }

    requestAnimationFrame(tick);
  });
}

/**
 * 测量当前页面 JS 堆内存占用 (仅 Chromium)
 * 返回 MB 单位的近似值
 *
 * ★ 注意 (面试要点): performance.memory 是 Chromium 私有 API (非标准)
 * - 其他浏览器返回 null, 所以调用方要判空
 * - 它是"近似值", 且 JS 堆内存 ≠ 总内存 (不含 DOM/渲染进程内存)
 */
export function getMemoryUsage(): number | null {
  if ('memory' in performance) {
    const mem = (performance as any).memory;
    return mem ? Math.round((mem.usedJSHeapSize / 1024 / 1024) * 100) / 100 : null;
  }
  return null;
}

/**
 * React Hook: 显示实时帧率
 * 在需要测量的组件中调用,返回当前帧率
 *
 * ★ 与 measureFPS 的区别:
 * - measureFPS: 一次性测量 (Promise), 适合测试
 * - createFPSCounter: 持续监控 (回调), 适合演示页实时显示
 * - 返回 stop 函数 → 组件卸载时调用, 避免 rAF 泄漏
 */
export function createFPSCounter(
  onUpdate: (fps: number) => void,
  intervalMs: number = 500,
): () => void {
  let frameCount = 0;
  let lastTime = performance.now();
  let rafId: number;

  function loop() {
    frameCount++;
    const now = performance.now();
    const elapsed = now - lastTime;

    // 每 intervalMs (500ms) 上报一次平均 FPS, 然后重置计数
    if (elapsed >= intervalMs) {
      const fps = Math.round((frameCount / elapsed) * 1000);
      onUpdate(fps);
      frameCount = 0;
      lastTime = now;
    }

    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);

  // 返回 stop 函数
  return () => cancelAnimationFrame(rafId);
}
