// 底本往来（P8-L1 L-B，设计稿 §8.5）：底本新版对比、缺底本恢复、地图库里隐藏 / 恢复显示 / 彻底删除底本。
//   比较和改写都在这里，界面只画交出的结果；合并规则在 core/map/library/merge.ts（planRebase / applyRebase / pushBlockers）。
import { computed, type ComputedRef } from 'vue'
import { useAppStore } from './app'
import { useMapLibraryStore } from './map-library'
import { TrpgError } from '../core/errors'
import { isObject } from '../core/saves/state'
import { patchesOf, refsOf, type BaseDocs, type Composed, type Doc, type MapPatch, type MapRef } from '../core/map/overlay'
import { ENTRY_KINDS, entriesOf, pushBlockers, type EntryKind, type RebaseConflict } from '../core/map/library/merge'
import { baseOf } from '../core/map/base'
import { initialLevelOf, type SceneData } from '../core/map/data'
import type { MapHolder } from '../core/map/library/service'

export interface MapBaselineDeps {
  composition: ComputedRef<Composed>
  space: ComputedRef<'campaign' | 'library'>
  stored: () => Doc
  writeStored: (fn: (stored: Doc) => Doc) => void
  patchCount: (map: string) => number
  rebasePlan: (map: string, toVersion: string) => Promise<RebaseConflict[]>
}

/** 两个版本之间按条目种类数的变化（新增 / 修改 / 删除）。 */
/** file = 地图文件的原件内容（按来源里的路径和哈希比）；source = 地图文件这条记录本身（挂在哪、设置、名字）。 */
export type ChangeCounts = Record<EntryKind | 'file', { added: number; changed: number; removed: number }>
export interface BaselineInfo {
  map: string
  name: string
  from: { id: string; seq?: number; createdAt?: number }
  to: { id: string; seq: number; createdAt: number; note: string }
  blockers: string[]
  changes: ChangeCounts
  /** 本分支改了几处；能自动套用几处（= 改动数 - 冲突数）。 */
  mine: number
  conflicts: RebaseConflict[]
}
/** 一张缺底本的图：本分支在它身上存了什么（找回前原样保留，设计稿 §8.5.3）。 */
export interface MissingBase {
  ref: MapRef
  changes: number
  notes: number
  positions: number
  layers: number
  /** 「先只读打开」能看到的：位置、要素、笔记（只读，可复制）。 */
  read: MissingRead
}
export interface MissingRead { positions: string[]; features: string[]; notes: Array<{ name: string; text: string }> }
/** 改绑前的检查：本分支的改动按编号在目标底本里能对上几处。 */
export interface RebindCheck {
  total: number
  matched: number
  clash: string | null
}

const arr = (d: Doc, k: string): Doc[] => (Array.isArray(d[k]) ? ((d[k] as unknown[]).filter(isObject) as Doc[]) : [])
const idOf = (d: unknown): string => (isObject(d) ? String(d._id ?? d.id ?? '') : '')
const KINDS: Array<EntryKind | 'file'> = [...ENTRY_KINDS, 'file']
const same = (a: Doc, b: Doc): boolean => JSON.stringify(a) === JSON.stringify(b)
type FileRow = { path: string; hash: string }
const filesOf = (d: Doc): FileRow[] => (Array.isArray(d.files) ? (d.files as unknown[]).filter(isObject).map((f) => ({ path: String(f.path ?? ''), hash: String(f.hash ?? '') })) : [])
/** 地图文件记录去掉原件表：原件的变化单算在 file 里，不重复算进记录。 */
const withoutFiles = (d: Doc): Doc => { const { files: _f, ...rest } = d; return rest }

/**
 * 两版之间按官方编号 / 稳定编号数变化。地图文件分两层：记录本身（挂在哪、设置、名字）和它的原件（按路径 + 哈希）：
 *   同路径换了内容 = 修改；同内容换了路径（改名、挪文件夹）= 修改，不算一删一增；只改挂的地方不算原件变化。
 */
export function countChanges(a: BaseDocs, b: BaseDocs): ChangeCounts {
  const out = Object.fromEntries(KINDS.map((k) => [k, { added: 0, changed: 0, removed: 0 }])) as ChangeCounts
  const o = entriesOf(a),
    n = entriesOf(b)
  for (const [key, e] of n) {
    const was = o.get(key)
    if (!was) out[e.kind].added++
    else if (e.kind === 'source' ? !same(withoutFiles(was.doc), withoutFiles(e.doc)) : !same(was.doc, e.doc)) out[e.kind].changed++
  }
  for (const [key, e] of o) if (!n.has(key)) out[e.kind].removed++
  // 原件：同一条地图文件记录里逐个比；新增 / 删掉的记录，它的原件整份算新增 / 删除
  for (const key of new Set([...o.keys(), ...n.keys()])) {
    if (!key.startsWith('source:')) continue
    const before = o.get(key) ? filesOf(o.get(key)!.doc) : [], after = n.get(key) ? filesOf(n.get(key)!.doc) : []
    const left = new Map(before.map((f) => [f.path, f.hash])), right = new Map(after.map((f) => [f.path, f.hash]))
    const gone = before.filter((f) => !right.has(f.path)), added = after.filter((f) => !left.has(f.path))
    for (const f of after) if (left.has(f.path) && left.get(f.path) !== f.hash) out.file.changed++
    const goneHashes = gone.map((f) => f.hash)
    for (const f of added) { const i = goneHashes.indexOf(f.hash); if (i >= 0) { goneHashes.splice(i, 1); out.file.changed++ } else out.file.added++ }
    out.file.removed += goneHashes.length
  }
  return out
}

const textOf = (n: Doc): string => arr(n, 'pages').map((page) => (isObject(page.text) ? String(page.text.content ?? '').replace(/<[^>]+>/g, ' ') : String(page.name ?? ''))).join(' ').replace(/\s+/g, ' ').trim()
const featName = (f: Doc, key: string): string => { const p = isObject(f.properties) ? f.properties : {}; return String(p.name ?? p.Name ?? p.title ?? key) }
/** 缺原始版本的图上本分支保留的东西（只读打开用）。 */
function readOnlyOf(s: Doc, map: string, p: MapPatch): MissingRead {
  const positions = arr(s, 'positions').filter((x) => x.scene === map).map((x) => `${String(x.who)}${isObject(x.point) ? `（${Math.round(Number(x.point.x))}, ${Math.round(Number(x.point.y))}）` : ' · 未标坐标'}`)
  const features = [
    ...Object.values(p.added ?? {}).flat().map((f, i) => `新增 · ${featName(f, `#${i + 1}`)}`),
    ...Object.entries(p.docs ?? {}).filter(([k]) => k.startsWith('feature:')).map(([k, d]) => `已改 · ${featName(d, k.slice(k.lastIndexOf('/') + 1))}`),
    ...arr(s, 'layers').filter((l) => l.scene === map).flatMap((l) => (isObject(l.data) ? arr(l.data, 'features') : []).map((f, i) => `新增 · ${featName(f, `#${i + 1}`)}`)),
  ]
  const notes = Object.entries(p.docs ?? {}).filter(([k]) => k.startsWith('note:')).map(([k, n]) => ({ name: String(n.name ?? k.slice(5)), text: textOf(n) }))
  return { positions, features, notes }
}

export function useMapBaseline(deps: MapBaselineDeps) {
  const app = useAppStore()
  const lib = useMapLibraryStore()
  const library = () => app.svc().mapLibrary
  const refOf = (map: string): MapRef | undefined => refsOf(deps.stored()).find((r) => r.map === map)

  // ───────── 底本新版（§8.5.1） ─────────
  async function baselineInfo(map: string, toVersion?: string): Promise<BaselineInfo> {
    const ref = refOf(map)
    if (!ref) throw new TrpgError('E_NOT_FOUND', '本战役没有用这张图')
    await lib.refreshBases()
    const to = lib.versionOf(toVersion ?? lib.latestOf(map)?.id ?? '')
    if (!to) throw new TrpgError('E_NOT_FOUND', '地图库里没有这一版')
    const [o, n] = [await library().load(ref.version), await library().load(to.id)]
    if (!o || !n) throw new TrpgError('E_NOT_FOUND', '地图库里找不到这个版本')
    const from = lib.versionOf(ref.version)
    const conflicts = await deps.rebasePlan(map, to.id)
    return {
      map,
      name: String(n.scene.name ?? ref.name ?? ''),
      from: { id: ref.version, ...(from ? { seq: from.seq, createdAt: from.createdAt } : {}) },
      to: { id: to.id, seq: to.seq, createdAt: to.createdAt, note: to.note },
      blockers: pushBlockers(o, n),
      changes: countChanges(o, n),
      mine: deps.patchCount(map),
      conflicts,
    }
  }

  // ───────── 缺底本（§8.5.3，补充第 9 条：找回前只读打开） ─────────
  /** 真缺的（库里没有这个版本；还在读的不算）。只在本战役空间报。 */
  const missingBases = computed<MissingBase[]>(() => {
    if (deps.space.value !== 'campaign') return []
    const s = deps.stored()
    const patches = patchesOf(s)
    return deps.composition.value.missing
      .filter((r) => lib.stateOf(r.version) === 'missing')
      .map((ref) => {
        const p = patches[ref.map] ?? {}
        const notes = Object.keys(p.docs ?? {}).filter((k) => k.startsWith('note:')).length
        return {
          ref,
          changes: deps.patchCount(ref.map),
          notes,
          read: readOnlyOf(s, ref.map, p),
          positions: arr(s, 'positions').filter((x) => x.scene === ref.map).length,
          layers: arr(s, 'layers').filter((l) => l.scene === ref.map).length,
        }
      })
  })
  /** 再找一次（导入了底本 / 存档包之后）。 */
  async function retryMissing(): Promise<void> {
    await lib.refreshBases()
    await lib.ensure(deps.composition.value.missing.map((r) => r.version))
  }
  function rebindCheck(map: string, target: { map: string; version: string }): RebindCheck {
    const there = lib.lookup(target.version)
    if (!there) throw new TrpgError('E_NOT_FOUND', '地图库里找不到这个版本')
    const original = refOf(map)
    const old = original && lib.lookup(original.version)
    const known =
      old ??
      lib
        .versionsOf(map)
        .map((v) => lib.lookup(v.id))
        .find(Boolean)
    // 原始版本在本机：按底图种类、尺寸、楼层比；不在本机：拿本战役保留的坐标（新加的要素、位置）对目标的坐标系和范围
    const mismatch = known ? pushBlockers(known, there).join('、') : coordsMismatch(map, there)
    const clash = mismatch || (target.map !== map && refOf(target.map) ? '本战役已经在用这张图了，不能再改用一次' : null)
    const p = patchesOf(deps.stored())[map] ?? {}
    const keys = [...Object.keys(p.docs ?? {}), ...(p.removed ?? []), ...Object.keys(p.added ?? {}).map((l) => `layer:${l}`)]
    const have = entriesOf(there)
    return { total: keys.length + (p.scene ? 1 : 0), matched: keys.filter((k) => have.has(k)).length + (p.scene ? 1 : 0), clash }
  }
  /** 本战役在这张缺原图的图上保留的坐标，和目标图的坐标系 / 范围对不对得上（瓦片图 = 经纬度；图片 = 像素，留 5% 余量）。 */
  function coordsMismatch(map: string, there: BaseDocs): string {
    const s = deps.stored()
    const p = patchesOf(s)[map] ?? {}
    const pts: Array<[number, number]> = []
    const walk = (v: unknown): void => {
      if (Array.isArray(v) && v.length >= 2 && typeof v[0] === 'number' && typeof v[1] === 'number') { pts.push([v[0], v[1]]); return }
      if (Array.isArray(v)) v.forEach(walk)
      else if (isObject(v)) { if ('coordinates' in v) walk(v.coordinates); else if ('geometry' in v) walk(v.geometry) }
    }
    for (const fs of Object.values(p.added ?? {})) walk(fs)
    for (const [k, d] of Object.entries(p.docs ?? {})) if (k.startsWith('feature:')) walk(d)
    for (const l of arr(s, 'layers').filter((x) => x.scene === map)) walk(isObject(l.data) ? l.data.features : [])
    for (const x of arr(s, 'positions').filter((y) => y.scene === map)) if (isObject(x.point)) pts.push([Number(x.point.x), Number(x.point.y)])
    if (!pts.length) return ''
    const tiles = baseOf(initialLevelOf(there.scene as unknown as SceneData)).kind === 'tiles'
    const w = Number(there.scene.width) || 0, h = Number(there.scene.height) || 0
    const bad = tiles
      ? pts.filter(([x, y]) => Math.abs(x) > 180 || Math.abs(y) > 90)
      : w && h ? pts.filter(([x, y]) => x < -w * 0.05 || y < -h * 0.05 || x > w * 1.05 || y > h * 1.05) : []
    if (!bad.length) return ''
    return tiles ? `本战役保留的 ${bad.length} 处坐标不是经纬度，和目标的在线瓦片坐标系不一致` : `本战役保留的 ${bad.length} 处坐标超出目标底图范围（${w}×${h}），坐标系不一致`
  }
  /** 改绑：这张图改指库里另一张底本的某个版本；修正、挂在这张图上的本分支图层和位置一并跟过去（按编号套，对不上的条目不显示但不删）。 */
  async function rebind(map: string, target: { map: string; version: string }): Promise<void> {
    await lib.ensure([target.version])
    const chk = rebindCheck(map, target)
    if (chk.clash) throw new TrpgError('E_BAD_CONTENT', chk.clash)
    const there = lib.lookup(target.version)!
    const sid = idOf(there.scene)
    deps.writeStored((s) => {
      const patches = { ...patchesOf(s) }
      if (patches[map]) {
        if (target.map !== map) {
          patches[target.map] = patches[map]!
          delete patches[map]
        }
      }
      const next: Doc = {
        ...s,
        refs: refsOf(s).map((r) => (r.map === map ? { map: target.map, version: target.version, name: String(there.scene.name ?? r.name ?? '') } : r)),
        layers: arr(s, 'layers').map((l) => (l.scene === map ? { ...l, scene: sid } : l)),
        positions: arr(s, 'positions').map((x) => (x.scene === map ? { ...x, scene: sid } : x)),
      }
      if (Object.keys(patches).length) next.patches = patches
      else delete next.patches
      return next
    })
  }

  // ───────── 地图库里删底本（§8.5.4） ─────────
  const holdersOf = (map: string): Promise<MapHolder[]> => lib.holdersOf(map)
  /** 地图库草稿里去掉 / 补回这张底本的引用（隐藏的底本不出现在地图库的地图树里）。 */
  function dropFromWork(map: string): void {
    if (!lib.work) return
    const w = lib.work.map
    const patches = { ...patchesOf(w) }
    delete patches[map]
    const next: Doc = { ...w, refs: refsOf(w).filter((r) => r.map !== map) }
    if (Object.keys(patches).length) next.patches = patches
    else delete next.patches
    lib.setWork(next)
  }
  async function hideBase(map: string): Promise<void> {
    await library().setHidden(map, true)
    if (!lib.work) await lib.loadWork()
    dropFromWork(map)
    await lib.flush()
    await lib.refreshBases()
  }
  async function unhideBase(map: string): Promise<void> {
    await library().setHidden(map, false)
    await lib.refreshBases()
    const latest = lib.latestOf(map)
    if (!lib.work) await lib.loadWork()
    if (latest && !refsOf(lib.work!.map).some((r) => r.map === map)) {
      await lib.ensure([latest.id])
      lib.setWork({ ...lib.work!.map, refs: [...refsOf(lib.work!.map), { map, version: latest.id, name: lib.baseOf(map)?.name ?? '' }] })
    }
    await lib.flush()
  }
  /** 彻底删除：还有存档在用会被服务拒绝（只能隐藏）。 */
  async function purgeBase(map: string): Promise<void> {
    await library().purge(map)
    if (!lib.work) await lib.loadWork()
    dropFromWork(map)
    await lib.flush()
    await lib.refreshBases()
  }
  /** 「已隐藏 (N)」列表。 */
  const hiddenBases = computed(() => lib.bases.filter((b) => b.hidden))

  return { baselineInfo, missingBases, retryMissing, rebindCheck, rebind, holdersOf, hideBase, unhideBase, purgeBase, hiddenBases }
}
