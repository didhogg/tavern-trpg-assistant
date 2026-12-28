<script setup lang="ts">
// 素材选择器 A02（设计 §R13）：别处按用途取素材的唯一入口（地图点图标、以后的头像 / 棋子）。用途由调用处锁定，标题直写用途，不显示用途页签、不写副标题。
//   浏览和素材页是同一套（左栏两段 + 结果区，browse/）：单击选中、双击或 Enter = 使用；卡片 [⋯] 只有 详情 / 看大图。
//   [＋ 添加]：电脑 / 网址默认只用于本次（不进我的素材），勾「同时存到我的素材」才存；从资料库导入走「导入并使用」（存卡并立即用）。
//   取不到图：底部原位提示 [换一张] [仍然使用]；头像类（选完先取景）只给 [换一张]；取景框是同一个弹窗的下一页。
import { computed, markRaw, onMounted, ref, toRef } from 'vue'
import type { CatalogItem, CampaignUse, OwnUse } from '../../core/assets/catalog'
import type { Picked } from '../../core/assets/center'
import type { AssetCard } from '../../core/assets/records'
import { useDef, type UseId } from '../../core/assets/registry/uses'
import type { AddContext } from '../../core/assets/target'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Checkbox from '../kit/Checkbox.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import AssetCropPage from './AssetCropPage.vue'
import { askChoice } from '../kit/choice'
import AssetDetailPage from './AssetDetailPage.vue'
import AssetNamePage from './AssetNamePage.vue'
import AssetViewPage from './AssetViewPage.vue'
import AssetBrowser from './browse/AssetBrowser.vue'
import { useBrowse } from './browse/use-browse'
import { useCampaignStore } from '../../stores/campaign'
import { svgUrl } from './tiles'
import { useAdd } from './use-add'
import TileUsagePage from '../map-next/TileUsagePage.vue'

const props = defineProps<{ use: UseId; onPick: (picked: Picked) => void; inCampaign?: () => CampaignUse[]; /** 本图自带（当前地图原件带的图标；有才出现「本图自带」）。 */ inOwn?: () => OwnUse[]; readOnly?: boolean; /** 调用方自己还要截取（头像）：选完不再先弹一次「调整显示」。 */ noCrop?: boolean; /** 写入失败时红字的开头（图标没换成 / 没有用上）。 */ failPrefix?: string }>()
const app = useAppStore()
const modal = useModalStore()
const toast = useToastStore()
const svc = app.svc()
const center = svc.assetCenter
const add = useAdd()
const def = useDef(props.use)!
const campaign = useCampaignStore()
const b = useBrowse({ tab: toRef(() => props.use) as never, scope: `picker:${props.use}`, ...(props.inCampaign ? { campaign: props.inCampaign } : {}), ...(props.inOwn ? { own: props.inOwn } : {}), picker: true })
const myDepth = modal.depth
const selected = ref<CatalogItem | null>(null)
const alsoSave = ref(false)
const busy = ref(false)
const warn = ref<string | null>(null)
const msg = ref('')
onMounted(() => void b.start())
const canUse = computed(() => !!selected.value && !selected.value.disabled && !busy.value && !props.readOnly)
const addMenu: MenuItem[] = [{ key: 'file', label: '从电脑选文件…' }, { key: 'url', label: '从网址…' }, { key: 'lib', label: '从资料库导入…' }]
const leave = (): void => { while (modal.isOpen && modal.depth >= myDepth) modal.pop() }
const ctx = (): AddContext => ({ scope: 'mine', use: props.use, nodeId: b.sel.value.kind === 'node' ? b.sel.value.id : null })

function onEnter(e: KeyboardEvent): void { if ((e.target as HTMLElement | null)?.tagName !== 'INPUT' && canUse.value) void doUse() }
function select(it: CatalogItem): void { selected.value = it; warn.value = null; msg.value = '' }
/** 场景图块：卡片 [⋯] 多「用在哪…」和（还没存过的）「存到我的素材…」；本战役在用 / 本图自带里的格子没有素材卡，存了才有。 */
const isTile = props.use === 'sceneTile'
function menuOf(it: CatalogItem): MenuItem[] {
  return [
    ...(it.card && it.card.source.kind !== 'builtin' ? [{ key: 'detail', label: '详情…' }] : []),
    { key: 'big', label: '看大图' },
    ...(isTile && it.input.kind === 'stored' ? [{ key: 'where', label: '用在哪…' }, ...(!props.readOnly && !it.card ? [{ key: 'save', label: '存到我的素材…' }] : [])] : []),
  ]
}
/** 多选存起来（设计 §10.3）：只在本图自带 / 本战役在用里出现；每张各自存、各自起名，不把第一张的大小套给全部。 */
const multi = ref(false)
const canMulti = computed(() => isTile && !props.readOnly && b.sel.value.kind === 'view' && (b.sel.value.view === 'own' || b.sel.value.view === 'campaign'))
const checkedItems = computed(() => b.items.value.filter((i) => b.checked.has(i.key)))
const savable = computed(() => checkedItems.value.filter((i) => !i.card && i.input.kind === 'stored'))
function exitMulti(): void { multi.value = false; b.checked.clear() }
async function saveItems(items: CatalogItem[]): Promise<void> {
  const drafts = (await Promise.all(items.map((i) => svc.assetTargets.draftFromStored(i, ctx())))).filter((d): d is NonNullable<typeof d> => !!d)
  if (!drafts.length) { msg.value = '本机找不到这些图的文件，没有可存的'; return }
  const lost = items.length - drafts.length
  if (lost) msg.value = `${lost} 张在本机找不到文件，没有放进存入清单`
  add.openSave(drafts, ctx(), { onSaved: () => { exitMulti(); void b.refresh() } })
}
function onMenu(k: string, it: CatalogItem): void {
  if (k === 'big') modal.push({ key: 'asset-view', title: it.name, component: markRaw(AssetViewPage), variant: 'dialog', width: 560, props: { source: it.svg ? { src: svgUrl(it.svg) } : { src: it.srcs[0] ?? '', ...(it.copy ? { copy: it.copy } : {}) }, name: it.name } })
  else if (k === 'where') modal.push({ key: 'tile-usage', title: '用在哪', component: markRaw(TileUsagePage), variant: 'dialog', width: 520, height: 520, props: { src: it.input.kind === 'stored' ? it.input.src : '', name: it.name } })
  else if (k === 'save') void saveItems([it])
  else if (k === 'detail' && it.card) modal.push({ key: `asset-detail:${it.card.id}`, title: it.name, component: markRaw(AssetDetailPage), variant: 'dialog', width: 560, height: 640, props: { id: it.card.id, readOnly: !!props.readOnly || campaign.readOnly, onChanged: () => void b.reload() } })
}
async function doUse(it: CatalogItem | null = selected.value, allowUnreachable = false): Promise<void> {
  if (!it || it.disabled || busy.value) return
  busy.value = true; msg.value = ''
  try {
    const r = await center.pick(props.use, it.input, { allowUnreachable })
    if (!r.ok) {
      if (r.state === 'unreachable') { warn.value = r.why; return }
      msg.value = r.why; if (r.state === 'missing') void b.refresh(); return
    }
    warn.value = null
    if (alsoSave.value && it.input.kind !== 'card' && it.input.kind !== 'builtin') {
      const d = svc.assetTargets.draftFrom(it, ctx())
      if (d) await svc.assetTargets.commit([{ ...d, uses: [{ use: props.use }] }], ctx()).catch((e: unknown) => { msg.value = `已经用上了，但没存进我的素材：${e instanceof Error ? e.message : String(e)}` })
    }
    finish(r.picked)
  } catch (e) { msg.value = `${props.failPrefix ?? '没有用上'}：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
function finish(picked: Picked): void {
  if (def.cropFirst && !props.noCrop && !picked.unreachable) {
    modal.push({ key: 'asset-crop', title: `调整显示 · 作为${def.label}`, component: markRaw(AssetCropPage), variant: 'dialog', width: 520, props: { source: { src: picked.src, ...(picked.copy ? { copy: picked.copy } : {}) }, shape: def.shape, ...(picked.settings.view ? { view: picked.settings.view } : {}), tint: false, onApply: (v: unknown) => { leave(); props.onPick({ ...picked, settings: { ...picked.settings, view: v } }) } } })
    return
  }
  leave(); props.onPick(picked)
}
/** 导入并使用：存卡后立即用这张卡。 */
async function useCards(cards: AssetCard[]): Promise<void> {
  const c = cards[0]
  if (!c) { void b.refresh(); return }
  const r = await center.pick(props.use, { kind: 'card', id: c.id })
  if (r.ok) { while (modal.isOpen && modal.depth > myDepth) modal.pop(); finish(r.picked) } else toast.error(r.why)
}
function onAdd(k: string): void {
  if (props.readOnly) return
  if (k === 'lib') { add.fromLibrary(ctx(), { use: props.use, useAfter: true, inPicker: true, onSaved: (cards) => void useCards(cards) }); return }
  const input = document.createElement('input')
  if (k === 'file') {
    input.type = 'file'; if (def.accepts !== 'all') input.accept = 'image/*,video/*,.svg' // 附件用途收所有格式（PDF、文档、3D…）
    input.onchange = async () => {
      const f = input.files?.[0]
      if (!f) return
      const bytes = new Uint8Array(await f.arrayBuffer())
      const r = await center.pick(props.use, { kind: 'file', file: { bytes, name: f.name, mime: f.type } })
      if (!r.ok) { msg.value = r.why; return }
      if (alsoSave.value) { const [d] = await add.draftsFromFiles([f]); if (d) await svc.assetTargets.commit([{ ...d, uses: [{ use: props.use }] }], ctx()).catch((e: unknown) => { msg.value = `已经用上了，但没存进我的素材：${e instanceof Error ? e.message : String(e)}` }) }
      finish(r.picked)
    }
    input.click()
  } else void (async () => {
    const urlOk = await askUrl()
    if (!urlOk) return
    const r = await center.pick(props.use, { kind: 'url', url: urlOk })
    if (!r.ok) { if (r.state === 'unreachable') warn.value = r.why; else msg.value = r.why; return }
    if (alsoSave.value) await svc.assetTargets.commit([{ id: 'u', name: r.picked.name, source: { kind: 'online', url: urlOk }, uses: [{ use: props.use }] }], ctx()).catch((e: unknown) => { msg.value = `已经用上了，但没存进我的素材：${e instanceof Error ? e.message : String(e)}` })
    finish(r.picked)
  })()
}
async function askUrl(): Promise<string | null> {
  return askChoice<string | null>({ key: `asset-url:${Date.now()}`, title: '从网址选', component: markRaw(AssetNamePage), props: (answer) => ({ label: '图片网址', initial: '', hint: '只收公开网址；这次只用，不会存进我的素材（可勾下面的「同时存到我的素材」）。', maxlength: 2000, confirmLabel: '使用', onAnswer: answer }) }, null)
}
const sourceOf = (it: CatalogItem): string => (it.card ? (it.card.source.kind === 'builtin' ? '内置' : it.card.source.kind === 'local' ? '我加的' : it.card.source.kind === 'online' ? '网址' : '资料库') : it.badge === 'library' ? '资料库' : '')
</script>

<template>
  <div class="as-pick2" data-testid="asset-picker" @keydown.enter="onEnter">
    <AssetBrowser :b="b" :multi="multi" :picked-key="selected?.key ?? null" :campaign="!!inCampaign" :own="!!inOwn" :source-of="sourceOf" :menu-of="menuOf" @open="select" @use="(it: CatalogItem) => doUse(it)" @menu="onMenu">
      <template #tools><button v-if="canMulti && !multi" class="trpg-btn trpg-btn--small" type="button" data-testid="asset-picker-multi" @click="multi = true">选几张存起来…</button></template>
      <template #multibar>
        <div v-if="multi" class="as-multibar" role="toolbar" aria-label="选几张存起来" data-testid="asset-picker-multibar">
          <span>已选 {{ checkedItems.length }} 张<template v-if="checkedItems.length - savable.length">（{{ checkedItems.filter((i) => i.card).length }} 张已存过）</template></span>
          <button class="trpg-btn trpg-btn--small" type="button" data-testid="asset-picker-checkall" @click="b.items.value.forEach((i) => b.checked.add(i.key))">全选当前范围</button>
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="asset-picker-exitmulti" @click="exitMulti">退出多选</button>
          <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="!savable.length" data-testid="asset-picker-savemulti" @click="saveItems(savable)">存到我的素材（{{ savable.length }}）</button>
        </div>
      </template>
    </AssetBrowser>
    <div v-if="warn" class="as-pick__warn" role="alert" data-testid="asset-picker-warn">
      <p>这张图现在读不到：{{ warn }}</p>
      <span><button class="trpg-btn trpg-btn--small" type="button" data-testid="asset-picker-other" @click="warn = null; selected = null">换一张</button><button v-if="!def.cropFirst" class="trpg-btn trpg-btn--small" type="button" data-testid="asset-picker-force" @click="doUse(selected, true)">仍然使用</button></span>
    </div>
    <p v-if="msg" class="as-edit__error" role="alert" data-testid="asset-picker-msg">{{ msg }}</p>
    <div class="as-pick2__foot">
      <MoreMenu label="添加" text="＋ 添加" :items="addMenu" testid="asset-picker-add" @select="onAdd" />
      <label class="as-check"><Checkbox v-model="alsoSave" data-testid="asset-picker-alsosave" /><span>同时存到我的素材</span></label>
      <span class="as-pick2__spacer" />
      <small v-if="selected?.disabled" class="as-pick__why">{{ selected.disabled }}</small>
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canUse" data-testid="asset-picker-use" @click="doUse()">使用</button>
    </div>
  </div>
</template>
