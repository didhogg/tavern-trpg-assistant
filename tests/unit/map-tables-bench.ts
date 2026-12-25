// 测试共用：真的存原件、认格式、读、对关系、排计划、写来源记录，再按正式代码打开。要浏览器的（SVG 形状、瓦片比对）和 GDAL 不在这里。
import 'fake-indexeddb/auto'
import { TrpgDatabase } from '../../src/core/db'
import { MapContentService } from '../../src/core/map/content/service'
import { analyzeImport, type ImportAnalysis } from '../../src/core/map/content/import'
import { buildPlan } from '../../src/core/map/content/build-tree'
import { planView, validatePlan, type AutoTarget, type ImportPlan, type Ref } from '../../src/core/map/content/plan'
import { sourceUses, withResources } from '../../src/core/map/content/plan-uses'
import { baseItemOf, baseSource, basesIn } from '../../src/core/map/content/bases'
import { claim } from '../../src/core/map/sources/worker-claim'
import { buildSource, type BuildCtx } from '../../src/core/map/sources/worker-build'
import { ingestFiles } from '../../src/core/map/sources/worker-files'
import { cacheDbName, MapCacheDatabase } from '../../src/core/map/sources/cache-db'
import { readMap } from '../../src/core/map/data'
import { TableQuery, type QueryEnv } from '../../src/core/map/content/table-query'
import { putSources, readSources, withLinks, type SourceDoc } from '../../src/core/map/sources/records'
import { chosenLinks } from '../../src/core/map/content/table-links'

let n = 0
export function bench(name = `tables-${++n}`) {
  const db = new TrpgDatabase(name), cache = new MapCacheDatabase(cacheDbName(name))
  const svc = new MapContentService({ dbName: name, worker: new URL('http://x/'), hasAsset: async (h) => !!(await db.blobs.get(h)) })
  ;(svc as unknown as { reader: () => unknown }).reader = () => ({
    ingest: (files: never) => ingestFiles(db, files, 1), claim: (files: never) => claim(db, files, new URL('file:///x/')),
    build: (files: never, sources: SourceDoc[], source: string, _p: unknown, hints: never) => { const ctx = { db, cache, files, sources, hints, gdalDir: new URL('file:///x/'), pdfWorker: new URL('file:///x/'), timing: {}, cancelled: () => false, progress: () => {}, buildDep: (d: never) => buildSource(ctx, d) } as unknown as BuildCtx; return { job: 1, done: buildSource(ctx, sources.find((s) => s.id === source)!).then((key) => ({ key, ms: 0 })) } },
    cancel() {},
  })
  type Files = Record<string, string | Uint8Array>
  const analyze = (files: Files): Promise<ImportAnalysis> => analyzeImport(svc, Object.entries(files).map(([path, v]) => ({ path, file: (typeof v === 'string' ? new TextEncoder().encode(v) : v.slice()).buffer as ArrayBuffer })))
  /** 和 stores/map-import.ts placePlan 写来源记录的那一段同一条路（建图那几步换成直接给编号）。 */
  async function place(raw: unknown, a: ImportAnalysis, plan: ImportPlan): Promise<{ map: Record<string, unknown>; sources: string[] }> {
    const problems = validatePlan(a, plan, readMap(raw).view)
    if (problems.length) throw new Error(problems.join('；'))
    const id = (r: Ref): string => ('id' in r ? r.id : `${a.batch}-${r.key}`)
    for (const to of new Set((plan.attach ?? []).map((x) => x.to))) { const x = withResources(a, plan, a.docs.find((d) => d.id === to)!); const st = await svc.state(x, [x, ...a.docs.filter((o) => o.id !== x.id)], { build: true }); if (!st.read.ok) throw new Error(st.read.reason) }
    const uses = sourceUses(a, plan, { map: id, level: id, fvttMap: (k) => id({ key: k }), baseItem: (k) => baseItemOf(k, a.loaded[baseSource(k)]?.items)?.key ?? 'tiles', basesOf: (s) => basesIn(a.loaded[s]?.items ?? []).map((i) => i.key) })
    const placed = a.docs.filter((x) => uses.has(x.id)).map((x) => ({ ...withResources(a, plan, x), uses: uses.get(x.id)! }))
    const m = raw as { scenes?: unknown[] } | undefined
    const scenes = [...(m?.scenes ?? []), ...plan.maps.map((x) => ({ _id: id({ key: x.key }), name: x.name, levels: plan.levels.filter((l) => id(l.map) === id({ key: x.key })).map((l) => ({ _id: id({ key: l.key }), name: l.name })) }))]
    return { map: putSources({ ...(raw as object), scenes }, withLinks(placed, chosenLinks(a.relations?.links ?? [], plan.links))), sources: placed.map((x) => x.id) }
  }
  const NEW: AutoTarget = { mode: 'new', atlas: { name: '集' }, parent: null, name: '' }
  async function bring(raw: unknown, files: Files, target: AutoTarget = NEW) {
    const a = await analyze(files), plan = buildPlan(a.relations!, target, readMap(raw).view), got = await place(raw, a, plan)
    return { a, plan, view: planView(a, plan, readMap(raw).view), ...got }
  }
  const query = (raw: () => unknown, extra: Partial<QueryEnv> = {}) => new TableQuery({ sources: () => readSources(raw()).sources, open: (s) => svc.open(s, readSources(raw()).sources), page: (l, item, o, k) => svc.page(l, item, o, k), ...extra })
  return { db, svc, analyze, bring, query, NEW }
}
