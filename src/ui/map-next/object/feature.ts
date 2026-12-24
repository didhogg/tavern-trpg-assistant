// 地点、区域、线、手画、绘图 → 右栏的一份说明。手画和导入一视同仁：能不能改只看这一层有没有名称、类型那一列。
import { computed, ref, watch, type ComputedRef } from 'vue'
import { categoryName, featureCategory, featureName, featureTo, featureType, typeList } from '../../../core/map/layers'
import { featureLibRef } from '../../../library/map-view'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { openEntry, openReader } from '../../libview/open'
import { RO_DELETE, RO_EDIT } from '../texts'
import { DRAW_TYPES, kindOfGeometry } from '../tool-draw'
import { useMapNav } from '../nav'
import { useMapTools } from '../tools'
import { wantLayer } from '../want-layer'
import type { ObjectModel } from './object-model'

const why = (e: unknown): string => (e instanceof Error ? e.message : String(e))

export function useFeatureModel(key: string): ComputedRef<ObjectModel | null> {
  const map = useMapStore(), tools = useMapTools(), nav = useMapNav(), toast = useToastStore()
  const hit = computed(() => map.featureAt(key))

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
  const secretField = computed(() => hit.value?.layer.secretField ?? null), secret = computed(() => !!secretField.value && hit.value?.feature.properties[secretField.value] === true)
  function act(k: string): void {
    if (k === 'delete') tools.deleteFeature(key)
    else if (k === 'copy') tools.duplicateFeatures([key])
    else if (k === 'copy-to') { try { map.openCopy([{ kind: 'feature', id: key }]) } catch (e) { toast.push('error', why(e)) } }
    else if (k === 'secret' && secretField.value) {
      try { const mark = map.undoMark(), on = !secret.value; map.editFeatureProps(key, { [secretField.value]: on }); map.undoToast(on ? '已设为秘密' : '已取消秘密', mark) } catch (e) { toast.push('error', `没改成：${why(e)}`) }
    }
  }
  /** 画图时工具条上有 ↶，不弹提示条。 */
  const said = (text: string, mark: ReturnType<typeof map.undoMark>): void => { if (tools.active !== 'draw') map.undoToast(text, mark) }

  return computed(() => {
    const h = hit.value
    if (!h) return null
    const { layer, feature } = h, kind = kindOfGeometry(feature.geometry), name = featureName(layer, feature), cat = featureCategory(layer, feature)
    const names = (v: string): string => categoryName(layer, v) ?? v, ro = map.readOnly ? { disabled: true, reason: RO_EDIT } : {}
    return {
      key, holder: { kind: 'feature', layer: layer.id, feature: String(feature.id) }, at: map.featurePoint(key),
      icon: kind === 'point' ? 'point' : kind === 'line' ? 'line' : 'area',
      name: name || '未命名',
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
        { key: 'copy', label: '复制', ...ro }, { key: 'copy-to', label: '复制到其他地图…', ...ro },
        ...(secretField.value ? [{ key: 'secret', label: secret.value ? '取消秘密' : '设为秘密', ...ro }] : []),
        { key: 'delete', label: `删除「${name || '未命名'}」`, danger: true, sep: true, ...(map.readOnly ? { disabled: true, reason: RO_DELETE } : {}) },
      ],
      act,
    }
  })
}
