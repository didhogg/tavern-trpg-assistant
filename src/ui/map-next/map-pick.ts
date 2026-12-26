// 在地图页上挑（稿 §5.5.6，单元 3 §4.3）：原来那一页和它的窗口收在一边，图上点、两棵树上点都是选，再点一下不选；收尾、取消以后原样回去。
//   点选、左栏、顶上那一条都从这里走。勾了哪几个、能不能勾归 stores/pick.ts，这里不写存档。
import { computed } from 'vue'
import type { Pt } from '../../core/map/grid'
import { featureHolder } from '../../core/map/note-places'
import { relToKey } from '../../core/map/rel-edit'
import type { TargetRef } from '../../core/map/refs'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { usePickStore, type PickJob, type Picked } from '../../stores/pick'
import { useToastStore } from '../../stores/toast'
import { useUiStore } from '../../stores/ui'
import { cardKeys, hitsAt } from './canvas/hits'
import { tileRows } from './feature-model'
import { useMapNav } from './nav'
import { overlapTier } from './tool-select'
import { useMapTools } from './tools'

/** 去地图页上挑。收在一边的：停在哪个页签、滚到哪、没存完的字、光标；画布回到原来那张图、那一层、那个位置。 */
export function pickOnMap(job: PickJob): void {
  const map = useMapStore(), modal = useModalStore(), ui = useUiStore(), nav = useMapNav(), pick = usePickStore(), tools = useMapTools()
  pick.cancel()
  const from = nav.mark()
  if (tools.active) tools.exit()
  map.stopPicking(); map.closeOverlap()
  modal.shelve()
  ui.go('map')
  if (ui.page !== 'map') { modal.unshelve(false); return } // 原来那一页有没处理完的，不让走
  pick.start(job, () => {
    const home = ui.page === 'map' // 自己点去了别的页：不拉回来，收着的窗口还在它原来那一页
    map.closeOverlap()
    if (from) nav.backTo(from)
    modal.unshelve(home)
  }, 'map')
}

export const BAKED = '这是画在底图里的，不能关联'
export function usePickOnMap() {
  const map = useMapStore(), pick = usePickStore(), toast = useToastStore()
  const on = computed(() => pick.onMap)
  const embedded = (field: string, id: string): TargetRef => ({ kind: 'embedded', scene: map.current?._id ?? '', field, id })
  /** 选、不选；选不了的说一句为什么。 */
  function flip(to: TargetRef, name: string): void {
    const p: Picked = { key: relToKey(to), name, to }, why = pick.keys.has(p.key) ? '' : pick.why(p.key)
    if (why) toast.info(`「${name}」${why}`); else pick.toggle(p)
  }
  const sceneName = (id: string): string => map.scenes.find((s) => s._id === id)?.name ?? '地图'
  const feature = (key: string): void => flip(featureHolder(key), map.featureLabel(key) || '未命名')
  const tile = (id: string): void => flip(embedded('tiles', id), tileRows(map.sceneTiles, map.assetNameOf).find((t) => t.id === id)?.name ?? '图块')
  const pin = (id: string): void => flip(embedded('notes', id), (map.current ? map.pinsOf(map.current._id).find((p) => p.id === id)?.name : '') || '笔记图钉')
  const scene = (id: string): void => flip({ kind: 'scene', scene: id }, sceneName(id))
  const level = (id: string, lv: string, name: string): void => flip({ kind: 'scene', scene: id, level: lv }, `${sceneName(id)} › ${name}`)
  /** 空白处、底图里画着的图形：选这个位置；再点一下它就不选。 */
  function spot(p: Pt, scale: number): void {
    const scene = map.current?._id
    if (!scene) return
    if (map.placeBlocker) { toast.info(map.placeBlocker); return }
    const near = pick.picked.find((x) => x.to.kind === 'spot' && x.to.scene === scene && Math.hypot(x.to.x - p.x, x.to.y - p.y) * scale < 14)
    if (near) { pick.drop(near.key); return }
    const at = { kind: 'spot' as const, scene, x: Math.round(p.x), y: Math.round(p.y) }
    pick.toggle({ key: `spot:${scene}:${at.x}:${at.y}`, name: `${sceneName(scene)} · 新图钉`, to: at })
  }
  const has = (to: TargetRef): boolean => pick.keys.has(relToKey(to)), why = (to: TargetRef): string => pick.why(relToKey(to))
  /** 点在图上：和平时同一份命中，叠在一起的照旧先出叠选卡。 */
  function click(p: Pt, scale: number, touch: boolean, pixel: readonly number[]): void {
    map.closeOverlap()
    const { stack, order } = hitsAt(map, p, scale, touch), tier = cardKeys(order, overlapTier(stack)), hit = order[0]
    if (tier) map.overlapCard = { at: { x: pixel[0]!, y: pixel[1]! }, keys: tier }
    else if (hit?.kind === 'feature') feature(hit.id)
    else if (hit?.kind === 'tile') tile(hit.id)
    else if (hit?.kind === 'pin') pin(hit.id)
    else if (hit?.holder?.kind === 'embedded') embedded(hit.holder.field, hit.holder.id)
    else if (pick.job?.spots) spot(p, scale)
    else if (hit) toast.info(BAKED)
  }
  return { on, feature, tile, pin, scene, level, has, why, click, embedded }
}
