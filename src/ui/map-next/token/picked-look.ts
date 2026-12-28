// 从素材库选中的图：素材卡给它设过的样子换成棋子字段（人物默认棋子、图上换图、左栏临时拖上去三处共用）。
import { lookFromAsset } from '../../../core/map/token-view'
import type { Picked } from '../../../core/assets/center'
import { useAppStore } from '../../../stores/app'

export async function pickedLook(picked: Picked): Promise<ReturnType<typeof lookFromAsset>> {
  const view = picked.settings.view as { x: number; y: number; scale: number } | undefined
  if (!view || (view.x === 0 && view.y === 0 && view.scale === 1)) return lookFromAsset(picked.settings, null)
  // 换算取景要知道图有多大；读不出来（视频、网站不让读）就不带取景
  const url = (await useAppStore().svc().assets.url(picked.src)) ?? picked.src
  const size = await new Promise<{ w: number; h: number } | null>((done) => {
    const img = new Image()
    img.onload = () => done({ w: img.naturalWidth, h: img.naturalHeight })
    img.onerror = () => done(null)
    img.src = url
  })
  return lookFromAsset(picked.settings, size)
}
