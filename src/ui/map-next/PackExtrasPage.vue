<script setup lang="ts">
// 包内其余资料（单元 3C §4，设计 §10）：按合集折叠、搜名字、点一条看原文。只读；内容当文字显示，不执行、不联网。限知下没有。
import { computed, markRaw, onMounted, ref } from 'vue'
import { docLabel, type ExtraGroup } from '../../core/map/content/foundry-import'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import TreeView from '../kit/tree/TreeView.vue'
import type { TreeRow } from '../kit/tree/types'
import PackRawPage from './PackRawPage.vue'

const props = defineProps<{ source: string }>()
const map = useMapStore(), modal = useModalStore()
const groups = ref<ExtraGroup[]>([]), loading = ref(true), failure = ref(''), q = ref('')
const shut = ref<ReadonlySet<string>>(new Set())
onMounted(async () => {
  try { groups.value = await map.packRecords(props.source) } catch (e) { failure.value = `没能读出来：${e instanceof Error ? e.message : String(e)}` } finally { loading.value = false }
})
const rows = computed<TreeRow[]>(() => {
  if (map.local?.sight === 'limited') return []
  const k = q.value.trim().toLowerCase()
  return groups.value.flatMap((g) => {
    const hit = k ? g.rows.filter((r) => r.name.toLowerCase().includes(k)) : g.rows
    if (!hit.length) return []
    const open = !!k || !shut.value.has(g.key)
    return [{ key: g.key, kind: 'group', depth: 0, name: g.name, open, count: hit.length, path: g.name }, ...(open ? hit.map((r): TreeRow => ({ key: r.key, kind: 'record', depth: 1, name: r.name, hint: docLabel(r.type), path: `${g.name} › ${r.name}`, leaf: true })) : [])]
  })
})
function open(row: TreeRow): void {
  if (row.kind === 'group') { const next = new Set(shut.value); if (!next.delete(row.key)) next.add(row.key); shut.value = next; return }
  const found = groups.value.flatMap((g) => g.rows).find((r) => r.key === row.key)
  if (found) modal.push({ key: `pack-raw:${row.key}`, title: found.name, component: markRaw(PackRawPage), variant: 'dialog', width: 560, height: 640, props: { value: found.value } })
}
</script>

<template>
  <div class="mn-form mn-extras" data-testid="pack-extras">
    <input v-model="q" class="trpg-input" type="search" placeholder="搜名字…" aria-label="搜名字" data-testid="pack-extras-search" />
    <p v-if="failure" class="trpg-field__err" role="alert">{{ failure }}</p>
    <p v-else-if="loading" class="trpg-field__hint">正在读</p>
    <p v-else-if="!rows.length" class="trpg-field__hint">{{ q ? '没有搜到' : '没有其余资料' }}</p>
    <div v-else class="mn-extras__list"><TreeView :rows="rows" label="包内其余资料" testid="pack-extras-tree" @open="open" @toggle="open" /></div>
  </div>
</template>
