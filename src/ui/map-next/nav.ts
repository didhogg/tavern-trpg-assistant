// 地图导航（设计 C4 / D06 / a5fe6510 M2）：树、面包屑、搜索、楼层条、历史 [←][→] 全走这一个入口。
// 历史只在内存里（50 步，不写 localStorage、不进存档）；晚到的异步结果用递增序号丢弃，快切 A→B→C 不回跳。
import { defineStore } from 'pinia'
import { computed, reactive, ref, shallowRef } from 'vue'
import { scenesIn } from '../../core/map/atlas'
import { levelsOf } from '../../core/map/data'
import { selectKindOf } from '../../core/map/layers'
import { nearestPointOf, SCENE_NEARBY } from '../../core/map/scene-view'
import { buildTree } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import type { FeatureHit } from '../../stores/map-sources'
import { useToastStore } from '../../stores/toast'
import { canBack, canForward, emptyHistory, pushEntry, refreshCurrent, step, type History, type NavCamera, type NavEntry, type NavSource } from './nav-history'

export interface GoTarget { scene: string; level?: string | null; selected?: { kind: string; id: string } | null; focus?: { x: number; y: number } | null }
export type CanvasFailure = 'file-missing' | 'net-failed'

export const useMapNav = defineStore('map-nav', () => {
  const map = useMapStore()
  const toast = useToastStore()
  const history = shallowRef<History>(emptyHistory())
  /** 每次导航 +1；异步（搜索点击、按需取要素）回来时对不上就丢弃。 */
  const token = ref(0)
  /** 画布登记：读当前镜头（离开前写回历史）。 */
  const cameraGetter = shallowRef<(() => NavCamera | null) | null>(null)
  /** 同一张图内恢复镜头（后退 / 前进）：画布看到新的 n 就 setView。 */
  const cameraRequest = ref<(NavCamera & { n: number }) | null>(null)
  /** 画布读底图失败的层（「sceneId/levelId」→ 原因）：树里 [!] 小窗的第三、四态用；只有看过的层才会有记录。 */
  const failures = reactive(new Map<string, CanvasFailure>())
  /** [重试加载]：当前图当前层 → 通知画布重取；别的图先去那里（画布重建时自然重取）。 */
  const retryN = ref(0)
  function retry(scene: string, level: string): void { if (map.current?._id === scene && map.level?._id === level) retryN.value += 1; else go({ scene, level }, 'tree') }
  const failKey = (scene: string, level: string): string => `${scene}/${level}`

  const snapshot = (source: NavSource = 'start'): NavEntry | null => {
    const s = map.current
    if (!s) return null
    const sel = map.selected
    return { atlas: map.atlasId, scene: s._id, level: map.level?._id ?? null, camera: cameraGetter.value?.() ?? null, selected: sel ? { kind: sel.kind, id: sel.id } : null, source }
  }
  /** 第一次导航前，把当前位置记作起点。 */
  function seed(): void { if (history.value.index < 0) { const now = snapshot(); if (now) history.value = pushEntry(history.value, now) } }
  /** 当前图是别的原因换的（例如新建后自动打开）也要能后退回来：每次记录前补一下起点 / 更新当前项。 */
  function sync(): void {
    seed()
    const now = snapshot()
    const cur = history.value.entries[history.value.index]
    if (now && cur && (cur.scene !== now.scene || cur.level !== now.level)) history.value = pushEntry(history.value, now)
    else history.value = refreshCurrent(history.value, now)
  }

  const sceneExists = (id: string): boolean => map.scenes.some((s) => s._id === id)

  /** 去到一个位置：同一张图同一层就只做选中 / 居中；真的换了图或层才压栈。 */
  function go(t: GoTarget, source: NavSource): boolean {
    if (!sceneExists(t.scene)) return false
    sync()
    token.value += 1
    const from = { scene: map.current?._id, level: map.level?._id }
    if (t.scene !== from.scene) map.open(t.scene)
    if (map.current?._id !== t.scene) return false // 被工具的半成品保护拦下了：不记历史
    if (t.level && map.level?._id !== t.level) map.openLevel(t.level)
    if (t.level && map.level?._id !== t.level) return false
    if (t.selected) map.select(t.selected.kind, t.selected.id)
    if (t.focus) map.focusOn(t.focus)
    const now = snapshot(source)
    if (now && (now.scene !== from.scene || now.level !== from.level)) history.value = pushEntry(history.value, { ...now, camera: null })
    return true
  }

  /** 切到另一个地图集：回到它上次看的图；空集 = 只切集（没有图可记历史）。 */
  function goAtlas(id: string): boolean {
    const list = scenesIn(map.mapView, id)
    const last = map.local?.lastScene[id]
    const target = last && list.some((s) => s._id === last) ? last : buildTree(list, map.sceneOrder)[0]?.scene._id
    if (target) return go({ scene: target }, 'crumb')
    sync(); map.loadAtlas(id); return true
  }
  /** 画布居中请求：目标图的画布还没建好 / 还没读完时先放着，建好后由画布取走。 */
  const pendingFocus = ref<{ scene: string; x: number; y: number } | null>(null)
  /** 点搜索结果：跨图 / 跨层记历史 → 取出要素 → 选中并居中。晚到的结果（中间又切了图）直接丢弃。 */
  async function goFeature(hit: FeatureHit): Promise<boolean> {
    if (hit.layer === SCENE_NEARBY) {
      if (!go({ scene: hit.scene, level: hit.level ?? null }, 'search')) return false
      if (!map.openThing(hit.key, hit.scene)) { toast.push('error', '这个东西已经不在图上了'); return true }
      const item = map.sceneObjects.items.find((i) => i.key === hit.key), at = item ? nearestPointOf(item, 0, 0) : null
      if (at) map.focusOn(at)
      return true
    }
    const layer = map.allLayers.find((l) => l.id === hit.layer)
    if (!go({ scene: hit.scene, level: layer?.level ?? null }, 'search')) return false
    const mine = token.value
    try { await map.ensureFeature(hit.key) } catch (e) { if (mine === token.value) toast.push('error', `没能打开：${e instanceof Error ? e.message : String(e)}`); return true }
    if (mine !== token.value) return true
    const p = map.featurePoint(hit.key)
    if (!p) { toast.push('error', '这个东西已经不在图上了'); return true }
    if (layer) map.select(selectKindOf(layer), hit.key)
    pendingFocus.value = { scene: hit.scene, x: p.x, y: p.y }
    return true
  }

  /** 去地图上挑之前记下在哪；挑完回来（图、层、镜头、选中）。不进后退历史。 */
  const mark = (): NavEntry | null => snapshot()
  function backTo(e: NavEntry): void { token.value += 1; if (sceneExists(e.scene)) restore(e) }
  function restore(e: NavEntry): void {
    const local = map.local
    const sameScene = map.current?._id === e.scene
    if (local && e.camera) {
      if (sameScene) cameraRequest.value = { ...e.camera, n: (cameraRequest.value?.n ?? 0) + 1 }
      else local.cameras[e.scene] = { ...e.camera } // 画布按图重建，会读到它
    }
    if (!sameScene) map.open(e.scene)
    if (e.level && map.level?._id !== e.level) map.openLevel(e.level)
    if (e.selected) map.select(e.selected.kind, e.selected.id)
    else map.clearSelection()
  }

  function move(dir: -1 | 1): void {
    sync()
    token.value += 1
    const before = history.value
    // 历史里的项指向已经不存在的图、或已经被搬走 / 并掉的楼层 = 跳过（设计 A7：任一处指向已消失的对象就是 bug）
    const r = step(before, dir, (e) => { const sc = map.scenes.find((s) => s._id === e.scene); return !!sc && (!e.level || levelsOf(sc).some((l) => l._id === e.level)) })
    if (!r.entry) {
      if (r.dropped) { history.value = r.history; toast.push('info', '历史记录中的地图已不存在') }
      return
    }
    history.value = r.history
    restore(r.entry)
    if (map.current?._id !== r.entry.scene) { history.value = before; return } // 被工具保护拦下：原样不动
    if (r.dropped) toast.push('info', dir < 0 ? '上一张地图已不存在，已跳至更早记录' : '下一张地图已不存在，已跳至更晚记录')
  }
  const back = (): void => move(-1)
  const forward = (): void => move(1)

  const hasBack = computed(() => canBack(history.value))
  const hasForward = computed(() => canForward(history.value))
  /** 悬停提示：返回哪张图。 */
  const backName = computed(() => { const e = history.value.entries[history.value.index - 1]; return e ? map.scenes.find((s) => s._id === e.scene)?.name ?? null : null })
  const forwardName = computed(() => { const e = history.value.entries[history.value.index + 1]; return e ? map.scenes.find((s) => s._id === e.scene)?.name ?? null : null })

  function setFailure(scene: string, level: string, f: CanvasFailure | null): void { if (f) failures.set(failKey(scene, level), f); else failures.delete(failKey(scene, level)) }
  const failureOf = (scene: string, level: string): CanvasFailure | null => failures.get(failKey(scene, level)) ?? null

  /** 从棋子打开人物卡时记下的位置；人物页顶上的「返回地图」用它。 */
  const fromToken = shallowRef<NavEntry | null>(null)
  return { fromToken, mark, backTo, goAtlas, goFeature, pendingFocus, retryN, retry, history, token, cameraGetter, cameraRequest, failures, go, back, forward, hasBack, hasForward, backName, forwardName, setFailure, failureOf, sync }
})
