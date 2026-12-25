// 网站不许插件跨站读字节的在线底图：交给浏览器当普通图片显示。插件读不到字节、不进缓存，所以只能在线看。所有网站同一个做法，不按网址分。
export const plainImage = (url: string, signal?: AbortSignal): Promise<HTMLImageElement> => new Promise((ok, no) => {
  if (signal?.aborted) { no(new DOMException('Aborted', 'AbortError')); return }
  const img = new Image()
  const stop = (): void => { img.src = ''; no(new DOMException('Aborted', 'AbortError')) }
  signal?.addEventListener('abort', stop, { once: true })
  img.onload = () => { signal?.removeEventListener('abort', stop); ok(img) }
  img.onerror = () => { signal?.removeEventListener('abort', stop); no(new Error('这一块的图片打不开')) }
  // 页面是 https 时浏览器不让取 http 的图
  img.src = location.protocol === 'https:' ? url.replace(/^http:/i, 'https:') : url
})
