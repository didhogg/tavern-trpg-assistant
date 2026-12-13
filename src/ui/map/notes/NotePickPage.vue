<script setup lang="ts">
import Icon from '../../kit/Icon.vue'
// 关联已有笔记（UNIT 7 详情 [＋关联已有]）：全部笔记（已挂在这里的不列）+ 搜索（标题 + 正文）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { matchNote } from '../../../core/map/journal'

const props = defineProps<{ exclude: string[]; onAnswer: (v: string | null) => void }>()
const map = useMapStore()
const q = ref('')
const folderName = (id: string | null) => (id ? map.noteFolders.find((f) => f.id === id)?.name ?? '' : '')
const rows = computed(() => map.notes.filter((n) => !props.exclude.includes(n.id) && matchNote(n, q.value)).sort((a, b) => a.name.localeCompare(b.name, 'zh')))
</script>

<template>
  <div class="trpg-confirm" data-testid="note-pick-page">
    <input v-model="q" class="map-input" type="search" placeholder="搜笔记标题或正文…" aria-label="搜笔记" data-autofocus>
    <div class="trpg-confirm__scroll map-note-pick">
      <button v-for="n in rows" :key="n.id" class="map-note-pick__row" type="button" data-testid="note-pick-row" @click="onAnswer(n.id)">
        <span><Icon name="scroll" :size="14" />{{ n.name || '（无标题）' }}</span><small v-if="folderName(n.folder)"><Icon name="folder-simple" :size="12" />{{ folderName(n.folder) }}</small>
      </button>
      <p v-if="!rows.length" class="map-empty">{{ map.notes.length ? '没有找到' : '还没有笔记' }}</p>
    </div>
    <div class="trpg-confirm__actions"><button class="trpg-btn" type="button" @click="onAnswer(null)">取消</button></div>
  </div>
</template>
