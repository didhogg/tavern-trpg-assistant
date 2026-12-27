/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 真的地图 store、真的资产库、真的后台读取线程代码，在单测里跑整条「资料库的一本书 → 战役」。
//   只换掉单测里起不来的三样：浏览器的 Worker 外壳（线程代码照跑）、Foundry 小窗（类清洗 = 原样交回；作者的地图导入按书的正文出场景）、资料库服务（正文从文件给）。
import { createPinia, setActivePinia } from 'pinia'
import { vi } from 'vitest'
import { TrpgDatabase } from '../../src/core/db'
import { AssetUrls } from '../../src/core/files/asset-urls'
import { MapLibrary } from '../../src/core/map/library/service'
import { MapContentService } from '../../src/core/map/content/service'
import { authorMapKey } from '../../src/library/map-identity'

type Row = Record<string, any>
export interface Shelf { [setPropCorpus: string]: { head: Row; data: unknown[] } }
/** net：官方数据文件的字；抛错 = 没下载到。vehicles：自制包里装好的载具图文。 */
/** authored：墙和灯只照原件里写的 foundrySceneRoot（场景按作者导入器的摆法：图 × 格子倍数、底图偏移 = −格子偏移），没写的图就是空的。 */
export interface Outside { authored?: boolean; walls: boolean; file: (source: string, path: string) => string | null; vehicles: Row[]; onScenes?: () => void }

const images = (v: unknown, out: Row[] = [], stack: string[] = []): Row[] => {
  if (Array.isArray(v)) for (const x of v) images(x, out, stack)
  else if (v && typeof v === 'object') {
    const o = v as Row
    if (o.type === 'image' && (o.imageType === 'map' || o.imageType === 'mapPlayer')) out.push({ ...o, _in: stack.at(-1) ?? '' })
    else { const next = o.name ? [...stack, String(o.name)] : stack; for (const x of Object.values(o)) images(x, out, next) }
  }
  return out
}
const areaIds = (v: unknown, out = new Set<string>()): Set<string> => { if (Array.isArray(v)) v.forEach((x) => areaIds(x, out)); else if (v && typeof v === 'object') { const o = v as Row; if (typeof o.id === 'string') out.add(o.id); Object.values(o).forEach((x) => areaIds(x, out)) } return out }
let serial = 0
const id16 = (): string => `b${String(++serial).padStart(15, '0')}`
/** 作者导入器交出来的样子：同一张图片印几处只出一张；有正文的区块各一个图钉；墙照图的编号编得各不相同。 */
export function authorScenes(op: Row, out: Outside): Row {
  const ids = areaIds(op.data), seen = new Map<string, Row>()
  for (const i of images(op.data)) { const k = `${i.imageType}|${i.href?.path ?? i.href?.url}`; if (!seen.has(k)) seen.set(k, i) }
  const all = [...seen.values()], byId = new Map(all.map((i) => [i.id, i])), want = op.maps ? new Set<string>(op.maps) : null
  const nameOf = (i: Row): string => (i.imageType === 'mapPlayer' ? `${byId.get(i.mapParent?.id)?.title ?? i._in} (Player Version)` : String(i.title ?? `${i._in}–Map`))
  const scenes = all.filter((i) => !want || want.has(authorMapKey(i)!)).map((i) => {
    const key = authorMapKey(i)!, regions = (i.mapRegions ?? byId.get(i.mapParent?.id)?.mapRegions ?? []).filter((r: Row) => ids.has(r.area))
    const scene = { _id: id16(), name: nameOf(i), width: i.width ?? 800, height: i.height ?? 600, padding: 0, grid: { type: 1, size: 50, distance: 5, units: 'ft' }, levels: [{ _id: id16(), name: '一层', sort: 0, background: { src: `https://img.test/${i.href?.path ?? 'x'}` } }], flags: {},
      walls: out.walls ? [{ _id: id16(), c: [0, 0, key.length, [...key].reduce((n, c) => n + c.charCodeAt(0), 0)], door: 1, ds: 0 }] : [], lights: out.walls ? [{ _id: id16(), x: 5, y: 6, config: { dim: 20 } }] : [], tokens: [], tiles: [], drawings: [], regions: [], sounds: [],
      notes: regions.map((r: Row) => ({ _id: id16(), entryId: null, pageId: null, x: r.points?.[0]?.[0] ?? 1, y: r.points?.[0]?.[1] ?? 1, text: r.area, flags: { 'trpg-assistant': { libRef: { prop: op.prop, corpus: op.head.id, source: op.head.source, area: r.area, anchor: '' } } } })) }
    if (out.authored) {
      const root = i.foundrySceneRoot ?? {}, k = i.grid?.scale ?? 1
      Object.assign(scene, { width: (i.width ?? 800) * k, height: (i.height ?? 600) * k, walls: out.walls ? (root.walls ?? []).map((w: Row) => ({ _id: id16(), ...w })) : [], lights: out.walls ? (root.lights ?? []).map((l: Row) => ({ _id: id16(), ...l })) : [], regions: out.walls ? (root.regions ?? []).map((r: Row) => ({ _id: id16(), ...r })) : [] })
      Object.assign(scene.levels[0]!, { textures: { offsetX: -(i.grid?.offsetX || 0), offsetY: -(i.grid?.offsetY || 0) } })
    }
    return { map: { key, id: i.id ?? null, imageType: i.imageType, name: scene.name, href: i.href, parent: i.mapParent ?? null, parentKey: authorMapKey(i.mapParent) }, scene }
  })
  const got = new Set(all.map((i) => authorMapKey(i)))
  return { scenes, files: [], problems: [], names: all.filter((i) => i.imageType === 'map').map((i) => ({ key: authorMapKey(i), name: nameOf(i) })), ...(out.walls ? {} : { noWalls: scenes.map((s) => ({ key: s.map.key, name: s.scene.name })) }), missing: want ? [...want].filter((k) => !got.has(k)) : [] }
}

/** 线程代码在本进程里跑：收发照浏览器的 Worker。 */
async function threadInProcess(): Promise<void> {
  const g = globalThis as any
  if (g.Worker?.bench) return
  const boxes = new Set<any>()
  g.self ??= g
  for (const x of new Set([g, g.self])) Object.defineProperty(x, 'location', { value: { href: 'http://bench.test/dist/map-reader-worker.js' }, configurable: true, writable: true })
  g.window ??= g
  g.self.postMessage = (m: unknown) => { const data = structuredClone(m); queueMicrotask(() => boxes.forEach((w) => w.onmessage?.({ data }))) }
  // GDAL 的 wasm 只在浏览器里起；这批原件里只有「记书的那份」会问到它，它本来就打不开
  vi.doMock('../../src/core/map/sources/readers/gdal', async (real) => ({ ...(await real<object>()), startGdal: async () => ({}), openDataset: async () => null }))
  await import('../../src/core/map/sources/worker')
  g.Worker = class { static bench = true; onmessage: unknown = null; constructor() { boxes.add(this); setTimeout(() => (this as any).onmessage?.({ data: { ready: true } })) } postMessage(m: unknown) { const data = structuredClone(m); queueMicrotask(() => g.self.onmessage({ data })) } terminate() { boxes.delete(this) } }
}

let nth = 0
export async function bench(shelf: Shelf) {
  await threadInProcess()
  const { useAppStore } = await import('../../src/stores/app'), { useCampaignStore } = await import('../../src/stores/campaign'), { useMapStore } = await import('../../src/stores/map')
  const pinia = createPinia(); setActivePinia(pinia)
  const db = new TrpgDatabase(`bench-${++nth}`), outside: Outside = { walls: true, file: () => null, vehicles: [] }
  const bookOf = (set: string, prop: string, corpus: string) => { const b = shelf[`${set}|${prop}|${corpus}`]; if (!b) throw new Error(`书架上没有 ${set} ${prop} ${corpus}`); return b }
  const view = { id: 'V', published: false, legacy: false, installedBooks: async () => null, installedAdventures: async () => null, derivedGet: async (key: string) => { const m = /^parsed:([^:]+):corpus:([^:]+):(.+)$/.exec(key); return m && shelf[`${m[1]}|${m[2]}|${m[3]}`] ? { value: shelf[`${m[1]}|${m[2]}|${m[3]}`] } : undefined }, derivedPut: async () => undefined }
  const frame = { call: async (cmd: string, _ix: unknown, prop: string, _corpus: string, value: Row) => {
    if (cmd === 'loaders') return [{ kind: 'corpus', props: ['adventureData'], index: 'a' }, { kind: 'corpus', props: ['bookData'], index: 'b' }]
    if (cmd === 'corpusMaps') return { prop, head: { id: value.head.id, name: value.head.name, source: value.head.source, parentSource: null }, chapters: (value.data as Row[]).map((c, ix) => ({ name: String(c.name ?? ix), ix, images: images(c).map(({ _in, ...i }) => i) })) }
    throw new Error(`单测的资料库小窗没有 ${cmd}`)
  } }
  const service = { currentView: async () => view, corpus: async (set: string, prop: string, corpus: string) => { const b = bookOf(set, prop, corpus); return { [prop]: [b.head], [`${prop}Data`]: [{ data: b.data }] } }, frameOf: async () => frame, query: async (_s: string, prop: string, o: Row) => (prop === 'vehicleFluff' ? outside.vehicles.filter((x) => x.source === o.source).map((item) => ({ item })) : []) }
  const session = { call: async (cmd: string, op: Row) => {
    if (cmd === 'mapCorpus') { outside.onScenes?.(); return structuredClone(authorScenes(op, outside)) }
    if (cmd === 'mapScene') { const s = structuredClone(op.data); if (op.kind === 'create' && !s.levels?.length) s.levels = [{ _id: 'defaultLevel0000', name: '一层', background: { src: op.background ?? null } }]; return s }
    if (cmd === 'mapFolder' || cmd === 'mapJournal') return structuredClone(op.data)
    throw new Error(`单测的结算小窗没有 ${cmd}`)
  } }
  const svc = { db, now: () => 1, assets: new AssetUrls(db, () => 1), mapContent: new MapContentService({ dbName: db.name, worker: new URL('http://bench.test/dist/map-reader-worker.js'), hasAsset: async (h) => (await db.blobs.where('hash').equals(h).count()) > 0 }), campaign: new Proxy({}, { get: (_t, k) => (k === 'then' ? undefined : async () => null) }), lock: { onChange: () => undefined, start: () => undefined, readOnly: false }, rules: { get: () => null }, mapLibrary: new MapLibrary(db, () => 1),
    backend: { library: { service, files: { get: async (s: { id: string }, path: string, o: Row) => (o.allowNetwork ? outside.file(s.id, path) : null) } }, kernel: { session: async () => ({ session }) } } }
  vi.spyOn(useAppStore(pinia), 'svc').mockReturnValue(svc as never)
  const campaign = useCampaignStore(pinia)
  await campaign.init(svc as never, { ownerKey: 'bench', ownerLabel: '单测' } as never) // 写进磁盘那一步不在这里验
  const load = (map: unknown): void => { campaign.workspace = { ownerKey: 'bench', currentSaveId: 's', ruleId: 'dnd5e2014', data: { kernel: { actors: [] }, map: structuredClone(map) } } as never }
  load({ scenes: [], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  const map = useMapStore(pinia); map.setSight('full')
  // store 都从这份台子拿：别的台子残留的计时器会把「当前 pinia」切走
  const { useToastStore } = await import('../../src/stores/toast')
  return { campaign, toast: useToastStore(pinia), map, db, outside, load, data: (): Row => (campaign.workspace as Row).data, raw: (): Row => JSON.parse(JSON.stringify((campaign.workspace as Row).data.map)), blobs: async (): Promise<string[]> => (await db.blobs.toCollection().primaryKeys()).map(String).sort(),
    /** 用户动手改存档里的一样东西（走 store 的当前数据）。 */
    touch: (change: (m: Row) => void): void => { campaign.updateData((d: any) => { const m = structuredClone(JSON.parse(JSON.stringify(d.map))); change(m); return { ...d, map: m } }) } }
}

const flag = (d: Row): Row => d.flags?.['trpg-assistant'] ?? {}
/** 最终结果，按稳定身份列（图 = 书 + 作者编号；笔记 = 它自己的编号；图钉 = 图 + 区块编号）。正文、墙、灯都原样比，不比名字猜归属。 */
export async function resultOf(b: Awaited<ReturnType<typeof bench>>): Promise<Row> {
  const m = b.raw()
  const folders = new Map<string, Row>(m.folders.map((f: Row) => [f._id, f])), path = (id: string | null): string => { const f = id ? folders.get(id) : undefined; return f ? `${path(f.folder ?? null)}/${f.name}` : '' }
  const libOf = (s: Row): string => { const l = flag(s).libraryMap; return l ? `${l.set}|${l.prop}|${l.corpus}|${l.map}` : `own:${s._id}` }
  const byId = new Map<string, Row>(m.scenes.map((s: Row) => [s._id, s])), scenes: Row = {}
  for (const s of m.scenes) await b.map.ensureSources(s._id)
  for (const s of m.scenes) {
    const mates = m.scenes.filter((x: Row) => flag(x).parent === flag(s).parent && path(x.folder).split('/')[1] === path(s.folder).split('/')[1]).sort((x: Row, y: Row) => x.sort - y.sort)
    scenes[libOf(s)] = { name: s.name, at: path(s.folder), up: flag(s).parent ? libOf(byId.get(flag(s).parent)!) : null, place: mates.map(libOf).indexOf(libOf(s)), walls: s.walls.map((w: Row) => w.c), lights: s.lights.map((l: Row) => [l.x, l.y]), players: (flag(s).libraryMap?.players ?? []).map((p: Row) => p.map), pics: s.levels.map((l: Row) => [l.background?.src, flag(l).playerImage]) }
  }
  const pins: Row = {}
  for (const l of b.map.allLayers) if (l.meta?.pinOrder && l.scene) for (const f of l.features) { const r = ((f.properties.libRef ?? (f.properties.flags as Row)?.['trpg-assistant']?.libRef) as Row | undefined)?.area; if (r) pins[`${libOf(byId.get(l.scene)!)}#${r}`] = f.properties.note ?? null }
  const notes = Object.fromEntries(m.journal.map((n: Row) => [n._id, { name: n.name, at: path(n.folder ?? null), sort: n.sort, pages: n.pages.map((p: Row) => flag(p).entries), secret: flag(n).secret }]))
  const noteFolders = m.folders.filter((f: Row) => f.type === 'JournalEntry').map((f: Row) => `${path(f._id)}|${f.sort}`).sort()
  const mapFolders = m.folders.filter((f: Row) => f.type === 'Scene').map((f: Row) => path(f._id)).sort()
  return { scenes, pins, notes, noteFolders, mapFolders, links: m.noteLinks.map((l: Row) => JSON.stringify(l.holder) + l.note).sort() }
}
