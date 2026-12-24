<script setup lang="ts">
// 右栏「笔记图钉」详情（P8-5E 设计 E07.2）：类型「笔记图钉」；名字默认页名可改；它指的那一页就地显示；[居中]、[删除图钉]（只删标记，笔记还在，6 秒内可撤销）。
//   移动：选中后直接拖画布上的图钉。「笔记」「相关」两个页签是这个图钉自己的（和别的对象同一块）。
import { computed, ref, watch } from 'vue'
import Icon from '../kit/Icon.vue'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import NoteInline from './notes/NoteInline.vue'
import ObjectNotesTabs from './notes/ObjectNotesTabs.vue'
import { openNote } from './notes/open'
import { usePutNotes } from './notes/pick-notes'
import { useNotesUi } from './notes/use-notes'

const props = defineProps<{ pinId: string }>()
const map = useMapStore()
const toast = useToastStore()
const put = usePutNotes(useNotesUi())
const pin = computed(() => (map.current ? map.pinsOf(map.current._id).find((p) => p.id === props.pinId) ?? null : null))
const name = ref('')
watch(pin, (p) => { name.value = p?.name ?? '' }, { immediate: true })
const writable = computed(() => !map.readOnly)
async function rename(): Promise<void> {
  const p = pin.value, sc = map.current
  if (!p || !sc || !writable.value) return
  const n = name.value.trim()
  if (!n) { name.value = p.name; return }
  if (n === p.name) return
  try { await map.renamePin(sc._id, p.id, n) } catch (e) { toast.push('error', `没能改名：${e instanceof Error ? e.message : String(e)}`) }
}
async function remove(): Promise<void> {
  const p = pin.value, sc = map.current
  if (!p || !sc) return
  try {
    const restore = await map.deletePin(sc._id, p.id)
    map.clearSelection()
    toast.push('undo', '已删除图钉（笔记还在）', { undo: () => { void restore().catch((e: unknown) => toast.push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`)) }, ms: 8000 })
  } catch (e) { toast.push('error', `没能删除：${e instanceof Error ? e.message : String(e)}`) }
}
const holder = computed(() => ({ kind: 'embedded' as const, scene: map.current?._id ?? '', field: 'notes', id: props.pinId }))
</script>

<template>
  <section v-if="pin" class="mn-detail" data-testid="map-pin-detail">
    <div class="mn-detail__bar">
      <span class="mn-detail__gap" />
      <button class="mn-iconbtn" type="button" aria-label="关闭详情" data-testid="map-detail-close" @click="map.clearSelection()"><Icon name="x" :size="16" /></button>
    </div>
    <div class="mn-detail__head">
      <Icon name="push-pin-fill" :size="16" class="mn-detail__icon" />
      <input v-if="writable" v-model="name" class="mn-detail__name" maxlength="80" aria-label="图钉名字" data-testid="map-pin-name" @blur="rename" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" />
      <strong v-else class="mn-detail__name" data-testid="map-pin-name">{{ pin.name }}</strong>
    </div>
    <dl class="mn-detail__rows">
      <div class="mn-detail__row"><dt>类型</dt><dd>笔记图钉</dd></div>
      <div class="mn-detail__row"><dt>位置</dt><dd data-testid="map-pin-at">({{ Math.round(pin.x) }}, {{ Math.round(pin.y) }})<template v-if="writable"> · 选中后直接拖动图钉搬位置</template></dd></div>
      <div class="mn-detail__row"><dt>指向</dt><dd data-testid="map-pin-target"><template v-if="pin.gone">笔记已经不在了</template><button v-else class="mn-link" type="button" data-testid="map-pin-open" @click="openNote({ note: pin.note!, ...(pin.page ? { page: pin.page } : {}) })">打开笔记</button></dd></div>
    </dl>
    <NoteInline v-if="pin.note" :note="pin.note" :pages="pin.page ? [pin.page] : (map.visibleById.get(pin.note)?.pages.map((p) => p.id) ?? [])" :start="pin.page ?? undefined" />
    <div class="mn-detail__acts">
      <button class="trpg-btn mn-small" type="button" data-testid="map-pin-center" @click="map.focusOn({ x: pin.x, y: pin.y })">居中</button>
      <button v-if="writable && map.current" class="trpg-btn mn-small" type="button" data-testid="map-pin-swap" @click="put.pin(map.current._id, pin.id)">换成别的笔记…</button>
      <button v-if="writable" class="trpg-btn mn-small" type="button" data-testid="map-pin-delete" @click="remove">删除图钉</button>
    </div>
    <ObjectNotesTabs :holder="holder" title="笔记图钉" />
  </section>
</template>
