<script setup lang="ts">
// 统一「存入确认页」（设计 §R11）：本地添加（选文件 / 网址 / 拖入）、从资料库导入第 2 页、条目页「存到我的素材…」、本战役在用「存到我的素材…」共用。
//   写入全走后端 AssetTargets（预览 → 校验 → 写入）：默认落点依次 = 你明确选的 → 当前所在分类 → 资料库登记建议 → 未分类。
//   一张 = 极简态（缩略图 + 名字 + 用途与分类 + 取景），多张 = 清单态（统一设置 + 逐行 [改]）。三段固定骨架：标题 / 正文自己滚到底 / 底部双键。
//   目标中途被删：该项不写、草稿保留、行内红字提示重选；重复的默认跳过；取消 = 零写入；写失败窗口不关，再点只重试没成功的。
import { computed, markRaw, onMounted, ref, shallowRef, watch } from 'vue'
import type { CategoryNode } from '../../core/assets/registry/categories'
import { activeUses, useDef, type UseId } from '../../core/assets/registry/uses'
import type { AddContext, CommitItemResult, DraftItem, PreviewItem } from '../../core/assets/target'
import type { AssetCard } from '../../core/assets/records'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import Segmented from '../kit/Segmented.vue'
import AssetCropPage from './AssetCropPage.vue'
import AssetDetailPage from './AssetDetailPage.vue'
import AssetPic from './AssetPic.vue'
import CategoryFormPage from './CategoryFormPage.vue'
import CategoryPicker from './CategoryPicker.vue'
import UseBlock from './UseBlock.vue'
import { useAssetDisplay } from './display'
import { kb } from './format'

const props = defineProps<{
  items: DraftItem[]
  ctx: AddContext
  /** 选择器里「导入并使用」：主按钮换字，存好后交回卡。 */
  useAfter?: boolean
  readOnly?: boolean
  onSaved: (cards: AssetCard[]) => void
}>()
const app = useAppStore()
const modal = useModalStore()
const toast = useToastStore()
const svc = app.svc()
const targets = svc.assetTargets

const rows = ref(props.items.map((it) => ({ ...it })))
const names = ref<Record<string, string>>(Object.fromEntries(props.items.map((i) => [i.id, i.name])))
/** 统一设置：用哪些用途；每个用途的分类 = 自动（按资料 / 当前所在）或指定。 */
const uses = ref<UseId[]>([])
const catMode = ref<Record<string, 'auto' | 'pick'>>({})
const catPick = ref<Record<string, string | null>>({})
/** 单张里调过的设置（取景等）。 */
const settings = ref<Record<string, Record<string, unknown>>>({})
/** 逐行覆盖（[改]）：这一行自己的用途与分类。 */
const rowUses = ref<Record<string, Array<{ use: UseId; category: string | null | undefined }>>>({})
const openRow = ref<string | null>(null)
const allowDup = ref<Set<string>>(new Set())
const nodes = shallowRef<Record<string, CategoryNode[]>>({})
const preview = ref<PreviewItem[]>([])
const results = ref<Record<string, CommitItemResult>>({})
const err = ref('')
const busy = ref(false)
const loaded = ref(false)
const single = computed(() => rows.value.length === 1)
const addable = computed(() => activeUses().filter((u) => !uses.value.includes(u.id)).map((u) => ({ key: u.id, label: u.label })))

async function loadNodes(): Promise<void> {
  const out: Record<string, CategoryNode[]> = {}
  for (const u of activeUses()) out[u.id] = await svc.assetCatalog.categoryNodes(u.id)
  nodes.value = out
}
/** 现在页面状态 → 要交给后端的草稿。 */
function drafts(): DraftItem[] {
  return rows.value.filter((r) => !results.value[r.id] || results.value[r.id]!.status !== 'saved').map((r): DraftItem => {
    const own = rowUses.value[r.id]
    const list = own ?? uses.value.map((u) => ({ use: u, category: catMode.value[u] === 'pick' ? catPick.value[u] ?? null : undefined }))
    return { ...r, name: names.value[r.id] ?? r.name, uses: list.map((x) => ({ use: x.use, ...(x.category !== undefined ? { category: x.category } : {}), ...(settings.value[`${r.id}:${x.use}`] ? { settings: settings.value[`${r.id}:${x.use}`]! } : {}) })) }
  })
}
async function refresh(): Promise<void> {
  try { preview.value = await targets.preview(drafts(), props.ctx) } catch (e) { err.value = `预览没读出来：${e instanceof Error ? e.message : String(e)}` }
}
onMounted(async () => {
  await loadNodes()
  // 默认用途：从入口来（具体用途 / 节点）= 那个用途；资料库图按作者角色；都没有 = 未定用途（可自己加）
  const first = rows.value[0]
  const given = first?.uses?.map((u) => u.use) ?? targets.usesFor(props.ctx)
  uses.value = [...new Set(given)]
  for (const u of uses.value) { catMode.value[u] = first?.uses?.find((x) => x.use === u)?.category !== undefined ? 'pick' : 'auto'; catPick.value[u] = first?.uses?.find((x) => x.use === u)?.category ?? null }
  // 入口带来的设置（如图块「记住当前尺寸」）先填进去，用户能在这页看到并改
  for (const r of rows.value) for (const x of r.uses ?? []) if (x.settings) settings.value[`${r.id}:${x.use}`] = { ...x.settings }
  await refresh()
  loaded.value = true
})
watch([uses, catMode, catPick, rowUses, names, allowDup], () => void refresh(), { deep: true })

const issuesOf = (id: string) => preview.value.find((p) => p.id === id)?.issues ?? []
const targetText = (id: string): string => (preview.value.find((p) => p.id === id)?.targets ?? []).map((t) => `${useDef(t.use)?.label ?? t.use} › ${t.label}`).join('；') || '未定用途'
const bad = (id: string): boolean => issuesOf(id).some((i) => i.kind === 'format')
const dupOf = (id: string): boolean => issuesOf(id).some((i) => i.kind === 'duplicate') && !allowDup.value.has(id)
const willSave = computed(() => drafts().filter((d) => !bad(d.id) && !dupOf(d.id)))
const canSave = computed(() => !busy.value && !props.readOnly && willSave.value.length > 0)
const mainLabel = computed(() => (props.useAfter ? '导入并使用' : `存入 ${willSave.value.length} 项`))

function addUse(id: string): void { const u = id as UseId; uses.value = [...uses.value, u]; catMode.value[u] = 'auto'; catPick.value[u] = null }
function removeUse(u: UseId): void { uses.value = uses.value.filter((x) => x !== u) }
function openCreate(use: UseId, onCreated: (id: string) => void): void {
  modal.push({ key: `asset-cat-new:${use}`, title: '新建分类', component: markRaw(CategoryFormPage), variant: 'dialog', width: 460, height: 420, props: { mode: 'new', uses: [use], use, onDone: async (r: { id: string }) => { await loadNodes(); onCreated(r.id) } } })
}
function setRowUse(id: string, use: UseId, category: string | null): void {
  const cur = rowUses.value[id] ?? uses.value.map((u) => ({ use: u, category: undefined as string | null | undefined }))
  rowUses.value = { ...rowUses.value, [id]: cur.map((x) => (x.use === use ? { ...x, category } : x)) }
}
const previewOf = (r: DraftItem): { src: string; copy?: string } | null => (r.previewUrl ? { src: r.previewUrl } : r.srcs?.[0] ? { src: r.srcs[0] } : null)
function adjust(r: DraftItem, u: UseId): void {
  const d = useDef(u)!
  const src = previewOf(r)
  if (!src) return
  const key = `${r.id}:${u}`
  const view = settings.value[key]?.view as { x: number; y: number; scale: number } | undefined
  modal.push({ key: `asset-crop:${key}`, title: `调整显示 · 作为${d.label}`, component: markRaw(AssetCropPage), variant: 'dialog', width: 520, props: { source: src, shape: d.shape, ...(view ? { view } : {}), tint: !!(settings.value[key]?.tint) && !!r.monochrome, grid: u === 'token', onApply: (v: unknown) => { settings.value = { ...settings.value, [key]: { ...(settings.value[key] ?? {}), view: v } } } } })
}
const single0 = computed(() => rows.value[0]!)
const display = useAssetDisplay(() => (single.value ? previewOf(single0.value) : null))

async function save(): Promise<void> {
  if (!canSave.value) return
  busy.value = true; err.value = ''
  try {
    const plan = drafts().filter((d) => !bad(d.id))
    const fresh = plan.filter((d) => !allowDup.value.has(d.id))
    const dups = plan.filter((d) => allowDup.value.has(d.id))
    const res = [...(fresh.length ? await targets.commit(fresh, props.ctx) : []), ...(dups.length ? await targets.commit(dups, props.ctx, { allowDuplicate: true }) : [])]
    results.value = { ...results.value, ...Object.fromEntries(res.map((r) => [r.id, r])) }
    const saved = res.flatMap((r) => (r.status === 'saved' && r.card ? [r.card] : []))
    const failed = res.filter((r) => r.status === 'failed' || r.status === 'invalid-target')
    if (saved.length) {
      toast.undoable(`已存入 ${saved.length} 个素材${res.some((r) => r.copyFailed) ? '（有的暂时读不到图，以后可以重新获取）' : ''}`, async () => { for (const c of saved) await svc.assetCenter.store.remove(c.id); props.onSaved([]) })
      props.onSaved(saved)
    }
    if (failed.length) err.value = `有 ${failed.length} 项没有存成：${failed[0]!.why ?? ''}`
    else if (!saved.length && res.every((r) => r.status === 'skipped-duplicate')) err.value = '这些都已经存过了'
    if (!failed.length && (saved.length || res.every((r) => r.status === 'skipped-duplicate'))) { modal.done(); return }
    await refresh()
  } catch (e) { err.value = `没有存成：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
function openExisting(id: string): void {
  const pv = preview.value.find((p) => p.id === id)
  const cardId = pv?.duplicateOf?.[0]
  if (!cardId) return
  modal.push({ key: `asset-detail:${cardId}`, title: '素材', component: markRaw(AssetDetailPage), variant: 'dialog', width: 560, height: 560, props: { id: cardId, readOnly: props.readOnly } })
}
const monoOf = (r: DraftItem): boolean => !!r.monochrome
</script>

<template>
  <div class="as-three as-save" data-testid="asset-save" :data-mode="single ? 'single' : 'multi'">
    <div class="as-three__body">
      <p v-if="err" class="as-edit__error" role="alert" data-testid="asset-save-error">{{ err }}</p>
      <p v-if="!loaded" class="as-edit__hint" role="status">读取中…</p>
      <!-- 单张极简态 -->
      <template v-else-if="single">
        <div class="as-edit__top">
          <span class="as-edit__pic" aria-hidden="true"><AssetPic v-if="display.url.value" :url="display.url.value" shape="square" :alt="names[single0.id] ?? ''" /><Icon v-else name="image" :size="26" /></span>
          <div class="as-edit__meta">
            <label class="as-edit__name"><span>名字</span><input v-model="names[single0.id]" type="text" maxlength="80" :disabled="readOnly" data-testid="asset-save-name"></label>
            <p class="as-edit__src" data-testid="asset-save-source">来源：{{ single0.source.kind === 'library' ? `资料库 · ${single0.source.title ?? single0.name}` : single0.source.kind === 'online' ? `在线网址 · ${single0.source.url}` : single0.source.kind === 'local' ? `本地文件${single0.file?.name ? ` · ${single0.file.name}` : ''}` : '内置' }}{{ single0.file ? ` · ${kb(single0.file.bytes.length)}` : '' }}</p>
          </div>
        </div>
        <p v-for="i in issuesOf(single0.id)" :key="i.kind + (i.use ?? '')" class="as-edit__hint" :class="{ 'is-bad': i.kind === 'format' }" role="alert">{{ i.kind === 'duplicate' ? '' : '⚠ ' }}{{ i.why }}</p>
        <div v-if="dupOf(single0.id)" class="as-edit__dup" role="alert" data-testid="asset-save-dup">
          <p>这张图已经存过了：打开那张卡 / 另建一张</p>
          <span class="as-edit__dupbtn"><button class="trpg-btn trpg-btn--small" type="button" @click="openExisting(single0.id)">打开那张卡</button><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="asset-save-newone" @click="allowDup = new Set([...allowDup, single0.id])">另建一张</button></span>
        </div>
        <div class="as-edit__uses">
          <header class="as-edit__ushead"><strong>用途</strong><MoreMenu v-if="addable.length && !readOnly" label="加用途" text="＋ 加用途" :items="addable" testid="asset-save-adduse" @select="addUse" /></header>
          <p v-if="!uses.length" class="as-edit__hint">还没选用途也可以存；以后随时能加。</p>
          <UseBlock
v-for="u in uses" :key="u" :use="u" :category="(catMode[u] === 'pick' ? catPick[u] : preview[0]?.targets.find((t) => t.use === u)?.category) ?? null" :settings="settings[`${single0.id}:${u}`] ?? {}" :categories="nodes[u] ?? []" :preview-url="display.url.value" :monochrome="monoOf(single0)" :read-only="readOnly"
            @category="(id: string | null) => { catMode[u] = 'pick'; catPick[u] = id }" @settings="(s: Record<string, unknown>) => (settings = { ...settings, [`${single0.id}:${u}`]: s })" @adjust="adjust(single0, u)" @remove="removeUse(u)" @create-category="openCreate(u, (id) => { catMode[u] = 'pick'; catPick[u] = id })" />
        </div>
      </template>
      <!-- 多张清单态 -->
      <template v-else>
        <section class="as-save__common" data-testid="asset-save-common">
          <h4>统一设置</h4>
          <div class="as-field"><span>用途</span>
            <span class="as-save__chips">
              <span v-for="u in uses" :key="u" class="as-chip">{{ useDef(u)?.label }}<button v-if="!readOnly" type="button" :aria-label="`去掉用途 ${useDef(u)?.label}`" @click="removeUse(u)"><Icon name="x" :size="11" /></button></span>
              <MoreMenu v-if="addable.length && !readOnly" label="加用途" text="＋ 加用途" :items="addable" testid="asset-save-adduse" @select="addUse" />
            </span>
          </div>
          <div v-for="u in uses" :key="u" class="as-field"><span>{{ useDef(u)?.label }}分类</span>
            <span class="as-save__cat">
              <Segmented :model-value="catMode[u] ?? 'auto'" label="分类方式" :options="[{ value: 'auto', label: '自动' }, { value: 'pick', label: '指定' }]" @update:model-value="(v?: string) => (catMode[u] = (v as 'auto' | 'pick'))" />
              <CategoryPicker v-if="catMode[u] === 'pick'" :model-value="catPick[u] ?? null" :nodes="nodes[u] ?? []" :can-create="true" :testid="`asset-save-cat-${u}`" @update:model-value="(id: string | null) => (catPick[u] = id)" @create="openCreate(u, (id) => (catPick[u] = id))" />
              <small v-else class="as-edit__hint">按资料自动分类，没有依据就放当前所在分类 / 未分类</small>
            </span>
          </div>
        </section>
        <ul class="as-save__rows" data-testid="asset-save-rows">
          <li v-for="r in rows" :key="r.id" class="as-save__row" :class="{ 'is-off': bad(r.id) || dupOf(r.id), 'is-done': results[r.id]?.status === 'saved' }" :data-testid="`asset-save-row`" :data-id="r.id">
            <div class="as-save__line">
              <span class="as-save__thumb"><AssetPic v-if="previewOf(r)" :url="previewOf(r)!.src" shape="square" :alt="r.name" /><Icon v-else name="image" :size="16" /></span>
              <span class="as-save__name"><b>{{ names[r.id] }}</b>
                <small v-if="results[r.id]?.status === 'saved'">✓ 已存入</small>
                <small v-else-if="bad(r.id)" class="is-bad">⚠ {{ issuesOf(r.id).find((i) => i.kind === 'format')?.why }}</small>
                <small v-else-if="dupOf(r.id)">已经存过了</small>
                <small v-else-if="results[r.id]?.status === 'invalid-target' || results[r.id]?.status === 'failed'" class="is-bad" role="alert">{{ results[r.id]!.why }}</small>
                <small v-else>→ {{ targetText(r.id) }}</small>
              </span>
              <span class="as-save__acts">
                <template v-if="dupOf(r.id)"><button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="openExisting(r.id)">打开那张卡</button><button class="trpg-btn trpg-btn--small" type="button" @click="allowDup = new Set([...allowDup, r.id])">另建一张</button></template>
                <button v-else-if="!bad(r.id) && results[r.id]?.status !== 'saved'" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-expanded="openRow === r.id" data-testid="asset-save-edit" @click="openRow = openRow === r.id ? null : r.id">改</button>
              </span>
            </div>
            <div v-if="openRow === r.id" class="as-save__edit">
              <label class="as-field"><span>名字</span><input v-model="names[r.id]" type="text" maxlength="80"></label>
              <div v-for="u in uses" :key="u" class="as-field"><span>{{ useDef(u)?.label }}分类</span>
                <CategoryPicker :model-value="rowUses[r.id]?.find((x) => x.use === u)?.category ?? preview.find((p) => p.id === r.id)?.targets.find((t) => t.use === u)?.category ?? null" :nodes="nodes[u] ?? []" :can-create="true" @update:model-value="(id: string | null) => setRowUse(r.id, u, id)" @create="openCreate(u, (id) => setRowUse(r.id, u, id))" />
              </div>
            </div>
          </li>
        </ul>
      </template>
    </div>
    <div class="as-three__foot">
      <button class="trpg-btn" type="button" data-testid="asset-save-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canSave" data-testid="asset-save-ok" @click="save">{{ mainLabel }}</button>
    </div>
  </div>
</template>
