// 界面显示存档里的图片（P7-6）：人物头像等存的是图片表地址（trpg-asset/…），这里换成 <img> 能用的地址；
// 网址 / data:image / blob: 原样用。转换在存档服务里做（core/files/asset-urls.ts），这里只接到界面。
import { shallowRef, watch, type Ref } from 'vue'
import { useAppStore } from '../../stores/app'

const SHOWABLE = /^(https?:|data:image\/|blob:|trpg-asset\/)/i

/** 能不能当图片显示（作者系统默认人像的内部路径 = 不能，界面当作没有头像）。 */
export const isShowableImage = (src: unknown): src is string => typeof src === 'string' && SHOWABLE.test(src)

/** 跟着 getter 变：交回能直接给 <img src> 的地址，没有 / 取不到 = null。 */
export function useImageSrc(getter: () => string | null | undefined): Ref<string | null> {
  const app = useAppStore()
  const out = shallowRef<string | null>(null)
  let seq = 0
  watch(getter, (src) => {
    const n = ++seq
    if (!isShowableImage(src)) { out.value = null; return }
    if (!src.startsWith('trpg-asset/')) { out.value = src; return }
    void app.svc().assets.url(src).then((url) => { if (n === seq) out.value = url }, (error: unknown) => {
      console.warn('[trpg-assistant] 读不出存档图片', error)
      if (n === seq) out.value = null
    })
  }, { immediate: true })
  return out
}
