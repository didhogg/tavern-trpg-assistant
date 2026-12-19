<script setup lang="ts">
// 素材选择器 A02（设计 §9.5.3 / §10.6 / §10.14）：别处按用途取素材的唯一入口。用途由调用处锁定，不能切。
//   四个区：快捷（最近用过 / 本战役在用）、我的素材（这个用途的分类树）、资料库（只读，点开才读那一本）、内置（只读）。
//   资料库、内置选中后 [使用] 直接用，不用先存进我的素材；勾「同时存到我的素材」才另存一张卡。
//   取不到图：在底部原位展开提示 [换一张] [仍然使用]；头像类（选完先取景）只给 [换一张]。同一个弹窗里的页：取景框是下一页。
import { computed, markRaw, onMounted, ref } from 'vue'
import type { Picked } from '../../core/assets/center'
import type { AssetCard } from '../../core/assets/records'
import type { UseId } from '../../core/assets/registry/uses'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { ROLE_LABEL } from '../../library/entry-images'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import SelectField from '../kit/SelectField.vue'
import { loadCreatureTypes } from '../person/trait-options'
import AssetCropPage from './AssetCropPage.vue'
import AssetEditPage from './AssetEditPage.vue'
import AssetTile from './AssetTile.vue'
import AssetViewPage from './AssetViewPage.vue'
import type { Tile } from './tiles'
import { PAGE, usePicker, type CampaignUse, type SectionKey } from './use-picker'

const props = defineProps<{ use: UseId; onPick: (picked: Picked) => void; inCampaign?: () => CampaignUse[]; readOnly?: boolean; /** 写入失败时红字的开头（图标没换成 / 没有用上）。 */ failPrefix?: string }>()
const modal = useModalStore()
const toast = useToastStore()
const p = usePicker(props.use, { ...(props.inCampaign ? { inCampaign: props.inCampaign } : {}), subCategories: loadCreatureTypes })
const myDepth = modal.depth
const selected = ref<Tile | null>(null)
const alsoSave = ref(false)
const busy = ref(false)
const warn = ref<string | null>(null)
const msg = ref('')
const showUrl = ref(false)
const urlText = ref('')
const fileInput = ref<HTMLInputElement | null>(null)
onMounted(() => void p.start())

const shown = computed(() => p.tiles.value.slice(0, p.limit.value))
const more = computed(() => p.tiles.value.length > p.limit.value)
const useLabel = computed(() => p.def.label)
const canUse = computed(() => !!selected.value && !selected.value.disabled && !busy.value)
const reason = computed(() => selected.value?.disabled ?? '')
const sectionName = computed(() => ({ recent: '最近用过', campaign: '本战役在用', mine: '我的素材', library: '资料库', builtin: '内置' }[p.section.value]))
const searchScope = computed(() => (p.section.value === 'library' ? '在资料库里搜条目名或图片标题' : p.section.value === 'builtin' ? '在内置里搜（英文名或标签）' : `在「${sectionName.value}」里搜名字`))

function go(s: SectionKey): void { selected.value = null; warn.value = null; p.section.value = s; if (s === 'library') void p.loadLibraryTree(); if (s === 'builtin') void import('../../core/assets/builtin/phosphor').then((m) => m.loadPhosphor()).then((c) => { p.phosphor.value = c }) }
function pickCategory(c: string | null | 'all'): void { selected.value = null; p.section.value = 'mine'; p.sub.category = c }
async function openBook(prop: string): Promise<void> { go('library'); await p.loadBooks(prop) }
function pickBook(source: string): void { selected.value = null; p.sub.libBook = source }
function pickBuiltinCat(c: string): void { selected.value = null; p.section.value = 'builtin'; p.sub.builtinCat = c }

const leave = (): void => { while (modal.isOpen && modal.depth >= myDepth) modal.pop() }

async function doUse(tile: Tile | null = selected.value, allowUnreachable = false): Promise<void> {
  if (!tile || tile.disabled || busy.value) return
  busy.value = true; msg.value = ''
  try {
    const r = await p.center.pick(props.use, tile.input, { allowUnreachable })
    if (!r.ok) {
      if (r.state === 'unreachable') { warn.value = r.why; return }
      msg.value = r.why; if (r.state === 'missing') void p.load(); return
    }
    warn.value = null
    if (alsoSave.value && tile.input.kind !== 'card') {
      const src = sourceOf(tile)
      if (src) await p.center.saveToMine({ name: r.picked.name, source: src, uses: [{ use: props.use, category: null, settings: r.picked.settings }], ...(r.picked.format ? { format: r.picked.format } : {}) }).catch((e: unknown) => { msg.value = `没有存到我的素材：${e instanceof Error ? e.message : String(e)}` })
    }
    finish(r.picked)
  } catch (e) { msg.value = `${props.failPrefix ?? '没有用上'}：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
function sourceOf(t: Tile) {
  const i = t.input
  if (i.kind === 'library') return { kind: 'library' as const, set: i.set, prop: i.prop, entry: i.entry, href: i.href, role: i.role, candidates: i.candidates, ...(i.title ? { title: i.title } : {}), ...(i.credit ? { credit: i.credit } : {}) }
  if (i.kind === 'url') return { kind: 'online' as const, url: i.url }
  return null
}
function finish(picked: Picked): void {
  if (p.def.cropFirst && !picked.unreachable) {
    modal.push({ key: 'asset-crop', title: `调整显示 · 作为${useLabel.value}`, component: markRaw(AssetCropPage), variant: 'dialog', width: 520, props: {
      source: { src: picked.src, ...(picked.copy ? { copy: picked.copy } : {}) }, shape: p.def.shape,
      onApply: (view: { x: number; y: number; scale: number }) => { try { props.onPick({ ...picked, settings: { ...picked.settings, view } }); queueMicrotask(leave) } catch (e) { msg.value = `${props.failPrefix ?? '没有用上'}：${e instanceof Error ? e.message : String(e)}` } },
    } })
    return
  }
  props.onPick(picked)
  leave()
}
function swap(): void { warn.value = null; selected.value = null }

// ── 添加：本机文件 / 贴网址（直接使用；勾了「同时存到我的素材」才建卡）
function chooseFile(): void { fileInput.value?.click() }
async function onFile(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  ;(e.target as HTMLInputElement).value = ''
  if (!f) return
  busy.value = true; msg.value = ''
  try {
    const bytes = new Uint8Array(await f.arrayBuffer())
    const r = await p.center.pick(props.use, { kind: 'file', file: { bytes, name: f.name, mime: f.type } })
    if (!r.ok) { msg.value = r.why; return }
    if (alsoSave.value) await p.center.saveToMine({ name: r.picked.name, source: { kind: 'local', fileName: f.name }, uses: [{ use: props.use, category: null, settings: r.picked.settings }], file: { bytes, name: f.name, mime: f.type } })
    finish(r.picked)
  } catch (err) { msg.value = err instanceof Error ? err.message : String(err) } finally { busy.value = false }
}
async function onUrl(): Promise<void> {
  const url = urlText.value.trim()
  if (!url) return
  selected.value = { key: 'url', name: url, srcs: [url], input: { kind: 'url', url } }
  showUrl.value = false
  await doUse(selected.value)
}
const addItems: MenuItem[] = [{ key: 'file', label: '本机文件…' }, { key: 'url', label: '贴网址…' }]
function onAdd(k: string): void { if (k === 'file') chooseFile(); else { showUrl.value = true } }

// ── 我的素材小卡 ⋯：编辑 / 看大图 / 删除
const menuFor = (t: Tile): MenuItem[] => (t.card ? [{ key: 'edit', label: '编辑…' }, { key: 'view', label: '看大图' }, ...(props.readOnly ? [] : [{ key: 'del', label: '删除…', danger: true, sep: true }])] : [{ key: 'view', label: '看大图' }])
async function onTileMenu(t: Tile, k: string): Promise<void> {
  const c: AssetCard | undefined = t.card
  if (k === 'edit' && c) modal.push({ key: `asset-edit:${c.id}`, title: c.name, component: markRaw(AssetEditPage), variant: 'dialog', width: 560, props: { cardId: c.id, readOnly: props.readOnly, onChanged: () => void p.load() }, onLeave: () => void p.load() })
  else if (k === 'view') modal.push({ key: 'asset-view', title: t.name, component: markRaw(AssetViewPage), variant: 'dialog', width: 560, props: { source: { src: t.srcs[0] ?? t.card?.file?.src ?? '', ...(t.copy ? { copy: t.copy } : {}) }, name: t.name, ...(c ? { format: c.format } : {}) } })
  else if (k === 'del' && c) {
    const gone = await p.center.store.remove(c.id)
    await p.center.recent.forgetCard(c.id)
    if (selected.value?.key === t.key) selected.value = null
    await p.load()
    if (gone) toast.undoable(`已删除「${gone.name}」`, async () => { await p.center.store.restore(gone); await p.load() })
  }
}
</script>

<template>
  <div class="as-pick" data-testid="asset-picker">
    <p class="as-pick__use">用途：<strong>{{ useLabel }}</strong><small>（由调用处决定，不能切）</small></p>
    <!-- 窄屏：左栏收成下拉 -->
    <div class="as-pick__narrow">
      <SelectField :model-value="p.section.value" label="来源分区" :options="[{ value: 'recent', label: '最近用过' }, ...(p.hasCampaign ? [{ value: 'campaign', label: '本战役在用' }] : []), { value: 'mine', label: '我的素材' }, { value: 'library', label: '资料库' }, { value: 'builtin', label: '内置' }]" @update:model-value="(v?: string) => v && go(v as SectionKey)" />
      <SelectField v-if="p.section.value === 'mine'" :model-value="String(p.sub.category ?? '__none')" label="分类" :options="[{ value: 'all', label: '全部' }, { value: '__none', label: '未分类' }, ...p.cats.value.filter((c) => !c.hidden).map((c) => ({ value: c.id, label: c.parent ? `\u00a0\u00a0› ${c.name}` : c.name }))]" @update:model-value="(v?: string) => pickCategory(v === 'all' ? 'all' : v === '__none' ? null : (v ?? 'all'))" />
      <template v-if="p.section.value === 'library'">
        <SelectField :model-value="p.sub.libProp || '__'" label="条目类别" :options="[{ value: '__', label: '选类别…' }, ...p.libCats.value.map((c) => ({ value: c.prop, label: c.name }))]" @update:model-value="(v?: string) => v && v !== '__' && openBook(v)" />
        <SelectField v-if="p.libBooks.value.length" :model-value="p.sub.libBook || '__'" label="书" :options="[{ value: '__', label: '选书…' }, ...p.libBooks.value.map((b) => ({ value: b.source, label: `${b.name}（${b.count}）` }))]" @update:model-value="(v?: string) => v && v !== '__' && pickBook(v)" />
      </template>
      <SelectField v-if="p.section.value === 'builtin' && p.phosphor.value" :model-value="p.sub.builtinCat || '__'" label="内置分类" :options="[{ value: '__', label: '全部' }, ...p.phosphor.value.categories.map((c) => ({ value: c.id, label: `${c.label}（${c.count}）` }))]" @update:model-value="(v?: string) => pickBuiltinCat(v === '__' ? '' : (v ?? ''))" />
    </div>
    <div class="as-pick__main">
      <nav class="as-pick__rail" aria-label="素材来源">
        <h4>快捷</h4>
        <button class="as-pick__sec" :class="{ 'as-pick__sec--on': p.section.value === 'recent' }" type="button" data-testid="picker-section-recent" @click="go('recent')"><Icon name="hourglass" :size="14" />最近用过<small>{{ p.counts.value.recent }}</small></button>
        <button v-if="p.hasCampaign" class="as-pick__sec" :class="{ 'as-pick__sec--on': p.section.value === 'campaign' }" type="button" data-testid="picker-section-campaign" @click="go('campaign')"><Icon name="bookmark" :size="14" />本战役在用<small>{{ p.counts.value.campaign }}</small></button>
        <h4>我的素材</h4>
        <button class="as-pick__sec" :class="{ 'as-pick__sec--on': p.section.value === 'mine' && p.sub.category === 'all' }" type="button" data-testid="picker-section-mine" @click="pickCategory('all')">全部</button>
        <button class="as-pick__sec" :class="{ 'as-pick__sec--on': p.section.value === 'mine' && p.sub.category === null }" type="button" data-testid="picker-cat-none" @click="pickCategory(null)">未分类</button>
        <button v-for="c in p.cats.value.filter((x) => !x.hidden)" :key="c.id" class="as-pick__sec" :class="{ 'as-pick__sec--on': p.section.value === 'mine' && p.sub.category === c.id, 'as-pick__sec--sub': !!c.parent }" type="button" :data-testid="`picker-cat-${c.id}`" @click="pickCategory(c.id)">{{ c.name }}</button>
        <h4>资料库（只读）</h4>
        <button class="as-pick__sec" :class="{ 'as-pick__sec--on': p.section.value === 'library' }" type="button" data-testid="picker-section-library" @click="go('library')"><Icon name="books" :size="14" />资料库图片</button>
        <template v-if="p.section.value === 'library'">
          <template v-for="c in p.libCats.value" :key="c.prop">
            <button class="as-pick__sec as-pick__sec--sub" :class="{ 'as-pick__sec--on': p.sub.libProp === c.prop }" type="button" :data-testid="`picker-lib-${c.prop}`" @click="openBook(c.prop)">{{ c.name }}</button>
            <button v-for="b in (p.sub.libProp === c.prop ? p.libBooks.value : [])" :key="b.source" class="as-pick__sec as-pick__sec--sub2" :class="{ 'as-pick__sec--on': p.sub.libBook === b.source, 'as-pick__sec--off': !b.open }" type="button" :data-testid="`picker-book-${b.source}`" @click="pickBook(b.source)">{{ b.name }}<small>{{ b.count }}</small></button>
          </template>
        </template>
        <h4>内置（只读）</h4>
        <button class="as-pick__sec" :class="{ 'as-pick__sec--on': p.section.value === 'builtin' && !p.sub.builtinCat }" type="button" data-testid="picker-section-builtin" @click="go('builtin'); p.sub.builtinCat = ''"><Icon name="squares-four" :size="14" />图标</button>
        <template v-if="p.section.value === 'builtin' && p.phosphor.value"><button v-for="c in p.phosphor.value.categories" :key="c.id" class="as-pick__sec as-pick__sec--sub" :class="{ 'as-pick__sec--on': p.sub.builtinCat === c.id }" type="button" :data-testid="`picker-bcat-${c.id}`" @click="pickBuiltinCat(c.id)">{{ c.label }}<small>{{ c.count }}</small></button></template>
      </nav>
      <section class="as-pick__pane">
        <div class="as-pick__tools">
          <label class="as-pick__search"><Icon name="magnifying-glass" :size="14" /><input v-model="p.query.value" type="search" :placeholder="searchScope" :aria-label="searchScope" data-testid="picker-search"></label>
          <div v-if="p.section.value === 'library' && p.roles.value.length > 1" class="as-pick__roles" role="group" aria-label="图的角色">
            <button type="button" class="as-pick__chip" :class="{ 'as-pick__chip--on': p.role.value === 'all' }" @click="p.role.value = 'all'">全部</button>
            <button v-for="r in p.roles.value" :key="r" type="button" class="as-pick__chip" :class="{ 'as-pick__chip--on': p.role.value === r }" :data-testid="`picker-role-${r}`" @click="p.role.value = r">{{ ROLE_LABEL[r] }}</button>
          </div>
        </div>
        <p v-if="p.error.value" class="as-pick__err" role="alert">{{ p.error.value }}</p>
        <p v-else-if="p.loading.value && !shown.length" class="as-pick__empty">读取中…</p>
        <div v-else-if="!shown.length" class="as-pick__empty" data-testid="picker-empty">
          <template v-if="p.section.value === 'library' && p.libEmpty.value"><p>还没有装资料。去【库】→ 下载装一本，作者带的图就会出现在这里。</p></template>
          <template v-else-if="p.section.value === 'library' && !p.sub.libBook"><p>左边点开一个类别，再选一本书。</p></template>
          <template v-else-if="p.query.value"><p>没有找到「{{ p.query.value }}」</p><button class="trpg-btn trpg-btn--small" type="button" @click="p.query.value = ''">清除筛选</button></template>
          <template v-else-if="p.section.value === 'mine'"><p>这个分类还没有素材</p></template>
          <template v-else-if="p.section.value === 'recent'"><p>还没有用过的{{ useLabel }}。可以从左边的我的素材、资料库、内置里挑，或点「＋ 添加」。</p></template>
          <template v-else><p>这里没有可用的{{ useLabel }}。</p></template>
        </div>
        <div v-else class="as-pick__grid" role="list">
          <AssetTile v-for="t in shown" :key="t.key" :tile="t" :use="p.def" :selected="selected?.key === t.key" :tint="use === 'icon'" role="listitem" @select="selected = t; warn = null" @use="doUse(t)">
            <template #menu><MoreMenu :label="t.name" :items="menuFor(t)" :testid="`asset-tile-menu`" @select="(k: string) => onTileMenu(t, k)" /></template>
          </AssetTile>
          <p v-if="more" class="as-pick__more" data-testid="picker-more">已显示 {{ shown.length }} 个，<button class="mn-link" type="button" @click="p.limit.value += PAGE">再显示 {{ PAGE }} 个</button></p>
        </div>
      </section>
    </div>
    <div v-if="warn" class="as-pick__warn" role="alert" data-testid="picker-warn">
      <p><Icon name="warning" :size="14" />这张图现在取不到（网络断了，或者网址打不开）。<template v-if="!p.def.cropFirst">仍然用的话，地图上先画原来的圆点，能取到时自动换成图标。</template></p>
      <span><button class="trpg-btn trpg-btn--primary" type="button" data-testid="picker-warn-swap" autofocus @click="swap">换一张</button><button v-if="!p.def.cropFirst" class="trpg-btn" type="button" data-testid="picker-warn-force" @click="doUse(selected, true)">仍然使用</button></span>
    </div>
    <p v-if="msg" class="as-pick__err" role="alert" data-testid="picker-msg">{{ msg }}</p>
    <div v-if="showUrl" class="as-pick__url"><input v-model="urlText" type="url" placeholder="https://…" aria-label="图片网址" data-testid="picker-url" @keydown.enter="onUrl"><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="picker-url-ok" @click="onUrl">用这个网址</button><button class="trpg-btn trpg-btn--small" type="button" @click="showUrl = false">不用了</button></div>
    <footer class="as-pick__foot">
      <MoreMenu v-if="!readOnly" label="添加" text="＋ 添加" :items="addItems" testid="picker-add" @select="onAdd" />
      <Checkbox v-if="!readOnly" v-model="alsoSave" class="as-pick__also" data-testid="picker-also-save">同时存到我的素材</Checkbox>
      <span class="as-pick__spacer" />
      <span v-if="selected && reason" class="as-pick__why" data-testid="picker-why">{{ reason }}</span>
      <button class="trpg-btn" type="button" data-testid="picker-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canUse" :title="reason" data-testid="picker-use" @click="doUse()">使用</button>
    </footer>
    <input ref="fileInput" type="file" class="as-pick__file" accept="image/*,video/*,.svg" data-testid="picker-file" @change="onFile">
  </div>
</template>
