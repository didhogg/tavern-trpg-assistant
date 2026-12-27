// 画场景物件用的贴图：受光、标注两块画布共用一份。
export interface ObjectImages {
  /** 取到了的图；还没取到、取不到 = null（画占位）。 */
  get(src: string): HTMLImageElement | null
}

export function objectImages(resolve: (src: string) => Promise<string | null>, changed: () => void): ObjectImages {
  // 贴图只取一次；取到了重画，取不到就一直画占位
  const images = new Map<string, HTMLImageElement | null>()
  return {
    get(src) {
      if (!images.has(src)) {
        images.set(src, null)
        void resolve(src).then((url) => { if (!url) return; const img = new Image(); img.onload = () => { images.set(src, img); changed() }; img.src = url }).catch(() => undefined)
      }
      return images.get(src) ?? null
    },
  }
}
