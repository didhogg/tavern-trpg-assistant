<script setup lang="ts">
// 素材详情 A05（设计 §R10）：我加的素材和内置图标同一个版式、同一套操作。改动就地生效、6 秒可撤销（没有保存键）。
//   名字 / 用途与分类（树形下拉）/ 用途设置（取景、占格、跟随配色…）/ 用在哪 / 在线素材恢复 / [⋯]（替换文件、另存、下载、导出、删除）。
//   内置图标：改名、挪分类、改设置、删除都只记差别（不动自带文件）；「替换文件」灰显并写原因；来源行写明包与作者（有现成信息才有）。
import { fileStoreOf } from '../../core/files/file-store'
import { computed, markRaw, onMounted, ref, shallowRef } from 'vue'
import type { CategoryNode } from '../../core/assets/registry/categories'
import { activeUses, defaultSettings, useDef, type UseId } from '../../core/assets/registry/uses'
import { formatOf, type FormatId } from '../../core/assets/registry/formats'
import type { AssetCard, AssetUse } from '../../core/assets/records'
import { assetHashOf } from '../../core/files/asset-ref'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { downloadBytes } from '../download'
import { askChoice } from '../kit/choice'
import { askConfirm } from '../kit/confirm'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import AssetCropPage from './AssetCropPage.vue'
import AssetExportPage from './AssetExportPage.vue'
import AssetNamePage from './AssetNamePage.vue'
import AssetPic from './AssetPic.vue'
import AssetUsagePage from './AssetUsagePage.vue'
import AssetViewPage from './AssetViewPage.vue'
import CategoryFormPage from './CategoryFormPage.vue'
import UseBlock from './UseBlock.vue'
import { useAssetDisplay } from './display'
import { kb } from './format'
import { svgUrl } from './tiles'

const props = defineProps<{ id: string; readOnly?: boolean; onChanged?: () => void }>()
const app = useAppStore()
const modal = useModalStore()
const toast = useToastStore()
const svc = app.svc()
const center = svc.assetCenter
const rec = svc.assetRecovery

const card = shallowRef<AssetCard | null>(null)
const svg = ref<string | null>(null)
const author = ref<{ name: string; url?: string; license: string } | null>(null)
const nodes = shallowRef<Record<string, CategoryNode[]>>({})
const name = ref('')
const loaded = ref(false)
const error = ref('')
const note = ref('')
const busy = ref(false)
const fileThere = ref(true)
const fileInput = ref<HTMLInputElement | null>(null)
const builtin = computed(() => card.value?.source.kind === 'builtin' && props.id.startsWith('builtin:'))
const online = computed(() => card.value?.source.kind === 'online' || card.value?.source.kind === 'library')
const src = computed(() => (builtin.value ? '' : card.value?.file?.src ?? card.value?.copy?.src ?? (card.value?.source.kind === 'online' ? card.value.source.url : card.value?.source.kind === 'library' ? card.value.source.candidates[0] : undefined) ?? ''))
const display = useAssetDisplay(() => (src.value ? { src: src.value, ...(card.value?.copy ? { copy: card.value.copy.src } : {}) } : null))
const picUrl = computed(() => (svg.value ? svgUrl(svg.value) : display.url.value))
const mono = computed(() => builtin.value || /\.svg$/i.test(src.value))
const readOnly = computed(() => props.readOnly)
const lost = computed(() => !!card.value && !builtin.value && (card.value.source.kind === 'local') && !!card.value.file && !fileThere.value)

const sourceText = computed(() => {
  const c = card.value
  if (!c) return ''
  const s = c.source
  if (s.kind === 'builtin') {
    const pack = s.pack === 'phosphor' ? 'Phosphor' : s.pack === 'game-icons' ? 'Game-icons' : s.pack
    return author.value ? `内置 · ${pack} · 作者 ${author.value.name} · ${author.value.license}` : `内置 · ${pack}${s.pack === 'phosphor' ? ' · MIT' : ''}`
  }
  if (s.kind === 'library') return `资料库 · ${s.title ?? c.name} · ${s.role === 'token' ? '棋子图' : s.role === 'portrait' ? '肖像' : '插图'}`
  if (s.kind === 'online') return `在线网址 · ${s.url}`
  return `本机文件${s.fileName ? ` · ${s.fileName}` : ''}`
})
const urlText = computed(() => (card.value?.source.kind === 'online' ? card.value.source.url : ''))
const healthText = computed(() => {
  const h = card.value?.health
  const when = (t: number): string => new Date(t).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  if (!h) return card.value?.copy ? '有离线副本 · 还没有检查过网址' : '还没有取过'
  return h.ok ? `能打开 · 上次取到 ${when(h.at)}` : `读不到（${h.why ?? '网址打不开'}）· ${card.value?.copy ? '继续用离线副本' : '没有离线副本'} · ${when(h.at)}`
})
const tempLink = computed(() => online.value && /X-Amz-|Signature=|token=/i.test(urlText.value))

async function load(): Promise<void> {
  try {
    const g = await svc.assetCatalog.get(props.id)
    if (!g) { error.value = '这个素材已经不在了'; return }
    card.value = g.card; svg.value = g.item.svg ?? null; author.value = g.author; name.value = g.card.name
    const out: Record<string, CategoryNode[]> = {}
    for (const u of activeUses()) out[u.id] = await svc.assetCatalog.categoryNodes(u.id)
    nodes.value = out
    const h = assetHashOf(g.card.file?.src)
    fileThere.value = !h || !!(await svc.db.blobs.where(':id').equals(h).primaryKeys()).length
  } catch (e) { error.value = e instanceof Error ? e.message : String(e) } finally { loaded.value = true }
}
onMounted(load)
const changed = (): void => props.onChanged?.()

// ── 改动：就地生效，6 秒可撤销
async function done(say: string, undo: () => Promise<void>): Promise<void> {
  await load(); changed()
  toast.undoable(say, async () => { await undo(); await load(); changed() })
}
async function rename(): Promise<void> {
  const n = name.value.trim()
  if (!card.value || !n || n === card.value.name) { name.value = card.value?.name ?? ''; return }
  try { const u = await svc.assetOps.rename(card.value.id, n); await done(`已改名「${n}」`, () => svc.assetOps.undo(u)) } catch (e) { error.value = `没有改成：${e instanceof Error ? e.message : String(e)}` }
}
async function setCategory(use: string, cat: string | null): Promise<void> {
  if (!card.value) return
  try { const r = await svc.assetTargets.move([card.value.id], use as UseId, cat); if ('error' in r) throw new Error(r.error); await done('已移动分类', () => svc.assetManager.undo(r.undo)) } catch (e) { error.value = `没有改成：${e instanceof Error ? e.message : String(e)}` }
}
async function setSettings(use: string, next: Record<string, unknown>): Promise<void> {
  if (!card.value) return
  try { const u = await svc.assetOps.setUseSettings(card.value.id, use, next); await done('已改设置', () => svc.assetOps.undo(u)) } catch (e) { error.value = `没有改成：${e instanceof Error ? e.message : String(e)}` }
}
async function editUses(next: AssetUse[], say: string): Promise<void> {
  const before = card.value
  if (!before || builtin.value) return
  try { await center.store.update(before.id, (c) => ({ ...c, uses: next })); await done(say, async () => { await center.store.update(before.id, () => ({ ...before })) }) } catch (e) { error.value = `没有改成：${e instanceof Error ? e.message : String(e)}` }
}
const addable = computed(() => (builtin.value ? [] : activeUses().filter((u) => !card.value?.uses.some((x) => x.use === u.id)).map((u) => ({ key: u.id, label: u.label }))))
const addUse = (id: string): Promise<void> => editUses([...(card.value?.uses ?? []), { use: id, category: null, settings: defaultSettings(id as UseId) }], '已加用途')
const removeUse = (use: string): Promise<void> => editUses((card.value?.uses ?? []).filter((u) => u.use !== use), '已去掉用途')
function openCreate(use: string): void {
  modal.push({ key: `asset-cat-new:${use}`, title: '新建分类', component: markRaw(CategoryFormPage), variant: 'dialog', width: 460, height: 420, props: { uses: [use], use, onDone: async (r: { id: string }) => { await load(); await setCategory(use, r.id) } } })
}
function adjust(u: AssetUse): void {
  const d = useDef(u.use)!
  const view = u.settings.view as { x: number; y: number; scale: number } | undefined
  const source = svg.value ? { src: svgUrl(svg.value) } : { src: src.value, ...(card.value?.copy ? { copy: card.value.copy.src } : {}) }
  modal.push({ key: `asset-crop:${u.use}`, title: `调整「${name.value || '素材'}」作为${d.label}的显示`, component: markRaw(AssetCropPage), variant: 'dialog', width: 520, props: { source, shape: d.shape, ...(view ? { view } : {}), tint: !!u.settings.tint, grid: u.use === 'token', onApply: (v: unknown) => void setSettings(u.use, { ...u.settings, view: v }) } })
}
function viewBig(): void {
  modal.push({ key: 'asset-view', title: name.value || '素材', component: markRaw(AssetViewPage), variant: 'dialog', width: 560, props: { source: svg.value ? { src: svgUrl(svg.value) } : { src: src.value, ...(card.value?.copy ? { copy: card.value.copy.src } : {}) }, name: name.value } })
}
function openUsage(): void { modal.push({ key: `asset-usage:${props.id}`, title: `「${name.value}」用在哪`, component: markRaw(AssetUsagePage), variant: 'dialog', width: 560, props: { cardId: props.id, readOnly: props.readOnly } }) }

// ── 在线素材恢复（§11.4）
async function runRecover(say: string, run: () => Promise<{ ok: true } | { ok: false; why: string; keptCopy?: boolean }>): Promise<void> {
  if (busy.value) return
  busy.value = true; note.value = ''
  try {
    const r = await run(); await load(); changed()
    if (r.ok) toast.success(say); else note.value = r.keptCopy ? `还是读不到（${r.why}），继续用离线副本` : r.why
  } catch (e) { note.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
const refetch = (): Promise<void> => runRecover('已重新获取', () => rec.refetch(props.id))
async function changeUrl(): Promise<void> {
  const v = await askChoice<string | null>({ key: `asset-url:${Date.now()}`, title: '换网址', component: markRaw(AssetNamePage), props: (answer) => ({ label: '新网址', initial: urlText.value, hint: '先试着取一次，取到才换；取不到什么都不改。', maxlength: 2000, confirmLabel: '换', onAnswer: answer }) }, null)
  if (v) await runRecover('已换网址', () => rec.changeUrl(props.id, v))
}
async function saveLocal(): Promise<void> {
  if (!(await askConfirm({ title: '保存为本地', message: '以后不再跟着网址更新，按现在的内容存一份到本机，来源变成「本地文件」。', confirmLabel: '保存为本地' }))) return
  await runRecover('已保存为本地', () => rec.saveAsLocal(props.id))
}
async function onReplace(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  ;(e.target as HTMLInputElement).value = ''
  if (!f) return
  if (!(await askConfirm({ title: '替换文件', message: `名字、用途、设置都保留，只换成「${f.name}」。已经用了旧图的地方（地图、存档里）不会跟着换。`, confirmLabel: '替换' }))) return
  await runRecover('已替换文件', async () => rec.replaceFile(props.id, { bytes: new Uint8Array(await f.arrayBuffer()), name: f.name, mime: f.type }))
}

const menu = computed<MenuItem[]>(() => {
  const off = readOnly.value ? { disabled: true, reason: '这个窗口只能查看，不能修改' } : {}
  return [
    { key: 'replace', label: '替换文件…', ...(builtin.value ? { disabled: true, reason: '内置图标的文件不能换' } : off) },
    { key: 'dup', label: '另存一份', ...(builtin.value ? { disabled: true, reason: '内置图标本来就在素材库里' } : off) },
    ...(!builtin.value && (card.value?.file || card.value?.copy) ? [{ key: 'download', label: '下载原始文件' }] : []),
    { key: 'export', label: '导出这个素材…' }, { key: 'del', label: '删除…', danger: true, sep: true, ...off },
  ]
})
async function onMenu(k: string): Promise<void> {
  const c = card.value
  if (!c) return
  if (k === 'replace') fileInput.value?.click()
  else if (k === 'dup') {
    const { id: _i, createdAt: _c, updatedAt: _u, useKeys: _k, usedAt: _a, health: _h, ...rest } = c
    const made = await center.store.create({ ...rest, name: `${c.name}（副本）` })
    changed()
    toast.undoable(`已另存一份「${made.name}」`, async () => { await center.store.remove(made.id); changed() })
  } else if (k === 'download') {
    const h = assetHashOf(c.file?.src ?? c.copy?.src)
    const blob = h ? await fileStoreOf(svc.db).blob(h) : undefined
    if (!blob) { note.value = '本机找不到这个文件'; return }
    downloadBytes(blob, `${c.name}${/\.[a-z0-9]+$/i.exec(c.file?.src ?? c.copy?.src ?? '')?.[0] ?? ''}`)
  } else if (k === 'export') modal.push({ key: 'asset-export', title: '导出素材', component: markRaw(AssetExportPage), variant: 'dialog', width: 520, props: { initial: 'ids', ids: [c.id] } })
  else if (k === 'del') {
    const r = await svc.assetOps.remove([c.id])
    changed()
    toast.undoable(r.builtin ? `已删除「${c.name}」（内置图标可在分类菜单里恢复）` : `已删除「${c.name}」`, async () => { await svc.assetOps.undo(r.undo); changed() })
    modal.done()
  }
}
</script>

<template>
  <div class="as-three as-detail" data-testid="asset-detail" :data-builtin="builtin ? 'true' : undefined">
    <div class="as-three__body">
      <p v-if="!loaded" class="ps-drawer-note" role="status">读取中…</p>
      <template v-else-if="card">
        <div class="as-detail__bar"><MoreMenu label="更多操作" :items="menu" testid="asset-detail-menu" @select="onMenu" /></div>
        <div class="as-edit__top">
          <button class="as-edit__pic" type="button" aria-label="看大图" data-testid="asset-detail-pic" @click="viewBig"><AssetPic v-if="picUrl" :url="picUrl" shape="square" :tint="builtin" :alt="name" /><Icon v-else name="image" :size="26" /></button>
          <div class="as-edit__meta">
            <label class="as-edit__name"><span>名字</span><input v-model="name" type="text" maxlength="80" :disabled="readOnly" data-testid="asset-detail-name" @change="rename" @keydown.enter="($event.target as HTMLInputElement).blur()"></label>
            <p class="as-edit__src" data-testid="asset-detail-source">来源：{{ sourceText }}<a v-if="author?.url" :href="author.url" target="_blank" rel="noopener" title="作者主页"> ↗</a></p>
            <p class="as-edit__src">格式：{{ formatOf(card.format as FormatId).label }}{{ card.file ? ` · ${kb(card.file.size)}` : '' }}</p>
            <p v-if="card.createdAt" class="as-edit__src">加入：{{ new Date(card.createdAt).toLocaleDateString('zh-CN') }}</p>
          </div>
        </div>
        <p v-if="lost" class="as-edit__error" role="alert" data-testid="asset-detail-lost">本机找不到这个文件。素材卡还在，可以用「⋯ → 替换文件…」补上。</p>
        <div v-if="online" class="as-edit__online" data-testid="asset-detail-online">
          <p v-if="card.source.kind === 'online'" class="as-edit__src">网址&emsp;<span class="as-edit__url">{{ urlText }}</span></p>
          <p class="as-edit__src" data-testid="asset-detail-health"><span class="as-edit__dot" :data-ok="card.health?.ok === false ? 'bad' : card.health?.ok ? 'ok' : 'idle'" />状态&emsp;{{ healthText }}</p>
          <p v-if="tempLink" class="as-edit__hint">这是临时链接，不能长期保存；能取到时请点「保存为本地」。</p>
          <span class="as-edit__dupbtn"><button class="trpg-btn trpg-btn--small" type="button" :disabled="busy || readOnly" data-testid="asset-detail-refetch" @click="refetch">重新获取</button><button v-if="card.source.kind === 'online'" class="trpg-btn trpg-btn--small" type="button" :disabled="busy || readOnly" @click="changeUrl">换网址…</button><button class="trpg-btn trpg-btn--small" type="button" :disabled="busy || readOnly" @click="saveLocal">保存为本地</button></span>
        </div>
        <p v-if="note" class="as-edit__error" role="alert">{{ note }}</p>
        <p v-if="error" class="as-edit__error" role="alert" data-testid="asset-detail-error">{{ error }}</p>
        <p v-if="!builtin" class="as-edit__where"><span>用在</span><button class="mn-link" type="button" data-testid="asset-detail-usage" @click="openUsage">这份文件用在哪 ▸</button></p>
        <div class="as-edit__uses">
          <header class="as-edit__ushead"><strong>用途</strong><MoreMenu v-if="addable.length && !readOnly" label="加用途" text="＋ 加用途" :items="addable" testid="asset-detail-adduse" @select="addUse" /></header>
          <p v-if="!card.uses.length" class="as-edit__hint">还没选用途。可以随时加。</p>
          <UseBlock
v-for="u in card.uses" :key="u.use" :use="u.use" :category="svc.assetCatalog.canon(u.category)" :settings="u.settings" :categories="nodes[u.use] ?? []" :preview-url="picUrl" :monochrome="mono" :read-only="readOnly" :no-remove="builtin"
            @category="(cid: string | null) => setCategory(u.use, cid)" @settings="(s: Record<string, unknown>) => setSettings(u.use, s)" @adjust="adjust(u)" @remove="removeUse(u.use)" @create-category="openCreate(u.use)" />
        </div>
      </template>
      <p v-else class="as-edit__error" role="alert">{{ error }}</p>
    </div>
    <input ref="fileInput" type="file" hidden accept="image/*,video/*,audio/*,.svg,.pdf,.glb" data-testid="asset-detail-replace-file" @change="onReplace">
  </div>
</template>
