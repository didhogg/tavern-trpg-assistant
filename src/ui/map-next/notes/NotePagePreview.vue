<script setup lang="ts">
// 右栏 / 摘要里就地只读的一篇笔记（P8-5E 设计 E06.1）：展开 = 整页就地显示，药丸、骰式都能点，勾选清单只读；多页时有 ‹ 上一页 · 下一页 ›。改一律到弹窗。
import { computed, ref, watch } from 'vue'
import DOMPurify from 'dompurify'
import { useAppStore } from '../../../stores/app'
import NoteEditor from './NoteEditor.vue'
import { usePillClick } from './pill-click'
import { infoOfPill, pillIcon } from './open-target'
import { pillLabel, type PillState } from './note-extensions'
import { useNotesUi } from './use-notes'

const props = defineProps<{ note: string; /** 这一处挂的页（整篇 = 全部可见页）；按顺序翻。 */ pages: string[]; /** 打开时停在哪一页。 */ start?: string }>()
const ui = useNotesUi()
const app = useAppStore()
const n = computed(() => ui.map.visibleById.get(props.note) ?? null)
const list = computed(() => (n.value ? n.value.pages.filter((p) => props.pages.includes(p.id)) : []))
const at = ref(Math.max(0, props.pages.indexOf(props.start ?? '')))
watch(list, (l) => { if (at.value >= l.length) at.value = Math.max(0, l.length - 1) })
const cur = computed(() => list.value[at.value] ?? null)
const html = computed(() => (cur.value?.html ? DOMPurify.sanitize(cur.value.html, { FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'], FORBID_ATTR: ['onerror', 'onload', 'onclick'] }) : ''))
const resolveImage = async (src: string): Promise<string | null> => (/^https?:|^data:image\//.test(src) ? src : src.startsWith('trpg-asset/') ? app.svc().assets.url(src).catch(() => null) : null)
const click = usePillClick(() => (n.value ? { note: n.value.id, ...(cur.value ? { page: cur.value.id } : {}), name: n.value.name } : undefined))
const pillState = computed(() => {
  void ui.env.value
  return (raw: string): PillState => {
    const icon = pillIcon(raw), info = infoOfPill(raw)
    if (!info) return { icon }
    const v = ui.view(info)
    if (((info.kind === 'note' || info.kind === 'page') && !v.name) || v.state === 'gone') return { icon, gone: true, label: pillLabel(raw), note: '（找不到了）' }
    if (v.state === 'uninstalled') return { icon, gone: true, label: pillLabel(raw), note: '（资料未安装）' }
    return v.state === 'ok' ? { icon, label: v.name } : { icon }
  }
})
</script>

<template>
  <div v-if="n && cur" class="nt-pv" data-testid="note-preview">
    <p v-if="list.length > 1" class="nt-pv__name nt-dlg__muted" data-testid="note-preview-page">{{ at + 1 }} · {{ cur.name || '未命名页' }}</p>
    <NoteEditor v-if="cur.entries" :key="`${n.id}:${cur.id}`" :model-value="cur.entries" :editable="false" :can-check="false" :pill-state="pillState" :resolve-image="resolveImage" @pill="click" />
    <div v-else-if="cur.html" class="nt-dlg__html" v-html="html" />
    <img v-else-if="cur.src" class="nt-dlg__img" :src="cur.src" alt="" />
    <p v-else class="nt-dlg__muted">这一页没有可显示的内容。</p>
    <p v-if="list.length > 1" class="nt-pv__nav"><button class="mn-link" type="button" :disabled="at === 0" data-testid="note-preview-prev" @click="at--">‹ 上一页</button> · <button class="mn-link" type="button" :disabled="at >= list.length - 1" data-testid="note-preview-next" @click="at++">下一页 ›</button></p>
  </div>
  <p v-else-if="n" class="nt-dlg__muted" data-testid="note-preview-missing">挂的那一页已经不在了。</p>
</template>
