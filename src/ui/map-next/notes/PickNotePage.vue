<script setup lang="ts">
// 挂上已有的笔记（P8-5E 设计 E06.2）：搜笔记，选「整篇」或其中几页；挂接不复制正文、不往对象上摊写图片。同一持有者同一篇只会是整篇或一组指定页，换范围是明确的替换。
import { computed, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { HolderRef } from '../../../core/map/refs'

const props = defineProps<{ holder: HolderRef }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const q = ref('')
/** 视角过滤后的笔记（限知看不到的秘密笔记不在选择器里）。 */
const list = computed(() => map.visibleNotes.filter((n) => !q.value.trim() || n.text.toLowerCase().includes(q.value.trim().toLowerCase())))
const held = computed(() => new Map(map.heldOf(props.holder).map((h) => [h.note, h.scope])))
const picked = ref<Record<string, string[]>>({})
function togglePage(note: string, page: string): void { const cur = new Set(picked.value[note] ?? []); if (cur.has(page)) cur.delete(page); else cur.add(page); picked.value = { ...picked.value, [note]: [...cur] } }
function attach(note: string, scope: 'whole' | string[]): void {
  try { map.attachScope(props.holder, note, scope); toast.push('success', '已挂上', { ms: 2500 }); modal.done() } catch (e) { toast.push('error', `没能挂上：${e instanceof Error ? e.message : String(e)}`) }
}
const label = (note: string): string => { const s = held.value.get(note); return s === 'whole' ? '已挂整篇' : s ? `已挂 ${s.length} 页` : '' }
</script>

<template>
  <div class="nt-pick" data-testid="note-pick">
    <label class="mn-search"><Icon name="magnifying-glass" :size="14" /><input v-model="q" type="text" placeholder="搜笔记…" aria-label="搜笔记" data-testid="note-pick-search" autocomplete="off" /></label>
    <ul class="nt-pick__list">
      <li v-for="n in list" :key="n.id" :data-testid="`note-pick-${n.id}`">
        <div class="nt-pick__head"><strong>{{ n.name }}</strong><em v-if="label(n.id)" class="nt-dlg__muted">{{ label(n.id) }}</em><button class="trpg-btn trpg-btn--small" type="button" :data-testid="`note-pick-whole-${n.id}`" @click="attach(n.id, 'whole')">挂整篇</button></div>
        <div v-if="n.pages.length > 1" class="nt-pick__pages">
          <label v-for="p in n.pages" :key="p.id"><input type="checkbox" :checked="(picked[n.id] ?? []).includes(p.id)" @change="togglePage(n.id, p.id)" /> {{ p.name || '未命名页' }}</label>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="!(picked[n.id] ?? []).length" :data-testid="`note-pick-pages-${n.id}`" @click="attach(n.id, picked[n.id] ?? [])">只挂选中的页</button>
        </div>
      </li>
      <li v-if="!list.length" class="nt-dlg__muted" data-testid="note-pick-none">没有找到笔记</li>
    </ul>
  </div>
</template>
