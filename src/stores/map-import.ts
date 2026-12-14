// 单一导入入口（P8-F F3，store 一侧）：分析（原件入库 → 认格式 → 读取 → 逐层状态）和落地（按「放到哪里」建图 / 加层 / 换底图，写来源记录）。
//   落地全用地图 store 已有的动作（建图、加层、换底图、导入官方场景、导入日志），只多写一步来源记录；不另起存档结构。
//   放到哪里沿用原来的归属规则：开着战役 = 只进当前战役；没开战役 = 地图库空间（进全局库要用户明确选，由外层入口决定 space）。
import { shallowRef, type ComputedRef, type ShallowRef } from 'vue'
import { levelsOf, type SceneData } from '../core/map/data'
import { analyzeImport, attachDocs, placementOf, type ImportAnalysis, type ImportInput } from '../core/map/content/import'
import { fvttDrafts, fvttJournal, uvttDraft } from '../core/map/content/vtt'
import type { MapContentService } from '../core/map/content/service'
import { boundsOf } from '../core/map/layers'
import { putSources, type SourceDoc } from '../core/map/sources/records'
import { crsOf } from '../core/map/content/views'
import type { ImageImport } from '../core/map/import-registry'
import type { Georef } from '../core/map/georef'
import type { SceneDraft } from '../core/map/uvtt-scene'
import type { OriginalFile } from '../core/map/sources/types'
import type { Feature } from 'geojson'

/** 放到哪里：新建一张图（地图集 / 上级 / 名字）；或放进已有的图（数据挂到某层或每层；底图图片怎么用）。 */
import { defaultPlan, validatePlan, type ImportPlan, type PlaceTarget } from '../core/map/content/plan'
export type { PlaceTarget } from '../core/map/content/plan'

interface Deps {
  svc: () => MapContentService | undefined
  bytes: (f: OriginalFile) => Promise<Uint8Array>
  byId: ComputedRef<Map<string, SceneData>>
  sources: ComputedRef<SourceDoc[]>
  create: (input: { name: string; parent: string | null; atlas?: string | null; image?: ImageImport | null; size?: { width: number; height: number } }) => Promise<string>
  addLevel: (id: string, image?: ImageImport | null) => Promise<string>
  setLevelImage: (id: string, levelId: string, image: ImageImport) => Promise<void>
  setLevelGeoref: (id: string, levelId: string, g: Georef | null) => Promise<void>
  renameLevel: (id: string, levelId: string, name: string) => Promise<void>
  importScenes: (drafts: readonly SceneDraft[], target: { atlas: string | null; parent: string | null; name: string }) => Promise<string[]>
  importFvttJournal: (text: string) => Promise<number>
  write: (fn: (map: unknown) => Record<string, unknown>) => void
  ensureSources: (sceneId: string) => Promise<void>
  open: (id: string) => void
  /** 存档里地图段现在的样子（出错时整个退回去）。 */
  snapshot: () => unknown
  restore: (map: unknown) => void
}

/** 只有数据、没有底图图片时空白画布的宽（像素）；高按数据范围的比例。 */
const CANVAS = 4096

export function useMapImport(d: Deps) {
  const progress: ShallowRef<{ step: string; done: number; total: number } | null> = shallowRef(null)

  /** 第一步：分析。原件这一步就进了资产库（同内容只存一份），存档还没写；放弃导入不留来源记录。 */
  let active: AbortController | null = null
  async function analyzeFiles(inputs: readonly ImportInput[]): Promise<ImportAnalysis> {
    const svc = d.svc()
    if (!svc) throw new Error('这个环境没有地图读取后台线程')
    if (active) throw new Error('正在读取另一批原件')
    active = new AbortController()
    try { return await analyzeImport(svc, inputs, (step, done, total) => { progress.value = { step, done, total } }, active.signal) } finally { active = null; progress.value = null }
  }

  /**
   * 第二步：落地。先把要用的东西全部准备好（UVTT / FVTT 场景草稿、日志、空白画布范围；这一步只读，不写存档），
   * 再按顺序写；中途任何一步出错 = 地图段整个退回导入前的样子（原件留在资产库，下次导入同内容不重复存），把原因交给调用方显示。
   * 交回落到的地图编号（VTT 场景一份一张图时交回第一张）。
   */
  async function prepare(a: ImportAnalysis, target: PlaceTarget) {
    const svc = d.svc()
    if (!svc) throw new Error('这个环境没有地图读取后台线程')
    const p = placementOf(a)
    const docOf = (id: string): SourceDoc => a.docs.find((x) => x.id === id)!
    // ── 准备（只读） ──
    progress.value = { step: '准备', done: 0, total: 1 }
    const uvtt = p.scenes.map(docOf).filter((x) => x.reader === 'uvtt')
    const uvttScene = uvtt.length ? await uvttDraft(uvtt, d.bytes) : null
    const fvtt: Array<{ doc: SourceDoc; drafts: SceneDraft[] }> = []
    for (const doc of p.scenes.map(docOf).filter((x) => x.reader === 'fvtt')) fvtt.push({ doc, drafts: await fvttDrafts(doc, await svc.withItem(a.loaded[doc.id]!, 'scenes'), a.files, d.bytes) })
    const journal: Array<{ doc: SourceDoc; entries: Record<string, unknown>[] }> = []
    for (const doc of p.journal.map(docOf)) journal.push({ doc, entries: fvttJournal(await svc.withItem(a.loaded[doc.id]!, 'journal')) })
    const vttDocs = new Set([...uvtt, ...fvtt.map((x) => x.doc), ...journal.map((x) => x.doc)].map((x) => x.id))
    const rest = a.docs.filter((x) => !vttDocs.has(x.id))
    const canvas = rest.length && target.mode === 'new' && !p.levels.length ? await dataCanvas(svc, a, p.data) : null
    // ── 写 ──
    return async (placed: SourceDoc[]) => {

    let first: string | null = null
      // VTT：UVTT 一起成一张图（几份 = 几层），FVTT 场景各自一张；来源挂到建出来的图上（既是底图也是数据）
      const vttTarget = { atlas: target.mode === 'new' ? target.atlas : null, parent: target.mode === 'new' ? target.parent : null, name: target.mode === 'new' ? target.name : '' }
      if (uvttScene) {
        progress.value = { step: '建场景', done: 0, total: 1 }
        const [id] = await d.importScenes([uvttScene], vttTarget)
        if (!id) throw new Error('UVTT 场景没建出来')
        first ??= id
        placed.push(...uvtt.map((x) => ({ ...x, uses: [{ as: 'base' as const, scene: id }, { as: 'data' as const, scene: id }] })))
      }
      for (const { doc, drafts } of fvtt) {
        if (!drafts.length) continue
        const ids = await d.importScenes(drafts, vttTarget)
        first ??= ids[0] ?? null
        placed.push({ ...doc, uses: ids.map((scene) => ({ as: 'data' as const, scene })) })
      }
      for (const { doc, entries } of journal) {
        if (entries.length) await d.importFvttJournal(JSON.stringify(entries))
        // 日志原件跟着这次建出来的图走（随地图库 / 地图包带上）；同一来源里还有场景的（冒险）上面已经挂好了；
        // 只导了日志、没建图 = 原件留在本战役的来源记录里（不为了放它另建一张空图）
        if (!placed.some((x) => x.id === doc.id)) placed.push({ ...doc, uses: first ? [{ as: 'data', scene: first }] : [] })
      }
      if (rest.length && target.mode === 'new' && !p.levels.length && !p.data.length && !first) placed.push(...rest)
      else if (rest.length) {
        // 底图图片 + 数据：新建一张图，或放进已有的图
        const bases = new Map<string, string>()
        let scene: string
        let level: string | null = null
        if (target.mode === 'new') {
          const [head, ...more] = p.levels
          if (head) {
            scene = await d.create({ name: target.name, parent: target.parent, atlas: target.atlas, image: head.image })
            const lv = levelsOf(d.byId.value.get(scene)!)[0]!
            bases.set(head.source, lv._id)
            if (more.length) await d.renameLevel(scene, lv._id, head.name)
            for (const m of more) { const id = await d.addLevel(scene, m.image); await d.renameLevel(scene, id, m.name); bases.set(m.source, id) }
          } else {
            // 只有数据：空白画布按数据范围配准（数据坐标原样，不换算）；没有可画的坐标 = 照旧建空白图
            scene = await d.create({ name: target.name, parent: target.parent, atlas: target.atlas, ...(canvas ? { size: canvas.size } : {}) })
            const lv = levelsOf(d.byId.value.get(scene)!)[0]
            if (canvas && lv) await d.setLevelGeoref(scene, lv._id, canvas.georef)
          }
        } else {
          scene = target.scene
          level = target.level
          const s = d.byId.value.get(scene)
          if (!s) throw new Error('要放进的地图不在了')
          if (target.images === 'replace' && p.levels[0]) {
            const lv = target.level ?? levelsOf(s)[0]?._id
            if (!lv) throw new Error('这张图没有楼层')
            await d.setLevelImage(scene, lv, p.levels[0].image)
            bases.set(p.levels[0].source, lv)
            for (const m of p.levels.slice(1)) { const id = await d.addLevel(scene, m.image); await d.renameLevel(scene, id, m.name); bases.set(m.source, id) }
          } else if (target.images === 'level') {
            for (const m of p.levels) { const id = await d.addLevel(scene, m.image); await d.renameLevel(scene, id, m.name); bases.set(m.source, id) }
          }
        }
        placed.push(...attachDocs({ ...a, docs: rest }, scene, level, bases))
        first ??= scene
      }
      return first
    }
  }

  async function placePlan(a: ImportAnalysis, plan: ImportPlan): Promise<string> {
    const placed: SourceDoc[] = []
    let first: string | null = null
    let rollback: (() => void) | undefined
    try {
      const jobs = []
      for (const { part, target } of validatePlan(a, plan)) {
        if (target.mode === 'into') {
          const scene = d.byId.value.get(target.scene)
          if (!scene || (target.level && !levelsOf(scene).some(l => l._id === target.level))) throw new Error('目标地图或层级不存在')
        }
        jobs.push(await prepare(part, target))
      }
      const before = d.snapshot()
      rollback = () => d.restore(before)
      for (const run of jobs) {
        const id = await run(placed)
        first ??= id
      }
      // 来源记录最后一次写进去：前面的图都建好了才写，写完才算导入成功
      if (placed.length) d.write((map) => putSources(map, placed))
    } catch (error) {
      rollback?.()
      throw new Error(`导入没完成，地图已退回导入前的样子（原件留在资产库里）：${error instanceof Error ? error.message : String(error)}`, { cause: error })
    } finally {
      progress.value = null
    }
    for (const s of new Set(placed.flatMap((x) => x.uses.map((u) => u.scene)).filter((x): x is string => !!x))) void d.ensureSources(s)
    if (first) d.open(first)
    return first ?? ''
  }

  const placeAnalysis = (a: ImportAnalysis, target: PlaceTarget) => placePlan(a, defaultPlan(a, target))
  return { importStep: progress, analyzeFiles, placeAnalysis, defaultPlan, placePlan, cancelImport: () => active?.abort(new Error('已取消导入')) }
}

type Extent = [number, number, number, number]
const extentOf = (it: { detail: Record<string, unknown> }): Extent | null => {
  const g = Array.isArray(it.detail.geometryFields) ? it.detail.geometryFields as Array<{ extent?: unknown }> : []
  const e = g.map((x) => x.extent).find((x): x is Extent => Array.isArray(x) && x.length >= 4 && x.every((n) => typeof n === 'number' && Number.isFinite(n)))
  return e ?? null
}

/**
 * 只有数据时的空白画布：按数据范围定场景大小和楼层配准（画布像素 ↔ 数据坐标，仿射、无旋转）。
 * 范围优先用读取器报的（GDAL 的图层外框；工程图层看它指向的依赖文件）；读取器报不出范围的子层才读这一层的对象算外框。
 */
async function dataCanvas(svc: MapContentService, a: ImportAnalysis, data: readonly string[]): Promise<{ size: { width: number; height: number }; georef: Georef } | null> {
  const boxes: Extent[] = []
  let crs: string | undefined
  const want = new Set(data)
  for (const d of a.docs) if (d.parent && want.has(d.parent)) want.add(d.id)
  for (const id of want) {
    const l = a.loaded[id]
    if (!l) continue
    for (const it of l.items) {
      if (it.family !== 'data' || it.detail.target) continue // 工程图层：范围在它指向的依赖文件里（依赖也在 want 里）
      crs ??= crsOf(it)
      const e = extentOf(it)
      if (e) { boxes.push(e); continue }
      if (Array.isArray(it.detail.geometryFields)) continue // GDAL 报了结构但没有范围 = 没有几何
      const b = boundsOf((await svc.withItem(l, it.key)).objects.get(it.key)!.map((o) => (o.value as { type?: string; geometry?: Feature['geometry'] })).filter((v) => v?.type === 'Feature').map((v) => ({ geometry: v.geometry ?? null })) as never)
      if (b) boxes.push([b.minX, b.minY, b.maxX, b.maxY])
    }
  }
  if (!boxes.length) return null
  const b = { minX: Math.min(...boxes.map((x) => x[0])), minY: Math.min(...boxes.map((x) => x[1])), maxX: Math.max(...boxes.map((x) => x[2])), maxY: Math.max(...boxes.map((x) => x[3])) }
  const w = b.maxX - b.minX || 1, h = b.maxY - b.minY || 1
  const width = CANVAS, height = Math.max(1, Math.round(CANVAS * (h / w)))
  return { size: { width, height }, georef: { kind: 'affine', a: w / width, b: 0, c: b.minX, d: 0, e: -h / height, f: b.maxY, source: 'data-extent', ...(crs ? { crs } : {}) } }
}
