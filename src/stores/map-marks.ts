// 地图库相关的「状态」读数（P8-L1 L-A，设计稿 §8.1.3–§8.1.4）：地图树四态标记、详情状态胶囊、「已在本分支删除」列表、地图库草稿条。
//   只读存的 map 段（refs / patches）和底本版本，不改数据；还原动作调 overlay 的 restoreBase / 这里的 restoreScene。
//   界面只画这里交出的结果，不自己算。
import { computed, type ComputedRef } from 'vue'
import { useMapLibraryStore } from './map-library'
import { featureKey, patchesOf, refsOf, type Composed, type Doc, type MapRef } from '../core/map/overlay'
import { isObject } from '../core/saves/state'

export interface MapMarksDeps {
  composition: ComputedRef<Composed>
  stored: () => Doc
  writeStored: (fn: (stored: Doc) => Doc) => void
  patchCount: (map: string) => number
}

/** 一张图的状态：原样 / 已改 / 本分支新建（地图库空间 = 还没发布过）。newer：库里有比本分支用的更新的版本。 */
export interface SceneMark {
  kind: 'base' | 'changed' | 'new'
  map?: string
  version?: string
  seq?: number
  changes: number
  newer?: { id: string; seq: number } | null
}
/** 一条「已在本分支删除」。 */
export interface RemovedEntry { map: string; key: string | null; label: string; seq?: number; group: 'scene' | 'feature' | 'note' }
/** 详情状态胶囊。 */
export interface EntryState { state: 'base' | 'changed' | 'new'; map?: string; key?: string; seq?: number }

const idOf = (d: unknown): string => (isObject(d) ? String(d._id ?? d.id ?? '') : '')
const featuresOf = (layer: Doc): Doc[] => (isObject(layer.data) && Array.isArray(layer.data.features) ? layer.data.features as Doc[] : [])
const nameOf = (d: Doc | undefined): string => {
  if (!d) return ''
  const p = isObject(d.properties) ? d.properties : {}
  return String(d.name ?? p.name ?? p.Name ?? '')
}

export function useMapMarks(deps: MapMarksDeps) {
  const lib = useMapLibraryStore()
  const refs = (): MapRef[] => refsOf(deps.stored())
  const refOf = (map: string): MapRef | undefined => refs().find((r) => r.map === map)

  function sceneMark(sceneId: string): SceneMark {
    const map = deps.composition.value.baseScenes.get(sceneId)
    const ref = map ? refOf(map) : undefined
    if (!map || !ref) return { kind: 'new', changes: 0 }
    const changes = deps.patchCount(map)
    const latest = lib.latestOf(map)
    const seq = lib.versionOf(ref.version)?.seq
    return { kind: changes ? 'changed' : 'base', map, version: ref.version, ...(seq !== undefined ? { seq } : {}), changes, newer: latest && latest.id !== ref.version ? { id: latest.id, seq: latest.seq } : null }
  }

  /** 本分支删掉的底本条目（整张图移出 + 删除标记），按左栏三处分组。 */
  const removed = computed<RemovedEntry[]>(() => {
    const out: RemovedEntry[] = []
    const patches = patchesOf(deps.stored())
    for (const ref of refs()) {
      const p = patches[ref.map]
      if (!p) continue
      const base = lib.lookup(ref.version)
      const seq = lib.versionOf(ref.version)?.seq
      const extra = seq !== undefined ? { seq } : {}
      if (p.gone) out.push({ map: ref.map, key: null, label: nameOf(base?.scene) || ref.name || ref.map, group: 'scene', ...extra })
      for (const key of p.removed ?? []) {
        const [kind, rest = ''] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)]
        if (kind === 'feature') {
          const [layerId, fid] = [rest.slice(0, rest.indexOf('/')), rest.slice(rest.indexOf('/') + 1)]
          const layer = base?.layers.find((l) => idOf(l) === layerId)
          const f = layer ? featuresOf(layer).find((x, i) => featureKey(x, i) === fid) : undefined
          out.push({ map: ref.map, key, label: nameOf(f) || '（没有名字的要素）', group: 'feature', ...extra })
        } else if (kind === 'layer') {
          out.push({ map: ref.map, key, label: `图层「${nameOf(base?.layers.find((l) => idOf(l) === rest)) || rest}」`, group: 'feature', ...extra })
        } else if (kind === 'note' || kind === 'nfolder') {
          const d = (kind === 'note' ? base?.notes : base?.nfolders)?.find((n) => idOf(n) === rest)
          out.push({ map: ref.map, key, label: `${kind === 'nfolder' ? '文件夹 ' : ''}${nameOf(d) || rest}`, group: 'note', ...extra })
        }
      }
    }
    return out
  })
  const removedIn = (group: RemovedEntry['group']): RemovedEntry[] => removed.value.filter((e) => e.group === group)

  /** 还原整张移出本分支的图（只去掉移出标记，这张图的其余修正原样留着）。 */
  function restoreScene(map: string): void {
    deps.writeStored((s) => {
      const patches = { ...patchesOf(s) }
      const p = patches[map]
      if (!p?.gone) return s
      const { gone: _g, ...rest } = p
      if (Object.keys(rest).length) patches[map] = rest; else delete patches[map]
      const next: Doc = { ...s }
      if (Object.keys(patches).length) next.patches = patches; else delete next.patches
      return next
    })
  }

  /** 选中的东西（要素「图层/要素」、笔记、地图）是底本原样、本分支改过，还是本分支新建。 */
  function entryState(kind: 'feature' | 'note' | 'scene', id: string, sceneId?: string): EntryState {
    const patches = patchesOf(deps.stored())
    if (kind === 'scene') {
      const m = sceneMark(id)
      if (m.kind === 'new') return { state: 'new' }
      // 只改了摆在哪个地图集（folder / sort）不算改动
      return { state: Object.keys(patches[m.map!]?.scene ?? {}).some((k) => k !== 'folder' && k !== 'sort') ? 'changed' : 'base', map: m.map!, key: 'scene', ...(m.seq !== undefined ? { seq: m.seq } : {}) }
    }
    if (kind === 'feature') {
      const map = sceneId ? deps.composition.value.baseScenes.get(sceneId) : undefined
      const ref = map ? refOf(map) : undefined
      const base = ref ? lib.lookup(ref.version) : undefined
      if (!map || !ref || !base) return { state: 'new' }
      const [layerId, fid] = [id.slice(0, id.indexOf('/')), id.slice(id.indexOf('/') + 1)]
      const layer = base.layers.find((l) => idOf(l) === layerId)
      const seq = lib.versionOf(ref.version)?.seq
      const extra = { map, key: `feature:${id}`, ...(seq !== undefined ? { seq } : {}) }
      if (!layer || !featuresOf(layer).some((f, i) => featureKey(f, i) === fid)) return { state: 'new', ...extra }
      return { state: patches[map]?.docs?.[`feature:${id}`] ? 'changed' : 'base', ...extra }
    }
    for (const ref of refs()) {
      const base = lib.lookup(ref.version)
      if (!base?.notes.some((n) => idOf(n) === id)) continue
      const seq = lib.versionOf(ref.version)?.seq
      return { state: patches[ref.map]?.docs?.[`note:${id}`] ? 'changed' : 'base', map: ref.map, key: `note:${id}`, ...(seq !== undefined ? { seq } : {}) }
    }
    return { state: 'new' }
  }

  /** 一个地图集里的图从哪来（管理弹窗灰标，设计稿 §8.2.2）：全引自地图库 / 引自库但含本分支新建 / 全是本分支的；空集 = null。 */
  function originOf(sceneIds: string[]): 'library' | 'mixed' | 'branch' | null {
    if (!sceneIds.length) return null
    const fromBase = sceneIds.filter((id) => deps.composition.value.baseScenes.has(id)).length
    return fromBase === sceneIds.length ? 'library' : fromBase ? 'mixed' : 'branch'
  }

  return { sceneMark, removed, removedIn, restoreScene, entryState, originOf }
}
