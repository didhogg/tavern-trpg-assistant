// 「存到地图库书架」向导的数据（P8-L1，设计稿 §8.3；驾驶员 12-14 版本口径）：
//   存储方式 version = 存为书架新版本（覆盖层）；overwrite = 覆盖书架上的某一版（原始版本或任一版本，id 不变）；copy = 另存为新地图（库里一张新图的原始版本）。
//   拿来查重的「比对版本」：新版本 = 本战役正在用的那版；覆盖 = 被覆盖的那版；另存 = 没有（全是新增）。
//   永远用当前数据的最新样子（没点「保存」也一样）。每张图的合并规则在 core/map/library/merge.ts，写库在 map-overlay 的 pushBack。
import { computed, type ComputedRef } from 'vue'
import { useMapLibraryStore } from './map-library'
import type { FolderData, SceneData } from '../core/map/data'
import type { PushInclude } from '../core/map/library/docs'
import type { PushChoice, PushPlan } from '../core/map/library/merge'
import type { MapVersionRecord } from '../core/map/library/records'
import type { SceneMark } from './map-marks'

export type PushMode = 'version' | 'overwrite' | 'copy'
export interface MapPushDeps {
  loadCatalog: () => Promise<void>
  scenes: ComputedRef<SceneData[]>
  atlasList: ComputedRef<FolderData[]>
  atlasOf: (s: SceneData) => string | null
  sceneMark: (id: string) => SceneMark
  shelfAtlases: ComputedRef<FolderData[]>
  shelfCreateAtlas: (name: string) => Promise<string>
  planPush: (sceneId: string, target: { map: string; version: string } | null, include?: PushInclude) => Promise<PushPlan>
  pushBack: (
    sceneId: string,
    target: { map: string; version: string } | null,
    opts?: { mode?: 'new' | 'overwrite'; choices?: Record<string, PushChoice>; removedSync?: string[]; note?: string; switchRef?: boolean; include?: PushInclude; atlas?: string; name?: string }
  ) => Promise<MapVersionRecord>
}

/** 一张图怎么存：方式 + 比对 / 被覆盖的版本 + 查重结果。 */
export interface PushJob {
  scene: SceneData
  mode: PushMode
  /** version：本战役正在用的版本（比对用）；overwrite：被覆盖的版本；copy：null。 */
  target: { map: string; version: string } | null
  plan: PushPlan
}
/** 另存 / 仅本战役图 / 整集存入时放到书架哪里：same = 在书架新建和本战役同名的地图集；shelf = 并入书架上已有的这个集。 */
export type PushPlace = { kind: 'same' } | { kind: 'shelf'; atlas: string }

export function useMapPush(deps: MapPushDeps) {
  const lib = useMapLibraryStore()
  /** 本战役这个地图集在书架上有没有同名的（有 = 默认并入它，免得书架上出现两个同名地图集）。 */
  function shelfTwin(atlasId: string | null): FolderData | null {
    const mine = atlasId ? deps.atlasList.value.find((a) => a._id === atlasId) : null
    return mine ? deps.shelfAtlases.value.find((a) => a._id === mine._id || a.name === mine.name) ?? null : null
  }
  const scenesIn = (atlasId: string): SceneData[] => deps.scenes.value.filter((s) => deps.atlasOf(s) === atlasId)
  /** 第①步之后：逐图定方式和比对版本，再查重。整集存入 = 引自书架的图按选的方式（新版本 / 覆盖正在用的那版），仅本战役的图另存进书架。 */
  async function planJobs(input: { scene?: string; atlas?: string; mode: PushMode; version?: string }, include: PushInclude): Promise<PushJob[]> {
    const list = input.atlas ? scenesIn(input.atlas) : deps.scenes.value.filter((s) => s._id === input.scene)
    const out: PushJob[] = []
    for (const scene of list) {
      const m = deps.sceneMark(scene._id)
      const mode: PushMode = !m.map ? 'copy' : input.atlas ? (input.mode === 'copy' ? 'version' : input.mode) : input.mode
      const target = mode === 'copy' || !m.map ? null : { map: m.map, version: mode === 'overwrite' ? (input.atlas ? m.version! : input.version ?? m.version!) : m.version! }
      out.push({ scene, mode, target, plan: await deps.planPush(scene._id, target, include) })
    }
    return out
  }
  /** 第③步：逐图写进书架。另存的新图放进 place（same = 先在书架新建同名地图集）。 */
  async function runJobs(jobs: PushJob[], opts: { include: PushInclude; choices: Record<string, PushChoice>; removedSync: string[]; note: string; switchRef: boolean; place: PushPlace; sourceAtlas: string | null; name?: string }): Promise<MapVersionRecord[]> {
    let atlas: string | undefined
    if (jobs.some((j) => j.mode === 'copy')) {
      if (opts.place.kind === 'shelf') atlas = opts.place.atlas
      else {
        const name = deps.atlasList.value.find((a) => a._id === opts.sourceAtlas)?.name ?? '默认地图集'
        atlas = shelfTwin(opts.sourceAtlas)?._id ?? (await deps.shelfCreateAtlas(name))
      }
    }
    const out: MapVersionRecord[] = []
    for (const j of jobs) {
      const own = (key: string) => key.startsWith(`${j.scene._id}|`)
      const strip = (key: string) => key.slice(j.scene._id.length + 1)
      const choices = Object.fromEntries(Object.entries(opts.choices).filter(([k]) => own(k)).map(([k, v]) => [strip(k), v]))
      out.push(await deps.pushBack(j.scene._id, j.target, {
        mode: j.mode === 'overwrite' ? 'overwrite' : 'new',
        choices,
        removedSync: opts.removedSync.filter(own).map(strip),
        note: opts.note,
        switchRef: opts.switchRef,
        include: opts.include,
        ...(j.mode === 'copy' && atlas ? { atlas } : {}),
        ...(j.mode === 'copy' && opts.name && jobs.length === 1 ? { name: opts.name } : {}),
      }))
    }
    await lib.flush()
    await lib.refreshBases()
    return out
  }
  /** 存成新版本后是 v 几（这张图现有版本数 + 1）。 */
  const nextSeq = (map: string): number => (lib.baseOf(map)?.versions.length ?? 0) + 1
  /** 这一版被几处存档引用（覆盖前提示用；本战役当前数据也算一处）。 */
  const holdersCount = async (map: string, version: string): Promise<number> => (await lib.holdersOf(map)).filter((h) => h.versions.includes(version)).length
  return { shelfTwin, planJobs, runJobs, nextSeq, holdersCount, loadPushTree: deps.loadCatalog, pushPlaces: computed(() => deps.shelfAtlases.value) }
}
