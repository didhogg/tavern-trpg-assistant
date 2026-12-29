// 地点、区域、线、手画、绘图 → 右栏的一份说明。手画和导入一视同仁：能不能改只看这一层有没有名称、类型那一列。
import type { HolderRef } from '../../../core/map/refs'
import { computed, ref, watch, type ComputedRef } from 'vue'
import { drawingFacts } from '../../../core/map/content/doc-geometry'
import { folderOf } from '../../../core/map/folders'
import { isFeatureHidden } from '../../../core/map/layer-draw'
import { categoryName, featureCategory, featureName, featureTo, featureType, nameText, typeList, type MapFeature, type MapLayer } from '../../../core/map/layers'
import { attrBack, attrEdit, attrPatch, attrRows, attrStart, extraGroups } from '../../../core/map/object-rows'
import { linkListsIn } from '../../../core/map/rich-text'
import { showNode } from '../../../core/map/visibility'
import { featureLibRef } from '../../../library/map-view'
import { openEntry, openReader } from '../../libview/open'
import { RO_DELETE, RO_EDIT } from '../texts'
import { DRAW_TYPES, kindOfGeometry } from '../tool-draw'
import { useMapNav } from '../nav'
import { wantLayer } from '../want-layer'
import { openPlace, type From } from '../notes/open-target'
import { openDataTable } from '../open-b2'
import { rowOfExtra, tableUse } from '../../../core/map/content/tables'
import { parseSourceLayerId, sourceLayerId } from '../../../core/map/content/views'
import { useKeyOf } from '../../../core/map/sources/records'
import type { RecordExtra } from '../../../core/map/sources/types'
import { openTableAt } from '../table/open-row'
import { useIconActions } from '../icon-actions'
import { usePosition } from './position'
import { useShared, why } from './shared'
import type { DetailGroup, DetailRow, ObjectModel } from './object-model'
import { DRAWN_COST, DRAWN_KEY } from '../../../core/map/move-cost'

export function useFeatureModel(key: string): ComputedRef<ObjectModel | null> {
  /** 来源带来的图钉、绘图：笔记和关联挂在场景里那一件上，改动仍写来源那一格。 */
  const holder = (): HolderRef => map.objectRef({ kind: 'feature' as const, layer: key.slice(0, key.indexOf('/')), feature: key.slice(key.indexOf('/') + 1) }) as HolderRef
  const from = (): From => ({ holder: holder(), name: hit.value ? featureName(hit.value.layer, hit.value.feature) || '未命名' : '' })
  const { map, tools, toast, said, change, tell, where } = useShared(from), nav = useMapNav(), hit = computed(() => map.featureAt(key))

  // 出处：从资料库带来的，指回书里那一节
  const libRef = computed(() => featureLibRef(hit.value?.feature.properties, (map.current?.flags?.['trpg-assistant'] as { libraryMap?: { set?: string } } | undefined)?.libraryMap?.set))
  const source = ref<ObjectModel['source']>()
  watch(() => JSON.stringify(libRef.value ?? null), async (now) => {
    const r = libRef.value
    if (!r) { source.value = undefined; return }
    const bare = r.source || r.corpus
    source.value = { name: bare }
    let next: ObjectModel['source']
    try {
      const dir = await map.libraryCorpusMaps(r.set, r.prop, r.corpus)
      if (dir.state === 'ok' || dir.state === 'no-maps') {
        const name = dir.head.name, got = await map.libraryAreas(r.set, r.prop, r.corpus, [r.area]), at = got.state === 'ok' ? got.found[r.area] : undefined
        next = { name, open: () => { openReader({ set: r.set, prop: r.prop, id: r.corpus, name, part: { chapter: at?.chapter ?? 0, section: at?.name ?? null } }); if (!at?.name) toast.push('info', '这本书里找不到那一节，已打开整本', { ms: 3000 }) } }
      } else next = { name: bare, why: dir.state === 'failed' ? `没读出来：${dir.message}` : '没装这本书', fix: () => openEntry({ set: r.set, prop: r.prop, hash: r.corpus }, bare) }
    } catch (e) { next = { name: bare, why: `没读出来：${why(e)}` } }
    if (JSON.stringify(libRef.value ?? null) === now) source.value = next
  }, { immediate: true })

  /** 这一层登记了秘密记号才有这一项（绘图、区域）。 */
  const secretField = computed(() => hit.value?.layer.secretField ?? (hit.value && holder().kind === 'embedded' ? 'hidden' : null)), secret = computed(() => !!secretField.value && hit.value?.feature.properties[secretField.value] === true)
  function act(k: string): void {
    if (k === 'delete') tools.deleteFeature(key)
    else if (k === 'restore-notes') { const h = hit.value; if (h) { try { const undo = map.restoreOrigins({ kind: 'feature', layer: h.layer.id, feature: String(h.feature.id) }); toast.push('info', '原件的说明回来了', { undo: () => { try { undo() } catch (e) { toast.push('error', why(e)) } } }) } catch (e) { toast.push('error', `没恢复成：${why(e)}`) } } }
    else if (k === 'table') { const l = hit.value?.layer; if (l) openDataTable(l.id, l.name, !!l.pending, l.origin?.type === 'source' ? l.origin.source ?? null : null) }
    else if (k === 'copy') tools.duplicateFeatures([key])
    else if (k === 'copy-to') { try { map.openCopy([{ kind: 'feature', id: key }]) } catch (e) { toast.push('error', why(e)) } }
    else if (k === 'secret' && secretField.value) {
      try { const mark = map.undoMark(), on = !secret.value; map.editFeatureProps(key, { [secretField.value]: on }); map.undoToast(on ? '已设为秘密' : '已取消秘密', mark) } catch (e) { toast.push('error', `没改成：${why(e)}`) }
    }
  }
  // ───── 【详情】 ─────
  const at = usePosition(key), icons = useIconActions(), member = ref(0)
  const members = computed(() => map.featureItems.markers.filter((m) => m.key === key))
  /** 同一段正文还有别的东西（图钉和区域各是一个，指着同一段）：列出来，点了过去。 */
  function sameText(layer: MapLayer): Array<{ text: string; go: () => void }> {
    const r = libRef.value
    return !r ? [] : map.allLayers.filter((l) => l.scene === layer.scene).flatMap((l) => l.features.flatMap((f) => {
      const k = `${l.id}/${f.id}`, o = k === key ? null : featureLibRef(f.properties, r.set)
      return o && o.corpus === r.corpus && o.prop === r.prop && o.area === r.area ? [{ text: featureName(l, f) || '未命名', go: () => openPlace({ kind: 'feature', layer: l.id, feature: String(f.id) }, from()) }] : []
    }))
  }
  function onMap(layer: MapLayer, f: MapFeature): DetailRow[] {
    const out: DetailRow[] = [], point = kindOfGeometry(f.geometry) === 'point', ro = map.readOnly ? RO_EDIT : ''
    if (f.geometry) out.push({ key: 'at', label: point ? '位置' : '中心', value: at.text.value, unit: at.unit.value, ...(ro || at.locked.value ? { locked: ro || at.locked.value } : { start: at.text.value, save: at.save }) })
    if (members.value.length > 1) out.push({ key: 'members', label: '', value: '', step: { text: `第 ${member.value + 1} 处，共 ${members.value.length}`, move: (d) => { const n = members.value.length; member.value = (member.value + d + n) % n; const m = members.value[member.value]!; map.focusOn({ x: m.x, y: m.y }) } } })
    if (point) { const e = icons.effectiveAt(key), dot = !e; out.push({ key: 'icon', label: '图标', value: dot ? '只画圆点' : e.level === 'point' ? e.icon.origin?.label || '自己设的' : e.level === 'category' ? `跟随「${e.category ?? ''}」` : e.level === 'origin' ? '地图自带' : '图层默认', into: 'icon' }) }
    for (const r of drawingFacts(f.properties) ?? []) out.push({ key: `d:${r.key}`, label: r.label, value: r.text })
    // 面可以勾成困难地形（战术移动算步数时加倍）
    if (kindOfGeometry(f.geometry) === 'area') {
      const on = f.properties[DRAWN_KEY] === true
      out.push({ key: 'difficult', label: '困难地形', value: on ? '是' : '否', note: `移动消耗 ×${DRAWN_COST}`, ...(ro ? { locked: ro } : {}), toggle: { on, set: (v) => { try { const mark = map.undoMark(); map.editFeatureProps(key, { [DRAWN_KEY]: v }); map.undoToast(v ? '已设为困难地形' : '已取消困难地形', mark) } catch (e) { toast.push('error', `没改成：${why(e)}`) } } } })
    }
    const hidden = isFeatureHidden(map.hiddenKeys, layer, f)
    out.push({ key: 'layer', label: '图层', value: layer.name, ...(hidden ? { note: '（藏着）', act: { label: '显示', run: () => { const k = map.hiddenKeys; map.setHidden(showNode(layer, folderOf(layer, f), k).filter((x) => x !== `${layer.id}/${f.id}`)) } } } : {}) })
    out.push(where(layer.scene, map.featureAreas(key)))
    const same = sameText(layer); if (same.length) out.push({ key: 'same', label: '相同正文', value: '', parts: same })
    const parts = map.editedParts(key)
    if (parts.length) out.push({ key: 'edited', label: '改过', value: parts.map((p) => p.label).join('、'), menu: { label: '恢复', items: [...parts.map((p) => ({ key: p.id, label: `只恢复${p.label}`, ...(ro ? { disabled: true, reason: ro } : {}) })), ...(parts.length > 1 ? [{ key: 'all', label: '全部恢复', sep: true, ...(ro ? { disabled: true, reason: ro } : {}) }] : [])], run: (k) => tell(change('已恢复', () => { for (const n of map.restoreParts(key, k).notes) toast.push('info', n) })) } })
    return out
  }
  function attrs(layer: MapLayer, f: MapFeature): DetailRow[] {
    const id = String(f.id), store = (p: ReturnType<typeof attrPatch>, top: string): unknown => (p ? map.editCell(layer.id, id, { [p.prop]: p.value }) : map.resetCell(layer.id, id, top))
    return attrRows(layer, f).filter((r) => r.key !== DRAWN_KEY).map((r) => {
      const url = typeof r.value === 'string' && /^https?:\/\/\S+$/i.test(r.value.trim()) ? r.value.trim() : '', locked = r.locked ?? (map.readOnly ? RO_EDIT : '')
      return {
        key: r.key, label: r.key, raw: true as const, value: r.text, blank: r.blank, edited: r.edited, ...(url ? { go: () => { window.open(url, '_blank', 'noopener,noreferrer') } } : {}),
        ...(locked ? { locked } : { start: attrStart(r.value), save: (s: string) => { const e = attrEdit(r.value, s); return e.kind === 'same' ? undefined : e.kind === 'bad' ? e.why : change(`已改「${r.key}」`, () => store(attrPatch(f, r.path, e.value), r.path[0]!)) } }),
        ...(r.edited && !map.readOnly ? { reset: () => tell(change(`「${r.key}」回到原来的了`, () => store(attrBack(f, r.path), r.path[0]!))) } : {}),
      }
    })
  }
  /** 挂着的那一行来自哪张表：最上面写表名和 [整张表 ›]，点了停在那一行。 */
  function wholeTable(layer: MapLayer, x: RecordExtra | undefined): DetailRow[] {
    const p = parseSourceLayerId(layer.id), host = p && map.mapSources.find((s) => s.id === p.source), hit = x && host ? rowOfExtra(map.mapSources, host, x) : null, use = hit && tableUse(hit.s)
    if (!hit || !use) return []
    const name = hit.s.name.replace(/\.[^.]+$/, ''), to = sourceLayerId(hit.s.id, useKeyOf(use), hit.item)
    return [{ key: '__table', label: '表', value: name, locked: '整张表在资料表里看和改', act: { label: '整张表 ›', run: () => openTableAt({ kind: 'feature', layer: to, feature: hit.id }, name) } }]
  }
  /** 已经在【笔记】里的不在【详情】里再列一遍：说明列、链接清单；表里画出来的点整行、挂着的资料行。 */
  function inNotes(layer: MapLayer): (column: string, value: unknown) => boolean {
    const p = parseSourceLayerId(layer.id), reader = p ? map.mapSources.find((s) => s.id === p.source)?.reader : undefined
    if (reader === 'table' || reader === 'records') return () => true
    const said = map.saidColumns.get(layer.id)
    return (column, value) => !!said && (said.has(column) || (!!value && typeof value === 'object' && linkListsIn({ [column]: value }).length > 0))
  }
  function groups(layer: MapLayer, f: MapFeature): DetailGroup[] {
    const told = inNotes(layer), own = attrs(layer, f).filter((r) => !told(r.key, f.properties[r.key]) && !told(r.key.split('_')[0]!, f.properties[r.key.split('_')[0]!]))
    const p = parseSourceLayerId(layer.id), host = p ? map.mapSources.find((s) => s.id === p.source) : undefined
    return [
      { id: 'map', label: '图上', rows: onMap(layer, f), edit: true },
      ...(own.length ? [{ id: 'attrs', label: '属性', count: own.length, rows: own }] : []),
      ...extraGroups(f).filter((g) => !(host && f.extra?.[g.at] && rowOfExtra(map.mapSources, host, f.extra[g.at]!))).map((g, i) => ({ id: `x${i}`, label: g.label, count: g.rows.length, rows: [...wholeTable(layer, f.extra?.[g.at]), ...g.rows.map((r) => ({ key: r.key, label: r.key, raw: true as const, value: r.text, locked: `这是「${g.file}」里写的，不能在这里改`, ...(/^https?:\/\/\S+$/i.test(r.text) ? { go: () => { window.open(r.text, '_blank', 'noopener,noreferrer') } } : {}), ...(r.differs ? { note: '和地图文件里写的不一样' } : {}) }))] })),
    ]
  }

  return computed(() => {
    const h = hit.value
    if (!h) return null
    const { layer, feature } = h, kind = kindOfGeometry(feature.geometry), name = featureName(layer, feature), raw = nameText(layer, feature), cat = featureCategory(layer, feature)
    const names = (v: string): string => categoryName(layer, v) ?? v, ro = map.readOnly ? { disabled: true, reason: RO_EDIT } : {}
    return {
      key, holder: holder(), at: map.featurePoint(key),
      icon: kind === 'point' ? 'point' : kind === 'line' ? 'line' : 'area',
      name: name || '未命名', ...(raw !== null && raw !== name ? { nameText: raw } : {}),
      ...(map.readOnly ? {} : { rename: (s: string) => { const mark = map.undoMark(); map.renameFeature(key, s); said(`已改名「${s}」`, mark) } }),
      type: featureType(layer, feature) || '没有分类', ...(cat ? { typeValue: cat } : {}),
      ...(map.readOnly || layer.meta?.paintedByBase ? {} : {
        types: () => typeList(layer, kind ? DRAW_TYPES[kind].map((t) => t.name) : []),
        setType: (v: string) => { const mark = map.undoMark(); map.editFeatureProps(key, { category: v }); said(`类型已改成「${names(v)}」`, mark) },
        typeSettings: () => { wantLayer.value = { id: layer.id, focus: 'category' } },
      }),
      ...(source.value ? { source: source.value } : {}),
      into: featureTo(feature).flatMap((id) => { const s = map.scenes.find((x) => x._id === id); return s ? [{ key: id, name: s.name, go: () => nav.go({ scene: id }, 'pin') }] : [] }),
      center: () => { const p = map.featurePoint(key); if (p) map.focusOn(p) },
      move: () => map.moveToFeature(key),
      menu: () => [
        { key: 'copy', label: '复制', ...ro }, { key: 'copy-to', label: '复制到其他地图…', ...ro }, { key: 'table', label: '在数据表里看这一层…' },
        ...(secretField.value ? [{ key: 'secret', label: secret.value ? '取消秘密' : '设为秘密', ...ro }] : []),
        ...(map.restorable({ kind: 'feature', layer: layer.id, feature: String(feature.id) }).length ? [{ key: 'restore-notes', label: '恢复原件的说明', ...ro }] : []),
        { key: 'delete', label: `删除「${name || '未命名'}」`, danger: true, sep: true, ...(map.readOnly ? { disabled: true, reason: RO_DELETE } : {}) },
      ],
      act,
      ...(map.readOnly ? {} : { edit: () => tools.editObject(key) }),
      groups: () => groups(layer, feature),
    }
  })
}
