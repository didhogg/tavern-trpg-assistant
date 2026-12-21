<script setup lang="ts">
// 「相关」页签内容（P8-5E 设计 E08）：这个对象和哪些东西有关、为什么。分组来自登记（人物、物品、地点、笔记、资料——资料按【库】自己的类别细分），再加「图片与附件」「网页」两组；
//   一行 = 一个目标，行尾写最主要来源，点开看全部来源：手动关联 [移除]；笔记里提到 / 被提到 [去原文]（打开那一页并滚到那一段）；全部来源都是自动的才有 [保留为手动]。
//   自动提及只在这里显示、从不落盘；过滤（来源筛选、搜索）在前，计数只数过滤后的；没查完只说「还没查完」，不说「没有」。
import { computed, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { REL_REASON_LABEL, type RelItem, type RelSource } from '../../../core/map/note-related'
import { kindDef } from '../../../core/map/targets'
import type { HolderRef, TargetRef } from '../../../core/map/refs'
import AssetGrid from './AssetGrid.vue'
import { needleOf, openTarget } from './open-target'
import { openLinkPicker, openNote } from './open'
import { askWebLink } from './asset-pick'
import { FILTERS, mainReason, useRelated } from './use-related'

const props = defineProps<{ holder: HolderRef; readonly?: boolean; /** 放在页签里时不画自己的标题行。 */ bare?: boolean }>()
const map = useMapStore()
const toast = useToastStore()
const r = useRelated(() => props.holder)
const { ui } = r
const writable = computed(() => !props.readonly && !map.readOnly)
const expanded = ref<Set<string>>(new Set())
const flip = (k: string): void => { const s = new Set(expanded.value); if (s.has(k)) s.delete(k); else s.add(k); expanded.value = s }
const rowCount = computed(() => r.groups.value.reduce((n, g) => n + g.items.length, 0))
const filterLabel = computed(() => FILTERS.find((f) => f.id === r.filter.value)?.label ?? '全部来源')
const filterMenu: MenuItem[] = FILTERS.map((f) => ({ key: f.id, label: f.label }))
const addMenu = computed<MenuItem[]>(() => [{ key: 'rel', label: '关联人物、物品、地点或资料…' }, { key: 'ref', label: '加参考图…' }, { key: 'file', label: '加附件…' }, { key: 'web', label: '加网页链接…' }])
const assetGrid = ref<InstanceType<typeof AssetGrid> | null>(null)
async function onAdd(k: string): Promise<void> {
  try {
    if (k === 'rel') openLinkPicker('relate', props.holder)
    else if (k === 'ref') assetGrid.value?.add('reference')
    else if (k === 'file') assetGrid.value?.add('attachment')
    else if (k === 'web') {
      const v = await askWebLink()
      if (!v) return
      const h = props.holder
      if (h.kind === 'feature') await map.addLink({ kind: 'feature', key: `${h.layer}/${h.feature}` }, v)
      else if (h.kind === 'scene') await map.addLink({ kind: 'scene', id: h.scene }, v)
      else map.addUrl(h, v)
      toast.push('success', '已加上网页链接', { ms: 2500 })
    }
  } catch (e) { toast.push('error', `没能加上：${e instanceof Error ? e.message : String(e)}`) }
}
const suffix = (i: RelItem): string => { const v = ui.viewKey(i.target); return !v ? '（读不懂）' : v.state === 'gone' ? '（找不到了）' : v.state === 'uninstalled' ? '（资料未安装）' : v.state === 'pending' ? '（读取中…）' : '' }
const nameOf = (i: RelItem): string => ui.viewKey(i.target)?.name || '未知'
const iconOf = (i: RelItem): string => kindDef(i.info.kind)?.icon ?? 'link'
const srcLabel = (i: RelItem): string => `${REL_REASON_LABEL[mainReason(i)]}${i.sources.length > 1 ? ` · ${i.sources.length} 处` : ''}`
const allAuto = (i: RelItem): boolean => !i.sources.some((s) => s.reason === 'manual')
const noteTitle = (note: string, page?: string): string => ui.describe({ kind: 'note', note, ...(page ? { page } : {}) })?.name ?? '笔记'
function srcText(s: RelSource): string {
  if (s.reason === 'manual') return '你手动关联的'
  const where = s.at ? `《${noteTitle(s.at.note, s.at.page)}》` : ''
  if (s.reason === 'mention') return `${where}里提到${s.via ? '（挂在这里的笔记）' : ''}`
  if (s.reason === 'mentioned') return `${where}里提到了这里`
  return '它手动关联了这里'
}
function go(i: RelItem): void { const at = i.sources.find((s) => s.at)?.at; openTarget(i.info, undefined, nameOf(i)) ; void at }
function toSource(i: RelItem, s: RelSource): void { if (s.at) openNote({ note: s.at.note, page: s.at.page, focus: s.reason === 'mentioned' ? '' : needleOf(i.info) }) }
async function keep(i: RelItem): Promise<void> { try { await map.addEntity(props.holder, i.info as TargetRef); toast.push('success', '已保留为手动关联', { ms: 2500 }) } catch (e) { toast.push('error', `没能保留：${e instanceof Error ? e.message : String(e)}`) } }
async function remove(i: RelItem): Promise<void> {
  const t = i.info as TargetRef
  try { await map.removeEntity(props.holder, t); toast.push('undo', '已移除这条手动关联', { undo: () => { void map.addEntity(props.holder, t).catch((e: unknown) => toast.push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`)) } }) } catch (e) { toast.push('error', `没能移除：${e instanceof Error ? e.message : String(e)}`) }
}
async function removeWeb(w: { id: string; title: string; url: string }): Promise<void> {
  try {
    const h = props.holder
    if (h.kind === 'feature') await map.removeLink({ kind: 'feature', key: `${h.layer}/${h.feature}` }, w.id)
    else if (h.kind === 'scene') await map.removeLink({ kind: 'scene', id: h.scene }, w.id)
    else map.removeUrl(h, w.url)
    toast.push('undo', '已移除网页链接', { undo: () => { void (async () => { try { if (h.kind === 'feature') await map.addLink({ kind: 'feature', key: `${h.layer}/${h.feature}` }, w); else if (h.kind === 'scene') await map.addLink({ kind: 'scene', id: h.scene }, w); else map.addUrl(h, w) } catch (e) { toast.push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`) } })() } })
  } catch (e) { toast.push('error', `没能移除：${e instanceof Error ? e.message : String(e)}`) }
}
const showSearch = computed(() => rowCount.value > 8 || !!r.q.value)
</script>

<template>
  <section class="nt-sec" data-testid="related-section">
    <header class="nt-sec__head">
      <h4 v-if="!bare">相关<span v-if="r.count.value"> · {{ r.count.value }}</span></h4><span v-else class="nt-dlg__muted">{{ r.count.value ? `${r.count.value} 项` : '' }}</span>
      <span class="nt-sec__acts">
        <MoreMenu v-if="r.items.value.length > 1 || r.filter.value !== 'all'" label="来源筛选" :text="filterLabel" :items="filterMenu" testid="related-filter" @select="r.filter.value = $event as never" />
        <MoreMenu v-if="writable" label="添加" text="＋ 添加" :items="addMenu" testid="related-add" @select="onAdd" />
      </span>
    </header>
    <label v-if="showSearch" class="mn-search"><Icon name="magnifying-glass" :size="14" /><input v-model="r.q.value" type="text" placeholder="在相关里搜…" aria-label="搜相关" data-testid="related-search" autocomplete="off" /></label>
    <p v-if="!r.count.value" class="nt-dlg__muted" data-testid="related-empty">{{ r.partial.value ? '还没查完（有的地图还没读出来）' : '还没有相关的内容' }}</p>
    <div v-for="g in r.groups.value" :key="g.group.id" :data-testid="`related-group-${g.group.id}`">
      <h5>{{ g.group.label }} {{ g.items.length }}</h5>
      <template v-for="blk in (g.subs.length ? g.subs : [{ label: '', items: g.items }])" :key="blk.label">
        <h6 v-if="blk.label" class="nt-rel__sub">{{ blk.label }} {{ blk.items.length }}</h6>
        <ul class="nt-sec__list nt-rel">
          <li v-for="i in blk.items" :key="i.target" :data-testid="'related-row'">
            <div class="nt-rel__row" :class="{ 'is-gone': !!suffix(i) && ui.viewKey(i.target)?.state === 'gone' }">
              <Icon :name="iconOf(i)" :size="13" />
              <button class="nt-sec__name" type="button" data-testid="related-open" @click="go(i)">{{ nameOf(i) }}<em v-if="suffix(i)" class="nt-dlg__muted">{{ suffix(i) }}</em></button>
              <button class="nt-rel__src" type="button" :aria-expanded="expanded.has(i.target)" data-testid="related-src" @click="flip(i.target)">{{ srcLabel(i) }}<Icon :name="expanded.has(i.target) ? 'caret-up' : 'caret-down'" :size="11" /></button>
            </div>
            <ul v-if="expanded.has(i.target)" class="nt-rel__srcs" data-testid="related-sources">
              <li v-for="(s, k) in i.sources" :key="k"><span>{{ srcText(s) }}</span><button v-if="s.reason === 'manual' && writable" class="mn-link" type="button" data-testid="related-remove" @click="remove(i)">移除</button><button v-else-if="s.at" class="mn-link" type="button" data-testid="related-to-source" @click="toSource(i, s)">去原文</button></li>
              <li v-if="allAuto(i) && writable && i.info.kind !== 'note' && i.info.kind !== 'page'"><button class="mn-link" type="button" data-testid="related-keep" @click="keep(i)">保留为手动</button></li>
            </ul>
          </li>
        </ul>
      </template>
    </div>
    <div v-if="r.assets.value.length" data-testid="related-group-assets">
      <h5>图片与附件 {{ r.assets.value.length }}</h5>
      <AssetGrid ref="assetGrid" :holder="holder" :cells="r.assets.value" :writable="writable" />
    </div>
    <AssetGrid v-else-if="writable" ref="assetGrid" :holder="holder" :cells="[]" :writable="writable" style="display: none" />
    <div v-if="r.webs.value.length" data-testid="related-group-web">
      <h5>网页 {{ r.webs.value.length }}</h5>
      <ul class="nt-sec__list"><li v-for="w in r.webs.value" :key="w.id" data-testid="related-web"><Icon name="link" :size="13" /><a class="nt-sec__name" :href="w.url" target="_blank" rel="noopener noreferrer">{{ w.title }}</a><button v-if="writable" class="mn-link" type="button" data-testid="related-web-remove" @click="removeWeb(w)">移除</button></li></ul>
    </div>
    <p v-if="r.partial.value && r.count.value" class="nt-dlg__muted" data-testid="related-partial">还没查完：有的地图还没读出来，这里可能不全。</p>
  </section>
</template>
