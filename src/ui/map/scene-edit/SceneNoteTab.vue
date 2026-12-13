<script setup lang="ts">
// 地图编辑 · [笔记]（骨架 §7.3.3-B）：整图说明笔记（② 官方 Scene.journal，单条）。
//   没挂：[＋ 新建说明笔记] [关联已有笔记…]；挂着：7a 条目卡 NoteItem，上面一行 [更换说明笔记…] [取消关联（不删笔记）]。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { reportError } from '../actions'
import { pickNote } from '../notes/actions'
import NoteItem from '../notes/NoteItem.vue'

const props = defineProps<{ id: string }>()
const map = useMapStore()
const scene = computed(() => map.scenes.find((s) => s._id === props.id) ?? null)
const noteId = computed(() => { const j = (scene.value as { journal?: unknown } | null)?.journal; return typeof j === 'string' && map.noteById.has(j) ? j : null })
const fresh = ref(false)
async function create(): Promise<void> {
  try { const id = await map.createNote({ name: scene.value?.name }); await map.setSceneNote(props.id, id); fresh.value = true } catch (e) { reportError(e, '新建说明笔记没成功') }
}
async function link(): Promise<void> {
  const id = await pickNote(noteId.value ? [noteId.value] : [])
  if (id) try { await map.setSceneNote(props.id, id) } catch (e) { reportError(e, '关联笔记没成功') }
}
async function unlink(): Promise<void> { try { await map.setSceneNote(props.id, null) } catch (e) { reportError(e, '取消关联没成功') } }
</script>

<template>
  <div class="map-rel" data-testid="map-edit-note">
    <template v-if="noteId">
      <div v-if="!map.readOnly" class="map-rel__head">
<span>整张图的说明笔记</span><span>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-edit-note-change" @click="link">更换说明笔记…</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-edit-note-unlink" @click="unlink">取消关联（不删笔记）</button>
      </span>
</div>
      <NoteItem :id="noteId" :key="noteId" :holder="null" :start-open="true" :start-editing="fresh" @started="fresh = false" />
    </template>
    <div v-else class="map-sedit__empty" data-testid="map-edit-note-empty">
      <span>本图还没有说明笔记</span>
      <div v-if="!map.readOnly" class="map-actions">
        <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="map-edit-note-new" @click="create">＋ 新建说明笔记</button>
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-edit-note-link" @click="link">关联已有笔记…</button>
      </div>
    </div>
  </div>
</template>
