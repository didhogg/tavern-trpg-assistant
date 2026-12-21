<script setup lang="ts">
// 选一篇笔记（搬页的目标）：搜笔记，点一篇就是选它；限知下只列看得见的。
import { computed, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import { useMapStore } from '../../../stores/map'

const props = defineProps<{ except: string; onAnswer: (id: string | null) => void }>()
const map = useMapStore()
const q = ref('')
const list = computed(() => map.visibleNotes.filter((n) => n.id !== props.except && (!q.value.trim() || n.text.toLowerCase().includes(q.value.trim().toLowerCase()))))
</script>

<template>
  <div class="nt-pick" data-testid="note-ask">
    <label class="mn-search"><Icon name="magnifying-glass" :size="14" /><input v-model="q" type="text" placeholder="搜笔记…" aria-label="搜笔记" data-testid="note-ask-search" autocomplete="off" /></label>
    <ul class="nt-pick__list">
      <li v-for="n in list" :key="n.id"><div class="nt-pick__head"><strong>{{ n.name }}</strong><button class="trpg-btn trpg-btn--small" type="button" :data-testid="`note-ask-${n.id}`" @click="onAnswer(n.id)">搬到这一篇</button></div></li>
      <li v-if="!list.length" class="nt-dlg__muted">没有别的笔记可选</li>
    </ul>
  </div>
</template>
