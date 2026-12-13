<script setup lang="ts">
import Icon from '../../kit/Icon.vue'
// 选文件夹（UNIT 7「移到文件夹…」）：最外层 + 全部笔记文件夹按层缩进；exclude 和它的下级不能选（不能挪进自己里面）。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { canMoveFolder } from '../../../core/map/journal'

const props = defineProps<{ exclude: string | null; onAnswer: (v: string | null | undefined) => void }>()
const map = useMapStore()
const rows = computed(() => {
  const out: { id: string; name: string; depth: number; off: boolean }[] = []
  const walk = (parent: string | null, depth: number) => {
    for (const f of map.noteFolders.filter((x) => x.parent === parent).sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, 'zh'))) {
      out.push({ id: f.id, name: f.name, depth, off: !!props.exclude && !canMoveFolder(map.noteFolders, props.exclude, f.id) })
      walk(f.id, depth + 1)
    }
  }
  walk(null, 0)
  return out
})
</script>

<template>
  <div class="trpg-confirm" data-testid="note-folder-page">
    <div class="trpg-confirm__scroll map-note-pick">
      <button class="map-note-pick__row" type="button" data-testid="note-folder-root" @click="onAnswer(null)">最外层（不放进文件夹）</button>
      <button v-for="r in rows" :key="r.id" class="map-note-pick__row" type="button" :disabled="r.off" :style="{ paddingLeft: `${12 + r.depth * 16}px` }" :data-testid="`note-folder-${r.id}`" @click="onAnswer(r.id)"><Icon name="folder-simple" :size="14" />{{ r.name }}</button>
    </div>
    <div class="trpg-confirm__actions"><button class="trpg-btn" type="button" @click="onAnswer(undefined)">取消</button></div>
  </div>
</template>
