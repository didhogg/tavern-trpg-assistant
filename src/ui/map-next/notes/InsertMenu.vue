<script setup lang="ts">
// 加东西的单子（稿 §5.4.4）：三列（点了会掷、点了会看、版式），最下面一行从架子开始。＋插入、左边的 ＋、打 / 出来的是同一张。
import { computed, ref, watch } from 'vue'
import type { Editor } from '@tiptap/core'
import { firstFor, GROUPS, itemsFor, type InsertItem } from './insert-items'
import { inCell } from './commands'
import { moved } from './layers'

const props = defineProps<{ editor: Editor; query?: string; items: readonly InsertItem[] }>()
const emit = defineEmits<{ pick: [item: InsertItem]; none: [] }>()
const list = computed(() => itemsFor(props.editor.state, props.query ?? '', props.items))
const columns = computed(() => GROUPS.map((g) => ({ ...g, items: list.value.filter((i) => i.group === g.id) })).filter((g) => g.items.length))
const starts = computed(() => list.value.filter((i) => i.group === 'start'))
const flat = computed(() => [...columns.value.flatMap((c) => c.items), ...starts.value])
const at = ref(firstFor(flat.value, props.query ?? ''))
watch(() => props.query, (q) => { at.value = firstFor(flat.value, q ?? '') })
watch(flat, (l) => { if (!l.length) emit('none') }, { immediate: true })
const cell = computed(() => inCell(props.editor.state))
const isOn = (i: InsertItem): boolean => flat.value[at.value]?.id === i.id
const hover = (e: MouseEvent, i: InsertItem): void => { if (moved(e)) at.value = flat.value.findIndex((x) => x.id === i.id) }
/** ↑ ↓ 在单子里走，← → 换一列，回车就加。 */
function key(e: KeyboardEvent): boolean {
  const n = flat.value.length
  if (!n) return false
  const move = (to: number): boolean => { at.value = (to + n) % n; return true }
  if (e.key === 'ArrowDown') return move(at.value + 1)
  if (e.key === 'ArrowUp') return move(at.value - 1)
  if (e.key === 'Enter' || e.key === 'Tab') { emit('pick', flat.value[at.value]!); return true }
  return false
}
defineExpose({ key })
</script>

<template>
  <div class="nw-ins nw-one" data-testid="note-insert-menu">
    <div class="nw-ins__cols">
      <section v-for="c in columns" :key="c.id" class="nw-ins__col">
        <h5 class="nw-menu__head">{{ c.label }}</h5>
        <button v-for="i in c.items" :key="i.id" class="nw-menu__item" :class="{ 'is-on': isOn(i) }" type="button" role="menuitem" :data-testid="`note-insert-${i.id}`" @mousemove="hover($event, i)" @click="emit('pick', i)">
          <span>{{ i.label }}</span><kbd v-if="i.hint">{{ i.hint }}</kbd>
        </button>
      </section>
    </div>
    <div v-if="starts.length" class="nw-ins__start">
      <span class="nw-menu__head">从架子开始</span>
      <button v-for="i in starts" :key="i.id" class="nw-menu__item" :class="{ 'is-on': isOn(i) }" type="button" role="menuitem" :title="i.hint" :data-testid="`note-insert-${i.id}`" @mousemove="hover($event, i)" @click="emit('pick', i)">{{ i.label }}</button>
    </div>
    <p v-if="cell" class="nw-menu__note">格子里只能放字和药丸</p>
  </div>
</template>
