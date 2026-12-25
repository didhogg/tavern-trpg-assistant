<script setup lang="ts">
// 删之前的确认窗（稿 §6 J）：几个地点、哪几张表、几条关联会跟着没，上面的笔记默认留下。删完一步撤销全回来。
import { computed, onMounted, ref } from 'vue'
import { useMapStore, type DeletionLoss, type DeletionTarget } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ what: DeletionTarget; yes: string; run: (withNotes: boolean) => Promise<unknown> | unknown }>()
const map = useMapStore(), modal = useModalStore()
const loss = ref<DeletionLoss | null>(null), failure = ref(''), busy = ref(false), withNotes = ref(false)
onMounted(async () => { try { loss.value = await map.deletionLoss(props.what) } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } })
const table = computed(() => 'table' in props.what)
const mine = computed(() => loss.value?.notes.filter((n) => !n.elsewhere) ?? [])
const names = (l: ReadonlyArray<{ name: string }>): string => l.map((x) => `《${x.name || '没有名字的笔记'}》`).join('')
const num = (n: number): string => n.toLocaleString('en-US')
const lines = computed(() => {
  const l = loss.value
  if (!l) return []
  const out: string[] = []
  if (!table.value && l.places) out.push(`图上的 ${num(l.places)} 个地点一起删掉。`)
  if (!table.value && l.tables.length) out.push(`跟这张图一起导入的表一起删掉：${l.tables.map((t) => t.name).join('、')}。`)
  if (table.value && l.tables.length > 1) out.push(`这几张表在同一份文件里，一起删掉：${l.tables.map((t) => t.name).join('、')}。`)
  if (l.rels) out.push(`${num(l.rels)} 条关联自动断开。`)
  if (l.tableNotes.length) out.push(table.value ? `有 ${l.tableNotes.length} 篇笔记放着它，那一块会一起去掉，笔记里你写的字不动。` : `笔记${names(l.tableNotes)}里放着这些表，只去掉那一块，字不动。`)
  return out
})
async function go(): Promise<void> {
  if (busy.value || !loss.value) return
  busy.value = true; failure.value = ''
  try { await props.run(withNotes.value); modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="loss-confirm" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="confirm-failure"><Icon name="warning" :size="14" />{{ failure }}</p>
    <p v-if="!loss && !failure" class="trpg-field__hint" role="status">正在数会影响什么…</p>
    <p v-for="x in lines" :key="x" class="mn-remove__keep">{{ x }}</p>
    <label v-if="mine.length" class="mn-remove__keep"><Checkbox v-model="withNotes" data-testid="loss-notes">上面的 {{ mine.length }} 篇笔记也删掉</Checkbox></label>
    <p v-if="loss" class="trpg-field__hint">删完可以撤销。</p>
    <div class="mn-form__actions">
      <button class="trpg-btn trpg-btn--danger" type="submit" :disabled="busy || !loss" data-testid="confirm-yes">{{ yes }}</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-autofocus data-testid="confirm-no" @click="modal.done()">取消</button>
    </div>
  </form>
</template>
