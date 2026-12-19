<script setup lang="ts">
// 存到我的素材 / 素材详情基础版（设计 §10.9、§10.14 缺口 1：同一个版式，新建 / 编辑两种状态）。
//   新建：预填名字、用途、分类、这个用途的默认设置，点 [存入] 才写；写失败不关页、原位红字，再点就是重试，只产生一张卡。
//   编辑（选择器里素材小卡 [⋯] → 编辑…）：改动就地生效、不设保存键，每项可撤销（页头 ↶）；两个用途就上下排两块，各自取景互不影响。
//   同一张图已经存过：提示「用已有的 / 另建一张」；两张卡可以重名，只提示不拦。
import { computed, onMounted, ref, shallowRef } from 'vue'
import { defaultCategoryId, mergeCategories, type CategoryNode } from '../../core/assets/registry/categories'
import { activeUses, defaultSettings, useDef, type UseId } from '../../core/assets/registry/uses'
import { formatOf, type FormatId } from '../../core/assets/registry/formats'
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex } from '@noble/hashes/utils.js'
import type { AssetCard, AssetSource, AssetUse } from '../../core/assets/records'
import type { IncomingFile } from '../../core/assets/card-store'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { markRaw } from 'vue'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import { loadCreatureTypes } from '../person/trait-options'
import AssetCropPage from './AssetCropPage.vue'
import AssetPic from './AssetPic.vue'
import UseBlock from './UseBlock.vue'
import { useAssetDisplay } from './display'
import AssetExportPage from './AssetExportPage.vue'
import AssetNamePage from './AssetNamePage.vue'
import AssetUsagePage from './AssetUsagePage.vue'
import { askChoice } from '../kit/choice'
import { askConfirm } from '../kit/confirm'
import { downloadBytes } from '../download'
import { assetHashOf } from '../../core/files/asset-ref'
import type { MenuItem } from '../kit/MoreMenu.vue'

export interface NewDraft {
  name: string
  source: AssetSource
  /** 预览地址候选（资料库图有好几个）。 */
  srcs: string[]
  format?: FormatId
  uses: UseId[]
  monochrome?: boolean
  file?: IncomingFile
  /** 默认分类提示：条目是怪物时它的生物类型值（匹配规则体系的生物类型表就预填「敌人 › 类型」）。 */
  creatureType?: string
  enemy?: boolean
  /** 来源里给人看的出处（条目名 · 图题）；没有就不写。 */
  sourceLabel?: string
}
const props = defineProps<{ cardId?: string; draft?: NewDraft; readOnly?: boolean; onSaved?: (card: AssetCard, existing: boolean) => void; onChanged?: () => void }>()
const app = useAppStore()
const modal = useModalStore()
const toast = useToastStore()
const center = app.svc().assetCenter

const name = ref(props.draft?.name ?? '')
const uses = ref<AssetUse[]>([])
const card = shallowRef<AssetCard | null>(null)
const loaded = ref(false)
const error = ref('')
const busy = ref(false)
const dup = ref<AssetCard[] | null>(null)
const sameName = ref(false)
const history = ref<AssetCard[]>([])
const subs = shallowRef<Array<{ value: string; label: string }>>([])
const nodes = shallowRef<Record<string, CategoryNode[]>>({})
const isNew = computed(() => !props.cardId)
const src = computed(() => (card.value?.file?.src ?? card.value?.copy?.src ?? (card.value?.source.kind === 'online' ? card.value.source.url : card.value?.source.kind === 'library' ? card.value.source.candidates[0] : undefined)) ?? props.draft?.srcs[0] ?? '')
const display = useAssetDisplay(() => (src.value ? { src: card.value?.source.kind === 'online' || card.value?.source.kind === 'library' ? src.value : src.value, ...(card.value?.copy ? { copy: card.value.copy.src } : {}) } : null))
const format = computed<FormatId>(() => (card.value?.format ?? props.draft?.format ?? 'image') as FormatId)
const mono = computed(() => props.draft?.monochrome ?? /\.svg$/i.test(src.value))
const sourceText = computed(() => {
  const s = card.value?.source ?? props.draft?.source
  if (!s) return ''
  const kind = { local: '本地文件', online: '在线网址', library: '资料库', builtin: '内置' }[s.kind]
  return s.kind === 'library' ? `${kind} · ${props.draft?.sourceLabel || s.title || card.value?.name || props.draft?.name || ''}（只存网址）` : s.kind === 'online' ? `${kind} · ${s.url}` : kind
})

async function categoriesFor(use: string): Promise<CategoryNode[]> {
  const d = useDef(use)
  if (!d) return []
  return mergeCategories(use, d.categories, subs.value, await center.store.categoriesOf(use))
}
async function refreshNodes(): Promise<void> {
  const out: Record<string, CategoryNode[]> = {}
  for (const u of uses.value) out[u.use] = await categoriesFor(u.use)
  nodes.value = out
}
/** 新建时的默认分类：条目是怪物 = 敌人（有生物类型表就细到类型）。 */
function defaultCategory(use: string, d: NewDraft): string | null {
  const set = useDef(use)?.categories
  if (set !== 'people' || !d.enemy) return null
  const t = d.creatureType?.toLowerCase()
  const hit = t ? subs.value.find((s) => s.value.toLowerCase() === t) : undefined
  return defaultCategoryId(use, 'enemy', hit?.value)
}
const readOnly = computed(() => props.readOnly)
onMounted(async () => {
  subs.value = await loadCreatureTypes().catch(() => [])
  if (props.cardId) {
    const c = await center.store.get(props.cardId)
    if (c) { card.value = c; name.value = c.name; uses.value = structuredClone(c.uses) } else error.value = '这个素材已经不在了'
  } else if (props.draft) {
    const d = props.draft
    uses.value = d.uses.map((u) => ({ use: u, category: defaultCategory(u, d), settings: defaultSettings(u) }))
    sameName.value = (await center.store.all()).some((c) => c.name === d.name)
  }
  await refreshNodes()
  if (props.cardId) { const h = assetHashOf(card.value?.file?.src); fileThere.value = !h || !!(await app.svc().db.blobs.where(':id').equals(h).primaryKeys()).length }
  loaded.value = true
})

// ── 编辑：就地生效，可撤销
async function commit(next: AssetUse[], nextName = name.value): Promise<void> {
  if (isNew.value || !card.value) { uses.value = next; return }
  const before = card.value
  try {
    card.value = await center.store.update(before.id, (c) => ({ ...c, name: nextName.trim() || c.name, uses: next }))
    history.value = [...history.value, before]
    uses.value = structuredClone(card.value.uses)
    error.value = ''
    props.onChanged?.()
  } catch (e) { error.value = `没有改成：${e instanceof Error ? e.message : String(e)}` }
}
async function undo(): Promise<void> {
  const prev = history.value[history.value.length - 1]
  if (!prev || !card.value) return
  history.value = history.value.slice(0, -1)
  const restored = await center.store.update(prev.id, () => ({ ...prev }))
  card.value = restored; name.value = restored.name; uses.value = structuredClone(restored.uses)
  props.onChanged?.()
}
const setUse = (i: number, patch: Partial<AssetUse>): Promise<void> => commit(uses.value.map((u, j) => (j === i ? { ...u, ...patch } : u)))
const addable = computed(() => activeUses().filter((u) => !uses.value.some((x) => x.use === u.id)).map((u) => ({ key: u.id, label: u.label })))
async function addUse(id: string): Promise<void> { await commit([...uses.value, { use: id, category: null, settings: defaultSettings(id as UseId) }]); await refreshNodes() }
async function removeUse(i: number): Promise<void> { await commit(uses.value.filter((_, j) => j !== i)) }
function adjust(i: number): void {
  const u = uses.value[i]!
  const d = useDef(u.use)!
  const view = u.settings.view as { x: number; y: number; scale: number } | undefined
  modal.push({ key: `asset-crop:${u.use}`, title: `调整「${name.value || '素材'}」作为${d.label}的显示`, component: markRaw(AssetCropPage), variant: 'dialog', width: 520, props: {
    source: { src: src.value, ...(card.value?.copy ? { copy: card.value.copy.src } : {}) }, shape: d.shape, ...(view ? { view } : {}), tint: !!u.settings.tint, grid: u.use === 'token',
    onApply: (v: { x: number; y: number; scale: number }) => void setUse(i, { settings: { ...u.settings, view: v } }),
  } })
}
function viewBig(): void {
  void import('./AssetViewPage.vue').then((m) => modal.push({ key: 'asset-view', title: name.value || '素材', component: markRaw(m.default), variant: 'dialog', width: 560, props: { source: { src: src.value, ...(card.value?.copy ? { copy: card.value.copy.src } : {}) }, name: name.value, format: format.value } }))
}

// ── 新建：存入
async function save(force = false): Promise<void> {
  if (busy.value || !props.draft) return
  const d = props.draft
  busy.value = true; error.value = ''
  try {
    if (!force) {
      const hash = d.file ? bytesToHex(sha256(d.file.bytes)) : undefined
      const found = await center.findSaved(d.source, hash)
      if (found.length) { dup.value = found; return }
    }
    const { card: made, copyFailed } = await center.saveToMine({ name: name.value, source: d.source, uses: uses.value, ...(d.file ? { file: d.file } : {}), ...(d.format ? { format: d.format } : {}) })
    props.onSaved?.(made, false)
    toast.undoable(`已存到我的素材「${made.name}」${copyFailed ? '（暂时读不到图，以后可以重新获取）' : ''}`, async () => { await center.store.remove(made.id); props.onChanged?.() })
    modal.done()
  } catch (e) { error.value = `没有存成：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
function useExisting(): void { if (dup.value?.[0]) { props.onSaved?.(dup.value[0], true); modal.done() } }

// ── 管理（设计 §11.2 / §11.4）：在线素材恢复、替换文件、另存、下载、导出、删除、用在哪
const rec = app.svc().assetRecovery
const fileInput = ref<HTMLInputElement | null>(null)
const note = ref('')
const online = computed(() => card.value?.source.kind === 'online' || card.value?.source.kind === 'library')
const lost = computed(() => !!card.value && (card.value.source.kind === 'local' || card.value.source.kind === 'builtin') && !!card.value.file && !fileThere.value)
const fileThere = ref(true)
const healthText = computed(() => {
  const h = card.value?.health
  const when = (t: number): string => new Date(t).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  if (!h) return card.value?.copy ? '有离线副本 · 还没有检查过网址' : '还没有取过'
  return h.ok ? `能打开 · 上次取到 ${when(h.at)}` : `读不到（${h.why ?? '网址打不开'}）· ${card.value?.copy ? '继续用离线副本' : '没有离线副本'} · ${when(h.at)}`
})
const urlText = computed(() => (card.value?.source.kind === 'online' ? card.value.source.url : ''))
const tempLink = computed(() => !!card.value && online.value && /X-Amz-|Signature=|token=/i.test(urlText.value))
async function reloadCard(): Promise<void> {
  if (!props.cardId) return
  const c = await center.store.get(props.cardId)
  if (c) { card.value = c; name.value = c.name; uses.value = structuredClone(c.uses) }
  const h = assetHashOf(c?.file?.src)
  fileThere.value = !h || !!(await app.svc().db.blobs.where(':id').equals(h).primaryKeys()).length
  props.onChanged?.()
}
async function runRecover(say: string, run: () => Promise<{ ok: true } | { ok: false; why: string; keptCopy?: boolean }>): Promise<void> {
  if (busy.value) return
  busy.value = true; note.value = ''
  try {
    const r = await run()
    await reloadCard()
    if (r.ok) toast.success(say)
    else note.value = r.keptCopy ? `还是读不到（${r.why}），继续用离线副本` : r.why
  } catch (e) { note.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
const refetch = (): Promise<void> => runRecover('已重新获取', () => rec.refetch(props.cardId!))
async function changeUrl(): Promise<void> {
  const v = await askChoice<string | null>({ key: `asset-url:${Date.now()}`, title: '换网址', component: markRaw(AssetNamePage), props: (answer) => ({ label: '新网址', initial: urlText.value, hint: '先试着取一次，取到才换；取不到什么都不改。', maxlength: 2000, confirmLabel: '试取并更换', onAnswer: answer }) }, null)
  if (v) await runRecover('已换网址', () => rec.changeUrl(props.cardId!, v))
}
async function saveLocal(): Promise<void> {
  if (!(await askConfirm({ title: '保存为本地', message: '以后不再跟着网址更新，按现在的内容存一份到本机，来源变成「本地文件」。', confirmLabel: '保存为本地' }))) return
  await runRecover('已保存为本地', () => rec.saveAsLocal(props.cardId!))
}
async function onReplace(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  ;(e.target as HTMLInputElement).value = ''
  if (!f || !props.cardId) return
  if (!(await askConfirm({ title: '替换文件', message: `名字、用途、设置都保留，只换成「${f.name}」。已经用了旧图的地方（地图、存档里）不会跟着换。`, confirmLabel: '替换' }))) return
  const bytes = new Uint8Array(await f.arrayBuffer())
  await runRecover('已替换文件', () => rec.replaceFile(props.cardId!, { bytes, name: f.name, mime: f.type }))
}
const menu = computed<MenuItem[]>(() => {
  const off = readOnly.value ? { disabled: true, reason: '这个窗口只能查看，不能修改' } : {}
  return [
    { key: 'replace', label: '替换文件…', ...off }, { key: 'dup', label: '另存一份', ...off },
    ...(card.value?.file || card.value?.copy ? [{ key: 'download', label: '下载原始文件' }] : []),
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
    props.onChanged?.()
    toast.undoable(`已另存一份「${made.name}」`, async () => { await center.store.remove(made.id); props.onChanged?.() })
  } else if (k === 'download') {
    const h = assetHashOf(c.file?.src ?? c.copy?.src)
    const blob = h ? await app.svc().db.blobs.get(h) : undefined
    if (!blob) { note.value = '本机找不到这个文件'; return }
    downloadBytes(blob.bytes, `${c.name}${/\.[a-z0-9]+$/i.exec(c.file?.src ?? c.copy?.src ?? '')?.[0] ?? ''}`)
  } else if (k === 'export') modal.push({ key: 'asset-export', title: '导出素材', component: markRaw(AssetExportPage), variant: 'dialog', width: 520, props: { initial: 'ids', ids: [c.id] } })
  else if (k === 'del') {
    const gone = await center.store.remove(c.id)
    await center.recent.forgetCard(c.id)
    props.onChanged?.()
    if (gone) toast.undoable(`已删除「${gone.name}」`, async () => { await center.store.restore(gone); props.onChanged?.() })
    modal.done()
  }
}
function openUsage(): void { if (props.cardId) modal.push({ key: `asset-usage:${props.cardId}`, title: `「${name.value}」用在哪`, component: markRaw(AssetUsagePage), variant: 'dialog', width: 560, props: { cardId: props.cardId, readOnly: readOnly.value } }) }

const title = computed(() => (isNew.value ? '存到我的素材' : name.value || '素材'))
</script>

<template>
  <div class="as-edit" data-testid="asset-edit" :data-mode="isNew ? 'new' : 'edit'">
    <div v-if="!isNew" class="as-edit__bar">
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="!history.length" data-testid="asset-edit-undo" @click="undo"><Icon name="arrow-counter-clockwise" :size="14" />撤销</button>
      <MoreMenu label="更多操作" :items="menu" testid="asset-edit-menu" @select="onMenu" />
    </div>
    <p v-if="!loaded" class="ps-drawer-note">读取中…</p>
    <template v-else-if="isNew || card">
      <div class="as-edit__top">
        <button class="as-edit__pic" type="button" aria-label="看大图" data-testid="asset-edit-pic" @click="viewBig"><AssetPic v-if="display.url.value" :url="display.url.value" shape="square" :alt="name" /><Icon v-else name="image" :size="28" /></button>
        <div class="as-edit__meta">
          <label class="as-edit__name"><span>名字</span><input v-model="name" type="text" maxlength="80" :disabled="readOnly" data-testid="asset-edit-name" @change="!isNew && commit(uses)"></label>
          <small v-if="sameName && isNew" class="as-edit__hint" data-testid="asset-edit-samename">已经有同名的素材「{{ name }}」</small>
          <p class="as-edit__src" data-testid="asset-edit-source">来源：{{ sourceText }}</p>
          <p class="as-edit__src">格式：{{ formatOf(format).label }}{{ card?.file ? ` · ${card.file.size < 1024 ? '不到 1' : Math.round(card.file.size / 1024)} KB` : '' }}</p>
        </div>
      </div>
      <p v-if="lost" class="as-edit__error" role="alert" data-testid="asset-edit-lost">本机找不到这个文件。素材卡还在，可以用「⋯ → 替换文件…」补上。</p>
      <div v-if="!isNew && online" class="as-edit__online" data-testid="asset-edit-online">
        <p v-if="card?.source.kind === 'online'" class="as-edit__src">网址&emsp;<span class="as-edit__url" data-testid="asset-edit-url">{{ urlText }}</span></p>
        <p class="as-edit__src" data-testid="asset-edit-health"><span class="as-edit__dot" :data-ok="card?.health?.ok === false ? 'bad' : card?.health?.ok ? 'ok' : 'idle'" />状态&emsp;{{ healthText }}</p>
        <p v-if="tempLink" class="as-edit__hint">这是临时链接，不能长期保存；能取到时请点「保存为本地」。</p>
        <span class="as-edit__dupbtn"><button class="trpg-btn trpg-btn--small" type="button" :disabled="busy" data-testid="asset-edit-refetch" @click="refetch">重新获取</button><button v-if="card?.source.kind === 'online'" class="trpg-btn trpg-btn--small" type="button" :disabled="busy || readOnly" :title="readOnly ? '这个窗口只能查看，不能修改' : ''" data-testid="asset-edit-changeurl" @click="changeUrl">换网址…</button><button class="trpg-btn trpg-btn--small" type="button" :disabled="busy || readOnly" :title="readOnly ? '这个窗口只能查看，不能修改' : ''" data-testid="asset-edit-tolocal" @click="saveLocal">保存为本地</button></span>
      </div>
      <p v-if="note" class="as-edit__error" role="alert" data-testid="asset-edit-note">{{ note }}</p>
      <p v-if="!isNew" class="as-edit__where"><span>用在</span><button class="mn-link" type="button" data-testid="asset-edit-usage" @click="openUsage">这份文件用在哪 ▸</button></p>
      <div class="as-edit__uses">
        <header class="as-edit__ushead">
<strong>用途</strong>
          <MoreMenu v-if="addable.length && !readOnly" label="加用途" text="＋ 加用途" :items="addable" testid="asset-edit-adduse" @select="addUse" />
        </header>
        <p v-if="!uses.length" class="as-edit__hint">还没选用途也可以存；以后随时能加。</p>
        <UseBlock
v-for="(u, i) in uses" :key="u.use" :use="u.use" :category="u.category" :settings="u.settings" :categories="nodes[u.use] ?? []" :preview-url="display.url.value" :monochrome="mono" :read-only="readOnly"
          @category="(id: string | null) => setUse(i, { category: id })" @settings="(s: Record<string, unknown>) => setUse(i, { settings: s })" @adjust="adjust(i)" @remove="removeUse(i)" />
      </div>
      <div v-if="dup" class="as-edit__dup" role="alert" data-testid="asset-edit-dup">
        <p>这张图已经存过了（「{{ dup[0]!.name }}」）：用已有的 / 另建一张</p>
        <span class="as-edit__dupbtn"><button class="trpg-btn trpg-btn--small" type="button" data-testid="asset-edit-use-existing" @click="useExisting">用已有的</button><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="asset-edit-make-another" @click="dup = null; void save(true)">另建一张</button></span>
      </div>
      <p v-if="error" class="as-edit__error" role="alert" data-testid="asset-edit-error">{{ error }}</p>
      <div v-if="isNew" class="ps-drawer-actions">
        <button class="trpg-btn" type="button" data-testid="asset-edit-cancel" @click="modal.done()">取消</button>
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || readOnly || !!dup" data-testid="asset-edit-save" @click="save()">存入</button>
      </div>
    </template>
    <p v-else class="as-edit__error" role="alert">{{ error }}</p>
    <input ref="fileInput" type="file" hidden accept="image/*,video/*,audio/*,.svg,.pdf,.glb" data-testid="asset-edit-replace-file" @change="onReplace">
    <span class="as-edit__title" hidden>{{ title }}</span>
  </div>
</template>
