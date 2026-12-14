// 导入工作台右栏（设计 P01 态 C）：把放置计划预览（planView）转成同构树节点。只读转换，不认格式、不写数据。
//   节点编号：A|<集> M|<图> L|<图>|<层> N|<待建 FVTT 图>|<场景层级> F|<来源>|<所在节点>；<…> 是 plan.ts 的 refStr 写法（key:… / id:…）。
import type { ImportAnalysis } from '../../../core/map/content/import'
import type { ImportPlan, PlanMapView, PlanView, Ref } from '../../../core/map/content/plan'
import { nativeLevels } from '../../../core/map/content/plan-edit'
import { readerSpec } from '../../../core/map/sources/registry'
import type { TreeNode as Generic } from '../../../core/map/tree'
import type { TreeNode } from '../tree/types'

export const refStr = (r: Ref): string => ('key' in r ? `key:${r.key}` : `id:${r.id}`)
export const parseRef = (s: string): Ref => (s.startsWith('key:') ? { key: s.slice(4) } : { id: s.slice(3) })

/** 文件格式的人话名（GDAL 认的按扩展名写，例 GPKG；没有读取器 = 暂不支持）。 */
export function formatOf(reader: string, name: string): string {
  if (reader === 'none') return '暂不支持读取'
  if (reader === 'gdal') return (name.match(/\.([^.]+)$/)?.[1] ?? 'GIS').toUpperCase()
  try { return readerSpec(reader).label } catch { return reader }
}

export function importTree(a: ImportAnalysis, plan: ImportPlan, pv: PlanView, opts: { focusAtlas: string | null }): TreeNode[] {
  const doc = new Map(a.docs.map((d) => [d.id, d]))
  const fileNode = (source: string, where: string, extra: Partial<TreeNode> = {}): TreeNode => {
    const d = doc.get(source)
    return { id: `F|${source}|${where}`, kind: 'file', name: d?.name ?? source, meta: d ? formatOf(d.reader, d.name) : '', drag: true, children: [], menu: [{ key: 'unassign', label: '移回未分配' }], ...extra }
  }
  const mapNode = (n: Generic<PlanMapView>): TreeNode => {
    const m = n.item
    const id = `M|${m.id}`
    const levels: TreeNode[] = m.levels.map((l, i) => {
      const lid = `L|${m.id}|${refStr(l.ref)}`
      const kids = [
        ...(l.base ? [fileNode(l.base, lid, { meta: `底图 · ${formatOf(doc.get(l.base)?.reader ?? '', doc.get(l.base)?.name ?? '')}` })] : []),
        ...(l.uvtt ? [fileNode(l.uvtt, lid, { meta: 'UVTT 场景（底图、墙、门、灯）' })] : []),
        ...l.data.map((s) => fileNode(s, lid)),
      ]
      const menu = l.pending && !l.native ? [{ key: 'rename', label: '改名…' }, { key: 'up', label: '往下挪一层', disabled: i === 0 }, { key: 'down', label: '往上挪一层', disabled: i === m.levels.length - 1 }, { key: 'remove', label: '删掉这一层（里面的文件回到未分配）', danger: true, sep: true }] : undefined
      return { id: lid, kind: 'level', name: l.name || '（没起名的层）', meta: !l.base && !l.uvtt && !l.native && !m.pending ? '' : !l.base && !l.uvtt && !l.native ? '无底图' : '', badges: l.pending && !l.native ? [{ text: '新建', tone: 'new' }] : [], children: kids, menu }
    })
    // 待建的 FVTT 场景：场景自带层级还没有计划层级的也画出来（数据拖上去时才建临时层级）
    const pm = plan.maps.find((x) => 'key' in m.ref && x.key === m.ref.key)
    if (pm?.fvtt) for (const nl of nativeLevels(a, pm)) if (!plan.levels.some((l) => 'key' in l.map && l.map.key === pm.key && l.native === nl.native)) levels.push({ id: `N|${m.id}|${nl.native}`, kind: 'level', name: nl.name || '（场景层级）', badges: [{ text: '场景自带', tone: 'muted' }], children: [] })
    const whole: TreeNode[] = m.data.length ? [{ id: `W|${m.id}`, kind: 'group', name: '整张图都有', meta: `${m.data.length} 份`, children: m.data.map((s) => fileNode(s, `W|${m.id}`)) }] : []
    const fv = pm?.fvtt ? doc.get(pm.fvtt.source) : null
    const menu = m.pending ? [{ key: 'rename', label: '改名…' }, { key: 'child', label: '在下面新建子地图' }, ...(pm?.fvtt ? [] : [{ key: 'level', label: '加一层（之后拖数据进去）' }]), { key: 'top', label: '移到地图集顶层', disabled: !m.parent }, { key: 'remove', label: '删掉这张图（里面的文件回到未分配）', danger: true, sep: true }] : [{ key: 'child', label: '在下面新建子地图' }]
    return {
      id, kind: 'map', name: m.name || '（没起名的图）', meta: fv ? `来自 ${fv.name}` : m.pending ? '' : `已有 · ${m.levels.length} 层`,
      badges: m.pending ? [{ text: m.fvtt ? '新建 · FVTT 场景' : '新建', tone: 'new' }] : [], drag: m.pending, menu,
      children: [...whole, ...levels, ...n.children.map(mapNode)], testid: m.pending ? 'map-plan-map' : undefined,
    }
  }
  const shown = pv.atlases.filter((at) => at.pending || at.tree.length || refStr(at.ref) === opts.focusAtlas)
  return shown.map((at): TreeNode => ({
    id: `A|${refStr(at.ref)}`, kind: 'atlas', name: at.name, meta: at.pending ? '' : '已有地图集', badges: at.pending ? [{ text: '新建', tone: 'new' }] : [],
    menu: [{ key: 'map', label: '在这个集里新建地图' }, ...(at.pending ? [{ key: 'rename', label: '改名…' }, { key: 'remove', label: '删掉这个集（里面的文件回到未分配）', danger: true, sep: true }] : [])],
    children: at.tree.map(mapNode),
  }))
}

/** 一个来源现在在哪里（左栏「已分配：…」）。 */
export function whereOf(pv: PlanView, source: string): string[] {
  const f = pv.files.find((x) => x.source === source)
  if (!f) return []
  const maps = new Map<string, { name: string; levels: Map<string, string> }>()
  const walk = (list: Generic<PlanMapView>[]) => { for (const n of list) { maps.set(n.item.id, { name: n.item.name, levels: new Map(n.item.levels.map((l) => [refStr(l.ref), l.name])) }); walk(n.children) } }
  for (const at of pv.atlases) walk(at.tree)
  return f.placed.map((p) => {
    if (p.as === 'notes') return '本战役笔记库'
    const m = maps.get(refStr(p.map))
    if (p.as === 'map') return m?.name ?? '新地图'
    const lv = p.level ? m?.levels.get(refStr(p.level)) : null
    return p.as === 'data' && !p.level ? `${m?.name ?? '?'} › 整张图` : `${m?.name ?? '?'} › ${lv ?? '?'}`
  })
}
