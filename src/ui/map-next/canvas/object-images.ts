// 画场景物件用的贴图：受光、标注两块画布共用一份。
export interface ObjectImages {
  /** 取到了的图；还没取到、取不到 = null（画占位）。 */
  get(src: string): HTMLImageElement | null
  /** 取过了、取不到。 */
  failed(src: string): boolean
  /** 染过色的那一份（正片叠底，透明处照样透明）。 */
  tinted(src: string, tint: string): CanvasImageSource | null
  /** 只留还用得到的这几张，别的放掉；还在取的回来也不再塞进来。 */
  keep(used: ReadonlySet<string>): void
}

/** 放不下就截掉尾巴加省略号；一个字都放不下 = 空串。 */
export function fitText(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text
  const chars = [...text]
  while (chars.length && ctx.measureText(`${chars.join('')}…`).width > width) chars.pop()
  return chars.length ? `${chars.join('')}…` : ''
}

export function objectImages(resolve: (src: string) => Promise<string | null>, changed: () => void): ObjectImages {
  // 贴图只取一次；取到了重画，取不到就一直画占位
  const images = new Map<string, HTMLImageElement | null>(), broken = new Set<string>()
  const colored = new Map<string, HTMLCanvasElement>()
  const waiting = new Map<string, number>()
  let turn = 0
  const self: ObjectImages = {
    failed: (src) => broken.has(src),
    keep(used) {
      for (const src of broken) if (!used.has(src)) broken.delete(src)
      for (const src of images.keys()) if (!used.has(src)) images.delete(src)
      for (const key of colored.keys()) if (!used.has(key.slice(key.indexOf('|') + 1))) colored.delete(key)
    },
    tinted(src, tint) {
      const img = self.get(src)
      if (!img) return null
      const key = `${tint}|${src}`
      let cv = colored.get(key)
      if (!cv) {
        cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight
        const c = cv.getContext('2d')!
        c.drawImage(img, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(0, 0, cv.width, cv.height)
        c.globalCompositeOperation = 'destination-in'; c.drawImage(img, 0, 0)
        colored.set(key, cv)
      }
      return cv
    },
    get(src) {
      if (!images.has(src)) {
        images.set(src, null)
        const asked = ++turn
        waiting.set(src, asked)
        const lost = (): void => { if (waiting.get(src) === asked && images.has(src)) { broken.add(src); changed() } }
        void resolve(src).then((url) => { if (!url) { lost(); return } if (waiting.get(src) !== asked || !images.has(src)) return; const img = new Image(); img.onload = () => { if (waiting.get(src) !== asked || !images.has(src)) return; images.set(src, img); changed() }; img.onerror = lost; img.src = url }).catch(lost)
      }
      return images.get(src) ?? null
    },
  }
  return self
}
