// 【相关】的整块数据（P8-5E 设计 E08）：关联的对象按登记分组（资料再按【库】自己的类别细分）、网页链接、图片与附件的动态汇总；
//   来源筛选（全部 / 只看手动 / 只看正文提到 / 只看被提到）和搜索只在这一块里；过滤在前、计数只数过滤后的。界面只读这里，不自己算。
import { computed, ref, watch, type Ref } from 'vue'
import { getSource } from '../../../library/sources'
import { useLibViewStore } from '../../../stores/libview'
import { useAppStore } from '../../../stores/app'
import { useMapStore } from '../../../stores/map'
import { groupRelated, relatedOf, type RelItem, type RelReason } from '../../../core/map/note-related'
import { refKey, type HolderRef } from '../../../core/map/refs'
import type { AssetCell } from '../../../core/map/note-assets'
import { useNotesUi } from './use-notes'
import { useCategoryNames } from '../../libview/useCategoryNames'

export type SourceFilter = 'all' | 'manual' | 'mention' | 'mentioned'
export const FILTERS: ReadonlyArray<{ id: SourceFilter; label: string }> = [{ id: 'all', label: '全部来源' }, { id: 'manual', label: '只看手动' }, { id: 'mention', label: '只看正文提到' }, { id: 'mentioned', label: '只看被提到' }]
const REASONS: Record<Exclude<SourceFilter, 'all'>, RelReason[]> = { manual: ['manual'], mention: ['mention'], mentioned: ['mentioned', 'linked'] }
/** 一行的主来源（行尾写它）：手动 > 正文提到 > 被提到 > 被关联。 */
export const mainReason = (r: RelItem): RelReason => (['manual', 'mention', 'mentioned', 'linked'] as RelReason[]).find((x) => r.sources.some((s) => s.reason === x)) ?? 'mention'

export function useRelated(holder: Ref<HolderRef> | (() => HolderRef)) {
  const ui = useNotesUi()
  const map = useMapStore()
  const app = useAppStore()
  const catName = useCategoryNames()
  const h = (): HolderRef => (typeof holder === 'function' ? holder() : holder.value)
  const filter = ref<SourceFilter>('all')
  const q = ref('')
  const items = computed(() => relatedOf(refKey(h()), ui.relCtx.value))
  const matches = (i: RelItem): boolean => {
    if (filter.value !== 'all' && !i.sources.some((s) => REASONS[filter.value as Exclude<SourceFilter, 'all'>].includes(s.reason))) return false
    const t = q.value.trim().toLowerCase()
    return !t || (ui.viewKey(i.target)?.name ?? '').toLowerCase().includes(t)
  }
  /** 分组：登记的种类；资料按【库】自己的类别再分一层。 */
  const groups = computed(() => groupRelated(items.value.filter(matches)).map((g) => {
    if (g.group.id !== 'entry') return { ...g, subs: [] as Array<{ label: string; items: RelItem[] }> }
    const by = new Map<string, RelItem[]>()
    for (const i of g.items) { const c = ui.viewKey(i.target)?.category ?? ''; by.set(c, [...(by.get(c) ?? []), i]) }
    return { ...g, subs: [...by].map(([c, its]) => ({ label: c ? catName(c) : '其他', items: its })) }
  }))
  /** 网页：原生持有者（要素 / 地图）读它们的 links[]，其余读 map.relLinks 的网址行。 */
  const webs = computed(() => {
    const x = h()
    if (x.kind === 'feature') return map.linksOf({ kind: 'feature', key: `${x.layer}/${x.feature}` }).map((l) => ({ id: l.id ?? l.url, title: l.title || l.url, url: l.url }))
    if (x.kind === 'scene') return map.linksOf({ kind: 'scene', id: x.scene }).map((l) => ({ id: l.id ?? l.url, title: l.title || l.url, url: l.url }))
    return map.urlsOf(x)
  })
  /** 直接相关资料明确给的主图（📖）：只取手动关联的资料条目、条目自己有主图的；查不到就没有（缺省不取）。 */
  const entryCells = ref<AssetCell[]>([])
  const lib = useLibViewStore()
  let seq = 0
  watch(() => items.value.filter((i) => i.info.kind === 'entry' && i.sources.some((s) => s.reason === 'manual')).map((i) => i.target).join('\n'), async () => {
    const mine = ++seq
    const out: AssetCell[] = []
    const c = lib.campaignLib
    for (const i of items.value) {
      if (!c || i.info.kind !== 'entry' || !i.sources.some((s) => s.reason === 'manual')) continue
      try {
        const ref = { set: i.info.set, prop: i.info.prop, hash: i.info.hash }
        const d = await app.svc().backend.library.scoped.detail(c, ref, { browse: true })
        if (!d || !('item' in d)) continue
        const list = await app.svc().backend.library.images.ofEntry({ set: ref.set, codeSet: getSource(ref.set).codeSet, prop: ref.prop, entry: ref.hash, item: d.item, fluff: null })
        const first = list.images[0]
        if (first?.urls[0]) out.push({ src: first.urls[0], kind: 'image', name: first.title || ui.viewKey(i.target)?.name || '', origin: 'entry' })
      } catch (e) { console.warn('[trpg-assistant] 读资料主图失败', e) }
    }
    if (mine === seq) entryCells.value = out
  }, { immediate: true })
  const assets = computed(() => map.assetSummary(h(), entryCells.value))
  const count = computed(() => items.value.length + webs.value.length + assets.value.length)
  /** 还有来源没读出来：只说「还没查完」，不说「没有」。 */
  const partial = computed(() => map.mapSources.some((s) => s.uses.some((u) => !!u.scene && !map.wantedScenes.includes(u.scene))))
  void app
  return { ui, items, groups, webs, assets, count, filter, q, partial, matches }
}
