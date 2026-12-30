// 探索记忆的存取和时机（6C-3 §2、§3）：一层一份内存（core/map/explored.ts），限知且开着迷雾时把全队看见的记进去，
//   编成 PNG 落进文件表，再把引用写到这一层的插件标记上。先文件后引用；身份变了（换战役、读档）就丢。
import { defineStore } from 'pinia'
import { computed, shallowRef, watch } from 'vue'
import { useMapStore } from './map'
import { useMapSightStore } from './map-sight'
import { useMapMovementStore } from './map-movement'
import { useCampaignStore } from './campaign'
import { useAppStore } from './app'
import { fileStoreOf } from '../core/files/file-store'
import { assetHashOf } from '../core/files/asset-ref'
import { MAP_FLAG } from '../core/map/data'
import { alongPath, applyDiff, blocksOf, diffOf, isExploredAt, edit, editCells, memoryOf, memorySize, mergeGrowth, paintMemory, remember, type Memory, type MemoryDiff } from '../core/map/explored'
import { exploredShapes } from '../core/map/vendor/atlas-lighting/app/vision/exploredShapes'
import type { ExploredEdit } from '../core/map/vendor/atlas-lighting/app/lighting/exploredEdits'
import { fogOn, ViewCache, type View } from '../core/map/sight-visibility'
import { doorSeenOf } from '../core/map/wall-props'
import { sceneRectOf } from '../core/map/scene-frame'
import type { Known } from '../core/map/fog-known'
import { note, walk, type WalkJob } from '../core/map/walk-explore'
import { sightClient, type SightClient } from '../core/map/sight-client'

export interface ExploredCodec {
  encode(m: Memory): Promise<Uint8Array>
  /** 解进 m（大小不一样按 m 的缩放）。 */
  decode(bytes: Uint8Array, m: Memory): Promise<void>
}
const browserCodec: ExploredCodec = {
  async encode(m) {
    const canvas = document.createElement('canvas')
    paintMemory(canvas, m)
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
    if (!blob) throw new Error('探索图编不出来')
    return new Uint8Array(await blob.arrayBuffer())
  },
  async decode(bytes, m) {
    const bitmap = await createImageBitmap(new Blob([bytes as BlobPart], { type: 'image/png' }))
    const canvas = document.createElement('canvas')
    canvas.width = m.width; canvas.height = m.height
    const g = canvas.getContext('2d', { willReadFrequently: true })!
    g.drawImage(bitmap, 0, 0, m.width, m.height)
    bitmap.close()
    const data = g.getImageData(0, 0, m.width, m.height).data
    for (let i = 0; i < m.bytes.length; i++) m.bytes[i] = data[i * 4 + 3]!
  },
}

export interface Entry {
  key: string; scene: string; level: string
  memory: Memory
  /** 这份内存对应存档里的哪个引用（null = 还没有）。 */
  ref: string | null
  ready: Promise<void>; loaded: boolean
  dirty: boolean; saving: Promise<void> | null
  /** 还在算的沿途探索：手动改、写盘之前先等它们并回来。 */
  walks: Set<Promise<void>>
  /** 正等着并一并：叫它别等了，马上存。 */
  hurry?: () => void
}
/** 变完隔这么久才编码存盘（毫秒）。 */
const SAVE_AFTER = 300
/** 落点那一下记到的，隔这么久才让画面跟着换（毫秒）：眼前本来就看得见，等沿途的一起换一次就够。 */
const SHOW_AFTER = 80

export const useMapExploredStore = defineStore('map-explored', () => {
  const map = useMapStore(), sight = useMapSightStore(), campaign = useCampaignStore(), app = useAppStore()
  let codec: ExploredCodec = browserCodec
  const setCodec = (c: ExploredCodec): void => { codec = c }
  /** 视野的后台线程：第一次要用才起；起不来或出错就不再用，改在主线程算。 */
  let helper: SightClient | null | undefined
  function helperNow(): SightClient | null {
    if (helper !== undefined) return helper
    const at = typeof Worker === 'undefined' ? null : app.svc().mapContent?.fileUrl('sight-worker.js') ?? null
    try { return helper = at ? sightClient(at) : null } catch (error) { return dropHelper(error) }
  }
  function dropHelper(error: unknown): null { console.warn('[trpg-assistant] 视野的后台线程用不了，改在主线程算', error); helper?.stop(); return helper = null }
  /** 编 PNG：后台能编就后台编，编不了照旧。 */
  async function encoded(m: Memory): Promise<Uint8Array> {
    const back = codec === browserCodec && typeof OffscreenCanvas !== 'undefined' ? helperNow() : null
    if (back) try { return await back.encode(m) } catch (error) { console.warn('[trpg-assistant] 后台编不了探索图，改在主线程编', error) }
    return codec.encode(m)
  }
  /** 画面跟着它重画。 */
  const tick = shallowRef(0)
  const entries = new Map<string, Entry>()

  const identity = (): string => `${campaign.workspace?.ownerKey ?? ''}|${campaign.contextVersion}`
  const sceneOf = (id: string): Record<string, unknown> | null => (map.scenes.find((s) => s._id === id) ?? null) as Record<string, unknown> | null
  const storedRef = (scene: string, level: string): string | null => {
    const l = ((sceneOf(scene)?.levels ?? []) as Array<{ _id: string; flags?: Record<string, { explored?: unknown } | undefined> }>).find((x) => x._id === level)
    const ref = l?.flags?.[MAP_FLAG]?.explored
    return typeof ref === 'string' && ref ? ref : null
  }

  async function read(e: Entry): Promise<void> {
    const hash = e.ref ? assetHashOf(e.ref) : null
    if (hash) {
      try {
        const got = await fileStoreOf(app.svc().db).get(hash)
        if (got) await codec.decode(got.bytes, e.memory)
        else console.warn('[trpg-assistant] 探索图文件不在了', e.ref)
      } catch (error) { console.warn('[trpg-assistant] 探索图读不出来，按没探过', error) }
    }
    e.loaded = true; tick.value++
  }
  /** 这一层的记忆。能写的窗口里内存那份最新：引用被别的写入换回旧的，不重读旧文件，改成把内存这份重新存一次（换战役、读档时 entries 会清空，自然照新节点读）；只读窗口照文件读。bounds = 这张图多大。 */
  function entryOf(scene: string, level: string, bounds: { width: number; height: number }): Entry {
    const key = `${identity()}|${scene}|${level}`, ref = storedRef(scene, level), want = memorySize(bounds)
    let e = entries.get(key)
    if (e && e.memory.width === want.width && e.memory.height === want.height && (e.ref === ref || !map.readOnly)) {
      if (e.ref !== ref) { const mine = e; mine.ref = ref; queueMicrotask(() => { void mine.ready.then(() => { if (entries.get(key) === mine) changed(mine) }) }) }
      return e
    }
    e = { key, scene, level, memory: memoryOf(bounds), ref, ready: Promise.resolve(), loaded: false, dirty: false, saving: null, walks: new Set() }
    entries.set(key, e)
    e.ready = read(e)
    return e
  }

  const bounds = computed(() => sight.bounds)
  /** 拿着 [迷雾] 工具（全知下也能改）。 */
  const editing = shallowRef(false)
  /** 现在看着的这一层；迷雾没开 = null。 */
  const current = computed((): Entry | null => {
    const scene = map.current?._id, level = map.level?._id
    if (!map.inCampaign || !scene || !level || !bounds.value || (!sight.on && !editing.value)) return null
    return entryOf(scene, level, bounds.value)
  })

  // ───── 记 ─────
  let showing: ReturnType<typeof setTimeout> | undefined, unseen = false
  const show = (): void => { clearTimeout(showing); showing = undefined; unseen = false; tick.value++ }
  /** 眼前看见的记下来。画面晚一点再换：后面跟着沿途探索的，等它一起。 */
  function record(e: Entry, view: View): void {
    if (map.readOnly || !note(e.memory, view)) return
    store(e); unseen = true
    showing ??= setTimeout(() => { showing = undefined; if (!e.walks.size) show() }, SHOW_AFTER)
  }
  let last: unknown[] = []
  watch([current, () => sight.partyView, () => current.value?.loaded ?? false], () => {
    const e = current.value, view = sight.partyView
    if (!e?.loaded || !view) return
    // 视野真的变了才记：写引用这类改动也会让它重算一遍（算出来的还是那几块），那不该把刚遮住的又记回来
    const now: unknown[] = [e, view.ambient.ambient, JSON.stringify(view.ambient.zones ?? []), ...view.sight.regions.map((r) => r.polygon), ...view.lights.map((l) => l.polygon)]
    if (now.length === last.length && now.every((v, i) => v === last[i])) return
    last = now
    record(e, view)
  }, { immediate: true })

  /** 让画面先画一帧再接着算；窗口看不见时没有“下一帧”，等一小会儿就走。 */
  const breath = (): Promise<void> => new Promise((r) => { const t = setTimeout(r, 40); if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { clearTimeout(t); setTimeout(r, 0) }) })
  // 战术移动沿走过的路都掀开（自由拖动、传送只掀落点，上面那个监听管）
  const movement = useMapMovementStore(), walkCache = new ViewCache()
  watch(() => movement.lastMove, async (move) => {
    const e = current.value
    if (!move || move.intent !== 'move' || !e) return
    // 沿途每半格都算；墙、灯按走的这一刻定下，之后开关门、换图都不影响这一趟。画面、筛选、存盘等全走完只跟着变一次
    const paths = move.actors.map((a) => ({ who: a.subject.kind === 'token' ? a.subject.tokenId : `party:${a.subject.who}`, points: alongPath(a.path, sight.cell / 2) }))
    if (!e.loaded) await e.ready
    const job = map.readOnly ? null : sight.walkOf(paths)
    if (!job) return
    const mine: Promise<void> = explore(e, job).catch((error: unknown) => { console.error('[trpg-assistant] 沿途探索没算完', error) }).finally(() => { e.walks.delete(mine) })
    e.walks.add(mine)
  })
  /** 一趟的沿途探索：后台算好多出来的那块再并回来；后台用不了就在主线程一点一点算，结果一样。 */
  async function explore(e: Entry, job: Omit<WalkJob, 'memory'>): Promise<void> {
    const back = helperNow()
    if (back) {
      try {
        const growth = await back.walk({ ...job, memory: e.memory })
        if (entries.get(e.key) !== e) return // 换了战役、读了档：不要了
        if (growth && mergeGrowth(e.memory, growth)) changed(e); else if (unseen) show()
        return
      } catch (error) { dropHelper(error) }
    }
    await breath() // 先让落点那一下画出来
    const steps = walk({ ...job, memory: e.memory }, walkCache)
    let since = performance.now(), step = steps.next()
    while (!step.done) {
      if (performance.now() - since > 12) { await breath(); since = performance.now() }
      if (entries.get(e.key) !== e) return
      step = steps.next()
    }
    if (step.value) changed(e); else if (unseen) show()
  }
  /** 等还在算的沿途探索都并回来。 */
  const walked = async (e: Entry): Promise<void> => { while (e.walks.size) await Promise.all(e.walks) }

  // ───── 不剧透：这一点探到过没有（6C-3 §8）─────
  const fogAt = (sceneId: string, level: string | null): boolean => fogOn(sceneOf(sceneId), level)
  /** 现在看不看得见这扇门：门压在视野边上，两边各探几个像素。没在限知里 = 说不好，当没看见（回到限知看见了会自己去掉记号）。 */
  function sees(wall: Record<string, unknown>): boolean {
    const view = sight.partyView, c = wall.c as number[] | undefined, s = map.current
    if (!view || !c || !s) return false
    const f = sceneRectOf(map.asWritten(s as never) as never), x = (c[0]! + c[2]!) / 2 - f.x, y = (c[1]! + c[3]!) / 2 - f.y
    const long = Math.hypot(c[2]! - c[0]!, c[3]! - c[1]!) || 1, nx = -(c[3]! - c[1]!) / long, ny = (c[2]! - c[0]!) / long
    return [-4, 4].some((d) => view.at({ x: x + nx * d, y: y + ny * d }) !== 'unseen')
  }
  /** 限知时给各处用的判断；全知 = 全都认得（null）。 */
  const facing = new WeakMap<Entry, { tick: number; view: View | null; known: Known }>()
  /** 探过的加上正看着的，合成一份再问（逐点去问视野太慢：一个要素要试几百点）。记忆或视野变了才重合一次。 */
  function knownIn(e: Entry, live: View | null): Known {
    const had = facing.get(e)
    if (had && had.tick === tick.value && had.view === live) return had.known
    let m = e.memory
    const shapes = live && exploredShapes(live.sight, { ...live.ambient, exploredMemory: true }, live.lights)
    if (shapes) { m = { ...m, bytes: m.bytes.slice() }; remember(m, shapes) }
    // 墙和门正好在看得见的边上：往四边让两格像素，不然人一走开，看过的门就从图上没了
    const d = 2 / m.scale, any = blocksOf(m)
    const known: Known = Object.assign((x: number, y: number) => isExploredAt(m, x, y) || isExploredAt(m, x - d, y) || isExploredAt(m, x + d, y) || isExploredAt(m, x, y - d) || isExploredAt(m, x, y + d),
      { any: (x0: number, y0: number, x1: number, y1: number) => any(x0 - d, y0 - d, x1 + d, y1 + d) })
    facing.set(e, { tick: tick.value, view: live, known })
    return known
  }
  function gate(sceneId: string, levelId: string | null): Known | null {
    if (map.local?.sight !== 'limited' || !map.inCampaign) return null
    const here = map.current?._id === sceneId, level = levelId ?? (here ? map.level?._id ?? '' : (sceneOf(sceneId)?.levels as Array<{ _id: string }> | undefined)?.[0]?._id ?? '')
    if (!fogAt(sceneId, level || null)) return null
    const size = here && bounds.value ? bounds.value : sight.boundsOf(sceneId)
    if (!size) return () => false
    const live = here && map.level?._id === level ? sight.view : null
    if (!live && !storedRef(sceneId, level) && !entries.has(`${identity()}|${sceneId}|${level}`)) return () => false // 从没探过
    const e = entryOf(sceneId, level, size)
    return knownIn(e, live)
  }
  /** 这张图这一层去过没有（楼梯按钮写不写目的地名字用）。 */
  const exploredLevel = (sceneId: string, level: string | null): boolean => !fogAt(sceneId, level) || ((sceneOf(sceneId)?.levels ?? []) as Array<{ _id: string }>).some((l) => (!level || l._id === level) && !!storedRef(sceneId, l._id))
  /** 搜别的图之前：把要用到的探索图先读好，不然读到一半会当成没去过。 */
  async function prepare(sceneIds: readonly string[]): Promise<void> {
    const waits: Promise<void>[] = []
    for (const id of sceneIds) {
      const size = sight.boundsOf(id)
      for (const l of (sceneOf(id)?.levels ?? []) as Array<{ _id: string }>) if (size && fogAt(id, l._id) && storedRef(id, l._id)) waits.push(entryOf(id, l._id, size).ready)
    }
    await Promise.all(waits)
  }
  watch([tick, () => sight.view, () => map.local?.sight, () => current.value?.loaded], () => { map.fogGate = map.local?.sight === 'limited' ? { at: gate, prepare, sees } : null }, { immediate: true })
  // 又看见了的门：不再照记着的样子画
  watch(() => sight.partyView, () => {
    const again = ((map.current as unknown as { walls?: Array<Record<string, unknown>> } | null)?.walls ?? []).filter((w) => doorSeenOf(w) !== null && sees(w))
    if (again.length) map.forgetDoors(again.map((w) => String(w._id)))
  }, { flush: 'post' })

  // 切到限知（或记忆刚读好）时，选中的东西不该看到就立刻清掉（棋子那一类 map-sight 已经管了）
  watch([() => map.local?.sight, () => current.value?.loaded], () => {
    const key = map.pickedThing
    if (map.local?.sight !== 'limited' || !key || key.startsWith('tokens:')) return
    const shown = map.sceneObjects.items.some((i) => i.key === key) || [...map.featureItems.regions, ...map.featureItems.streets, ...map.featureItems.markers].some((i) => i.key === key)
    if (!shown) map.clearSelection()
  }, { flush: 'post' })

  // ───── 存 ─────
  function changed(e: Entry): void {
    store(e)
    show()
  }
  function store(e: Entry): void {
    e.dirty = true
    // 没存成：记忆还在，下次再变时重试；不许把别的写盘带倒
    e.saving ??= save(e).catch((error: unknown) => { e.dirty = true; console.error('[trpg-assistant] 探索图没存成，下次变化时再试', error) }).finally(() => { e.saving = null })
  }
  let rushing = 0
  async function save(e: Entry): Promise<void> {
    const owner = identity()
    while (e.dirty) {
      e.dirty = false
      // 一串变化（走一步里好几个响应、连着走几步）并成一次编码；写盘、切走在等时马上存
      await new Promise<void>((r) => { const t = setTimeout(r, SAVE_AFTER); e.hurry = () => { clearTimeout(t); r() }; if (rushing) e.hurry() })
      delete e.hurry
      await walked(e) // 沿途的还在算就等它，一趟只存一次
      const bytes = await encoded(e.memory)
      const batch = fileStoreOf(app.svc().db).batch()
      const put = await batch.put(bytes, 'image/png', { tag: 'explored' })
      // 身份变了（换战役、读档）：这次结果不要
      if (identity() !== owner || entries.get(e.key) !== e || map.readOnly) { await batch.commit(); return }
      const ref = `trpg-asset/${put.hash}.png`
      if (ref !== e.ref) { e.ref = ref; map.setExploredRef(e.scene, e.level, ref) }
      await batch.commit()
    }
  }
  /** 还没落稳的都等完（写盘、导出、切走之前）。 */
  async function flush(): Promise<void> {
    rushing++
    try {
      await Promise.all([...entries.values()].map(walked))
      for (const e of entries.values()) { if (e.dirty && !e.saving) changed(e); e.hurry?.() } // 上次没存成的，写盘前再试一次
      await Promise.all([...entries.values()].map((e) => e.saving).filter(Boolean))
    } finally { rushing-- }
  }
  campaign.beforeFlush(flush)
  watch(() => identity(), () => entries.clear())

  // ───── 手动改（[迷雾] 工具）─────
  /** 一笔：改内存、进全图同一条撤销。cells = 按格时的格子多边形。 */
  async function stroke(what: ExploredEdit | { mode: ExploredEdit['mode']; cells: Array<Array<{ x: number; y: number }>> }): Promise<MemoryDiff | null> {
    const e = current.value, size = bounds.value
    if (!e || !size || map.readOnly) return null
    await e.ready; await walked(e) // 刚走过的先并回来，不然遮住的又会被它掀开
    const diff = 'cells' in what ? editCells(e.memory, what.cells, what.mode) : edit(e.memory, what, size)
    if (!diff) return null
    map.rememberExplored(e.scene, e.level, diff)
    changed(e)
    return diff
  }
  /** 重置：清掉记忆，再按现在看得见的记一次；一步。 */
  async function reset(): Promise<void> {
    const e = current.value, view = sight.partyView
    if (!e || !bounds.value || map.readOnly) return
    await e.ready; await walked(e)
    const before = e.memory.bytes.slice()
    e.memory.bytes.fill(0)
    if (!view) last = [] // 全知下重置：现在没有视野可记，回到限知那一刻把眼前的补上
    if (view) { const shapes = exploredShapes(view.sight, { ...view.ambient, exploredMemory: true }, view.lights); if (shapes) remember(e.memory, shapes) }
    const diff = diffOf(e.memory, before)
    if (!diff) return
    map.rememberExplored(e.scene, e.level, diff)
    changed(e)
  }
  async function undoStep(scene: string, level: string, diff: MemoryDiff, undone: boolean): Promise<void> {
    const s = map.current?._id === scene && map.level?._id === level && bounds.value ? bounds.value : sight.boundsOf(scene)
    if (!s) return
    const e = entryOf(scene, level, s)
    await e.ready; await walked(e)
    applyDiff(e.memory, diff, undone)
    changed(e)
  }
  map.onExploredStep(undoStep)

  return { gate, prepare, exploredLevel, editing, current, tick, entryOf, record, stroke, reset, flush, setCodec }
})
