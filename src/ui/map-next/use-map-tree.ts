// 左栏【地图】和地图管理里的树共用的接线：有哪些行、哪行能拖能改、菜单、落点、原地打字。两棵树各自只管行上多画什么。
import { computed, nextTick, ref, type Ref } from 'vue'
import { levelsOf } from '../../core/map/data'
import { levelLine } from '../../core/map/row-info'
import { useMapStore } from '../../stores/map'
import { useFolds, type Folds } from '../kit/tree/folds'
import type { Drop, TreeApi, TreeRow, Zone } from '../kit/tree/types'
import type { DragSrc } from '../kit/tree/use-drag'
import { planMove, takes } from './drop-plan'
import type { MapSpace } from './manage-space'
import { atlasNameError } from './new-blank'
import { useSpaceMenus, type MainAct } from './space-menus'
import { useMapMoves, type MapTarget } from './space-moves'
import { LOOSE_ID, abovesOf, foldKeys, mapModel, mapRows, nodeOf, type MapNode, type MapRow } from './tree-model'

export type Row = MapRow & TreeRow
export interface MapTreeCfg {
  space: () => MapSpace
  inside: () => 'floors' | 'files' | 'none'
  query: Ref<string>
  folds: Ref<Folds>
  first: (key: string) => boolean
  /** 现在开着的地图、楼层是哪几行。 */
  current: () => readonly string[]
  /** 能不能整理（勾选的那几棵不能）。 */
  edits: () => boolean
  icon: (n: MapNode) => string | undefined
  hint: (n: MapNode) => string
  close: () => void
  /** 窄的时候行上放不下的主按钮。 */
  mainOf?: (t: MapTarget) => MainAct | null
}
export function useMapTree(o: MapTreeCfg) {
  const map = useMapStore(), tree = ref<TreeApi | null>(null), shelf = (): boolean => o.space().kind === 'shelf'
  const roots = computed(() => mapModel({ ...o.space(), inside: o.inside() }))
  const folds = useFolds(o.folds, { query: o.query, first: o.first, all: () => foldKeys(roots.value), stay: () => o.current().flatMap((k) => { const n = nodeOf(roots.value, k); return n ? abovesOf(n).map((x) => x.key) : [] }) })
  /** 露出这一行：上级都展开。 */
  function show(key: string, flash = true): void { void nextTick(() => { const n = nodeOf(roots.value, key); if (!n) return; folds.openAll(abovesOf(n).map((x) => x.key)); tree.value?.reveal(key, flash) }) }
  const moves = useMapMoves(shelf, show), menus = useSpaceMenus(shelf, moves, o.close)

  const target = (n: MapNode): MapTarget | null => (n.kind === 'chapter' ? { kind: 'folder', id: n.id } : n.kind === 'atlas' ? (n.id === LOOSE_ID ? null : { kind: 'atlas', id: n.id }) : n.kind === 'scene' ? { kind: 'scene', id: n.id } : n.kind === 'level' ? { kind: 'level', id: n.id, scene: n.scene! } : null)
  /** 地图库里的楼层只看不改：内容要放进战役再改。 */
  const editable = (n: MapNode): MapTarget | null => (o.edits() && !(n.kind === 'level' && shelf()) ? target(n) : null)
  const rows = computed((): Row[] => {
    const now = new Set(o.current())
    return mapRows(roots.value, { open: (n, fallback) => folds.isOpen(n.key, fallback), query: o.query.value }).map((r) => {
      const t = editable(r.node), icon = o.icon(r.node), hint = o.hint(r.node), write = !!t && !map.readOnly
      return { ...r, ...(icon ? { icon } : {}), ...(hint ? { hint } : {}), ...(now.has(r.key) ? { current: true } : {}), ...(write ? { drag: true, rename: true } : {}), ...(t ? { menu: () => menus.menuOf(t, o.mainOf?.(t) ?? null) } : {}) }
    })
  })
  const menu = (key: string, r: Row | null): void => { const t = r ? target(r.node) : null; if (t) menus.run(key, t) }

  const drop = computed(() => (o.edits() && !map.readOnly ? (src: DragSrc, over: TreeRow, zone: Zone): Drop => {
    const p = planMove({ order: o.space().order, searching: folds.searching.value, roots: roots.value }, (src.row as Row).node, (over as Row).node, zone)
    return p.ok ? { ok: true, hint: p.hint, ...(p.into ? { into: true } : {}), run: () => moves.go(p.move, `已${p.hint}`) } : { ok: false, why: p.why, ...(p.soft ? { soft: true } : {}) }
  } : undefined))
  const takesIn = (src: DragSrc, over: TreeRow): boolean => takes((src.row as Row).node, (over as Row).node)

  const making = ref(false)
  /** 新的地图集排在最后一个集后面，「未归类」前面。 */
  const draft = computed(() => { if (!making.value) return null; const i = rows.value.findIndex((r) => r.key === `a:${LOOSE_ID}`), last = i < 0 ? rows.value.at(-1) : rows.value[i - 1]; return { after: last?.key ?? '', depth: 0, icon: 'folder-simple', hint: '新地图集的名字…' } })
  const create = (name: string | null): void => { making.value = false; if (name) moves.newAtlas(name).catch((e: unknown) => moves.fail('没能新建地图集', e)) }
  const rename = (r: Row, name: string): void => { const t = target(r.node); if (t) moves.rename(t, name).catch((e: unknown) => moves.fail('没能改名', e)) }
  /** 地图集不能重名；地图、楼层可以。 */
  const named = (r: Row | null, name: string): string | null => (r && r.kind !== 'atlas' ? null : atlasNameError(name, moves.ops().atlases.value, r?.node.id) || null)
  const toggle = (r: Row): void => folds.setOpen(r.key, !r.open)
  return { tree, roots, rows, folds, show, menu, menus, target, drop, takes: takesIn, making, draft, create, rename, named, toggle, newAtlas: (): void => { o.query.value = ''; void nextTick(() => { making.value = true }) } }
}

/** 楼层的灰字：版本名和范围，和地图设置里写的一样。 */
export function useFloorHint(space: () => MapSpace): (n: MapNode) => string {
  return (n) => { const s = space().all.find((x) => x._id === n.scene), l = s ? levelsOf(s).find((x) => x._id === n.id) : undefined; if (!l) return ''; const ln = levelLine(l, 0); return [ln.title.slice(l.name.length).trim(), ln.detail].filter(Boolean).join(' · ') }
}
