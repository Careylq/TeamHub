/**
 * FPS 帧率监控工具
 *
 * 原理: 用 requestAnimationFrame 统计每秒回调次数,
 * 持续 2 秒采样后取平均值。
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
        resolve(Math.round((frameCount / elapsed) * 1000));
        return;
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  });
}

/**
 * 测量当前页面 JS 堆内存占用 (仅 Chromium)
 * 返回 MB 单位的近似值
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
