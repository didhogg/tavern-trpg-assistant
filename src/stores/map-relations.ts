// 地图 store 的【关联】段（单元 3 §2.1）：谁和谁有关，两头算同一条；说明、秘密跟着走。规则全在 core/map/rel-edit.ts，这里只接 store 的数据和写入口。只在 useMapStore 的 setup 里调用一次。
import type { ComputedRef } from 'vue'
import { emptyMapBlock, MAP_FLAG, type SceneData } from '../core/map/data'
import { findFeature, type MapLayer } from '../core/map/layers'
import type { HolderRef } from '../core/map/refs'
import { addRelsTo, dropRelTo, relsIn, setRelTo, swapRelTo, undoRel, type Rel, type RelEnv, type RelPatch, type RelTo } from '../core/map/rel-edit'
import { REL_FIELDS, readKeys, type Holder } from '../core/map/relations'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export interface MapRelationsDeps {
  /** 原样地图块（map.relLinks 在里面）。 */
  raw: ComputedRef<unknown>
  readOnly: ComputedRef<boolean>
  allLayers: ComputedRef<MapLayer[]>
  scenes: ComputedRef<SceneData[]>
  write: (fn: (map: unknown) => Row) => void
  env: RelEnv
  /** 现在写到哪（战役、分支、空间）：撤销前核对没换。 */
  context?: () => string
}

export function useMapRelations(d: MapRelationsDeps) {
  const guard = () => { if (d.readOnly.value) throw new Error('只读，不能改') }
  /** 以前绑在地点、地图上的库内容（作者原样标签 / 人物链接）：只读，去掉走 dropRel。 */
  function libRefsOf(h: Holder): string[] {
    if (h.kind === 'feature') return readKeys(findFeature(d.allLayers.value, h.key)?.feature.properties[REL_FIELDS.lib])
    const f = (d.scenes.value.find((s) => s._id === h.id) as Row | undefined)?.flags, mine = isObject(f) ? f[MAP_FLAG] : null
    return readKeys(isObject(mine) ? mine[REL_FIELDS.lib] : undefined)
  }

  // ───── 关联：两头算同一条，从哪头加、改、去掉都一样（单元 3 §2.1） ─────
  const block = (): Row => (isObject(d.raw.value) ? d.raw.value : {})
  const relsOf = (h: HolderRef): Rel[] => relsIn(block(), d.env, h)
  /** 一次写入，交回撤销：只还这一次动过的那几行，期间别处的改动不受影响；换了战役、分支就不写。没有变化 = 不写。 */
  function change(make: (map: Row) => RelPatch): () => void {
    guard()
    const where = d.context?.(), p = make(block())
    if (!p.rel && !p.cells.length) return () => {}
    d.write((map) => ({ ...(isObject(map) ? {} : emptyMapBlock()), ...p.map }) as Row)
    return () => {
      guard()
      if (d.context && d.context() !== where) throw new Error('这期间切换了战役或存档分支，这次没有写入')
      d.write((map) => undoRel((isObject(map) ? map : {}) as Row, p))
    }
  }
  const addRels = (h: HolderRef, targets: readonly RelTo[]): (() => void) => change((m) => addRelsTo(m, d.env, h, targets))
  const setRel = (h: HolderRef, to: RelTo, said: { say?: string; secret?: boolean }): (() => void) => change((m) => setRelTo(m, d.env, h, to, said))
  const dropRel = (h: HolderRef, to: RelTo, tags: readonly string[] = []): (() => void) => change((m) => dropRelTo(m, d.env, h, to, tags))
  const swapRel = (h: HolderRef, from: RelTo, to: RelTo): (() => void) => change((m) => swapRelTo(m, d.env, h, from, to))
  return { relsOf, addRels, setRel, dropRel, swapRel, libRefsOf }
}
