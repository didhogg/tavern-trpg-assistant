<script setup lang="ts">
// 「图片与附件」组（P8-5E 设计 E10）：紧凑素材格，角标说明来源（自己加的 = 无；挂着的笔记里的 = 笔记图标；资料主图 = 书图标）；悬停 / 长按看来源文字。
//   ⋯：自己加的 = 看大图 / 移除 / 存到我的素材…；笔记里的 = 看大图 / 去原文 / 加入参考图；资料主图 = 看大图 / 加入参考图。加入参考图 = 写一条自己的引用（文件按哈希共用，不复制）。
import { markRaw, ref, watch } from 'vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import AssetSavePage from '../../assets/AssetSavePage.vue'
import AssetViewPage from '../../assets/AssetViewPage.vue'
import { assetHashOf } from '../../../core/files/asset-ref'
import type { AssetCell } from '../../../core/map/note-assets'
import { useAppStore } from '../../../stores/app'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { HolderRef } from '../../../core/map/refs'
import { needleOf } from './open-target'
import { openNote } from './open'
import { pickAsset } from './asset-pick'
import { noteKey } from '../../../core/map/note-index'

const props = defineProps<{ holder: HolderRef; cells: AssetCell[]; writable: boolean }>()
const app = useAppStore(), map = useMapStore(), modal = useModalStore(), toast = useToastStore()
const urls = ref<Record<string, string | null>>({})
watch(() => props.cells.map((c) => c.src).join('|'), async () => {
  for (const c of props.cells) {
    if (c.kind !== 'image' || c.src in urls.value) continue
    urls.value = { ...urls.value, [c.src]: null }
    const u = /^https?:|^data:image\//.test(c.src) ? c.src : await app.svc().assets.url(c.src).catch(() => null)
    urls.value = { ...urls.value, [c.src]: u }
  }
}, { immediate: true })
const ORIGIN_TIP: Record<string, string> = { own: '自己加的', note: '来自挂着的笔记', entry: '来自相关资料' }
const keyOf = (c: AssetCell): string => `${c.kind}|${c.src}`
function menu(c: AssetCell): MenuItem[] {
  const ro = props.writable ? {} : { disabled: true, reason: '只读，不能改' }
  if (c.origin === 'own') return [{ key: 'view', label: '看大图' }, { key: 'remove', label: '移除', ...ro }, { key: 'save', label: '存到我的素材…', ...ro }]
  if (c.origin === 'note') return [{ key: 'view', label: '看大图' }, { key: 'source', label: '去原文' }, ...(c.kind === 'image' ? [{ key: 'keep', label: '加入参考图', ...ro }] : [{ key: 'keep', label: '加入附件', ...ro }])]
  return [{ key: 'view', label: '看大图' }, { key: 'keep', label: '加入参考图', ...ro }]
}
async function onMenu(c: AssetCell, k: string): Promise<void> {
  try {
    if (k === 'view') modal.push({ key: `asset-view:${c.src}`, title: c.name || '图片', component: markRaw(AssetViewPage), variant: 'dialog', width: 720, height: 600, props: { source: { src: c.src }, name: c.name || '图片' } })
    else if (k === 'source' && c.at) openNote({ note: c.at.note, page: c.at.page })
    else if (k === 'keep') { await map.addOwnAsset(props.holder, { src: c.src, use: c.kind === 'image' ? 'reference' : 'attachment', name: c.name }); toast.push('success', '已加入', { ms: 2500 }) }
    else if (k === 'remove') {
      const was = c
      await map.removeOwnAsset(props.holder, c.src, c.kind === 'image' ? 'reference' : 'attachment')
      toast.push('undo', '已移除', { undo: () => { void map.addOwnAsset(props.holder, { src: was.src, use: was.kind === 'image' ? 'reference' : 'attachment', name: was.name }).catch((e: unknown) => toast.push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`)) } })
    } else if (k === 'save') await saveToMine(c)
  } catch (e) { toast.push('error', `没能完成：${e instanceof Error ? e.message : String(e)}`) }
}
async function saveToMine(c: AssetCell): Promise<void> {
  const hash = assetHashOf(c.src)
  const rec = hash ? await app.svc().db.blobs.get(hash) : undefined
  if (!rec) { toast.push('error', '本机找不到这个文件，没法存', { ms: 3000 }); return }
  const ext = /\.([a-z0-9]+)$/i.exec(c.src)?.[1] ?? 'bin'
  const name = c.name || '素材'
  const file = { bytes: rec.bytes, mime: rec.mime, name: /\.[a-z0-9]+$/i.test(name) ? name : `${name}.${ext}` }
  modal.push({ key: 'asset-save', title: '存到我的素材', component: markRaw(AssetSavePage), variant: 'dialog', width: 560, height: 620, props: { items: [{ id: 'cell', name: name.replace(/\.[a-z0-9]+$/i, ''), source: { kind: 'local', fileName: file.name }, uses: [{ use: c.kind === 'image' ? 'reference' : 'attachment', settings: {} }], srcs: [c.src], previewUrl: urls.value[c.src] ?? c.src, file }], ctx: { scope: 'mine', use: c.kind === 'image' ? 'reference' : 'attachment' }, onSaved: () => undefined } })
}
function add(use: 'reference' | 'attachment'): void {
  pickAsset(use, (p) => { void map.addOwnAsset(props.holder, { src: p.copy ?? p.src, use, name: p.name, mime: p.mime }).then(() => toast.push('success', '已加入', { ms: 2500 })).catch((e: unknown) => toast.push('error', `没能加入：${e instanceof Error ? e.message : String(e)}`)) })
}
defineExpose({ add })
void noteKey; void needleOf; void keyOf
</script>

<template>
  <ul class="nt-assets" data-testid="related-assets">
    <li v-for="c in cells" :key="keyOf(c)" class="nt-asset" :class="`is-${c.origin}`" :title="`${c.name || (c.kind === 'image' ? '图片' : '附件')} · ${ORIGIN_TIP[c.origin]}`" :data-testid="`asset-${c.origin}-${c.kind}`">
      <button class="nt-asset__body" type="button" :aria-label="`${c.name || '素材'}（${ORIGIN_TIP[c.origin]}）`" @click="onMenu(c, 'view')">
        <img v-if="c.kind === 'image' && urls[c.src]" :src="urls[c.src]!" alt="" />
        <span v-else class="nt-asset__ph"><Icon :name="c.kind === 'image' ? 'image' : 'file'" :size="22" /><small v-if="c.kind !== 'image'">{{ c.name }}</small></span>
      </button>
      <span v-if="c.origin !== 'own'" class="nt-asset__badge" :aria-label="ORIGIN_TIP[c.origin]"><Icon :name="c.origin === 'note' ? 'file-text' : 'book-open'" :size="10" /></span>
      <span class="nt-asset__menu"><MoreMenu :label="c.name || '素材'" :items="menu(c)" :testid="`asset-menu-${c.origin}`" @select="onMenu(c, $event)" /></span>
    </li>
  </ul>
</template>
