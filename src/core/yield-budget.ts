// 批量工作让出浏览器一次事件循环，让输入和绘制有机会先运行。
export function yieldBudget(ms = 16): () => Promise<void> | undefined {
  let started = performance.now()
  return () => {
    if (performance.now() - started < ms) return
    return new Promise<void>(resolve => setTimeout(() => {
      started = performance.now()
      resolve()
    }, 0))
  }
}
