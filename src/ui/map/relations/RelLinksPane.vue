<script setup lang="ts">
// [关联 → 网页链接]（骨架 §7.3.3，U7 执行文档 §2-7）：自己的链接（存在 links[]，tavern-map LayerLink 原形状）+ 挂着的笔记里带的（只看）。
//   [抓取] 原地展开正文（tavern-map loadLinkText：Fandom / 维基百科走它们的接口；别的站浏览器不让直接读 = 打开原页复制粘贴进来），
//   右下 [写入笔记] 一键写成一条笔记挂到这里。抓到的字记在链接上（同 tavern-map）。
import { computed, reactive, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import type { Holder } from '../../../core/map/relations'
import { loadLinkText } from '../../../core/map/tavern-map/link-text'
import type { LayerLink } from '../../../core/map/tavern-map/layer-types'
import Icon from '../../kit/Icon.vue'
import { reportError } from '../actions'
import { useToastStore } from '../../../stores/toast'

const props = defineProps<{ holder: Holder }>()
const map = useMapStore()
const toast = useToastStore()
const own = computed(() => map.linksOf(props.holder))
const fromNotes = computed(() => map.noteLinksOf(props.holder).filter((l) => !own.value.some((o) => o.url === l.url)))
type LinkRow = LayerLink & { mine: boolean; note: string }
const rows = computed<LinkRow[]>(() => [...own.value.map((l) => ({ ...l, mine: true, note: '' })), ...fromNotes.value.map((l) => ({ ...l, mine: false }))])
const adding = ref(false)
const form = reactive({ title: '', url: '' })
/** 每条链接展开的正文框：抓取中 / 抓到的字 / 失败原因。 */
const open = reactive<Record<string, { busy: boolean; text: string; error: string }>>({})
const host = (url: string) => { try { return new URL(url).hostname } catch { return url } }

async function add(): Promise<void> {
  try { await map.addLink(props.holder, form); form.title = ''; form.url = ''; adding.value = false } catch (e) { reportError(e, '链接没加上') }
}
async function remove(id: string): Promise<void> { try { delete open[id]; await map.removeLink(props.holder, id) } catch (e) { reportError(e, '没拿掉') } }
async function fetchText(r: { id: string; url: string; mine: boolean; text?: string }): Promise<void> {
  open[r.id] = { busy: true, text: r.text ?? '', error: '' }
  const box = open[r.id]!
  try {
    const text = await loadLinkText(r.url)
    if (!text) throw new Error('没有可读取的正文')
    box.text = text
    if (r.mine && !map.readOnly) await map.setLinkText(props.holder, r.id, text, `已抓取 · ${text.length} 字`)
  } catch (e) {
    box.error = `抓取失败：${e instanceof Error ? e.message : String(e)}。可以点 [外开] 打开原页，把正文复制粘贴到下面。`
  } finally { box.busy = false }
}
async function toNote(r: { id: string; title: string; url: string }): Promise<void> {
  const text = open[r.id]?.text.trim()
  if (!text) return
  try {
    const h = props.holder
    const id = await map.createNote({ name: r.title, ...(h.kind === 'feature' ? { attach: h.key } : {}) })
    const n = map.noteById.get(id)
    if (n?.pages[0]) map.setNotePage(id, n.pages[0].id, text.split(/\n{2,}/).map((t) => t.trim()).filter(Boolean))
    if (h.kind === 'scene' && !map.scenes.find((s) => s._id === h.id)?.journal) await map.setSceneNote(h.id, id)
    toast.success(h.kind === 'feature' || !map.scenes.find((s) => s._id === h.id)?.journal ? `已写成笔记「${r.title}」` : `已写成笔记「${r.title}」（这张图已有说明笔记，新笔记在左栏「笔记」里）`)
  } catch (e) { reportError(e, '没写成笔记') }
}
</script>

<template>
  <section class="map-rel__pane" data-testid="rel-links">
    <div class="map-rel__head"><span>网页链接</span><button v-if="!map.readOnly" class="trpg-icon-btn" type="button" aria-label="加网页链接" data-testid="rel-links-add" @click="adding = !adding"><Icon name="plus" :size="15" /></button></div>
    <div v-if="adding" class="map-rel__form">
      <input v-model="form.url" class="map-input" type="url" placeholder="网址（https://…）" aria-label="网址" data-testid="rel-link-url" @keydown.enter.prevent="add">
      <input v-model="form.title" class="map-input" type="text" placeholder="标题（可不填）" aria-label="标题" data-testid="rel-link-title" @keydown.enter.prevent="add">
      <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="!/^https?:\/\//i.test(form.url.trim())" data-testid="rel-link-ok" @click="add">加上</button>
    </div>
    <ul v-if="rows.length" class="map-rel__list">
      <li v-for="r in rows" :key="r.id" class="map-rel__item" data-testid="rel-link-row">
        <div class="map-rel__row">
          <Icon name="globe" :size="14" />
          <span class="map-rel__main" :title="r.url"><span class="map-rel__name">{{ r.title }}</span><small class="map-rel__src">{{ host(r.url) }}{{ r.mine ? '' : ' · 来自笔记' }}</small></span>
          <button v-if="r.text && !open[r.id]" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" title="以前抓过的正文" data-testid="rel-link-saved" @click="open[r.id] = { busy: false, text: r.text, error: '' }">正文</button>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="open[r.id]?.busy" data-testid="rel-link-fetch" @click="fetchText(r)">{{ open[r.id]?.busy ? '抓取中…' : r.text ? '重新抓取' : '抓取' }}</button>
          <a class="trpg-btn trpg-btn--small trpg-btn--quiet" :href="r.url" target="_blank" rel="noopener noreferrer">外开</a>
          <button v-if="r.mine && !map.readOnly" class="trpg-icon-btn" type="button" aria-label="拿掉链接" data-testid="rel-link-x" @click="remove(r.id)"><Icon name="x" :size="14" /></button>
        </div>
        <div v-if="open[r.id] && !open[r.id]!.busy" class="map-rel__fetched" data-testid="rel-link-box">
          <p v-if="open[r.id]!.error" class="map-rel__warn" role="status">{{ open[r.id]!.error }}</p>
          <textarea v-model="open[r.id]!.text" class="map-input map-rel__text" rows="7" :placeholder="open[r.id]!.error ? '把网页正文粘贴到这里' : ''" aria-label="网页正文" data-testid="rel-link-text" />
          <div class="map-rel__fetched-acts">
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="delete open[r.id]">收起</button>
            <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="map.readOnly || !open[r.id]!.text.trim()" data-testid="rel-link-note" @click="toNote(r)">写入笔记</button>
          </div>
        </div>
      </li>
    </ul>
    <small v-else-if="!adding" class="map-rel__empty">还没有网页链接</small>
  </section>
</template>
