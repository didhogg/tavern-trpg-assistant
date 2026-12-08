<script setup lang="ts">
// 信仰的编辑框：直接写，或者从库里的神祇里搜一位（库里同名的神在不同书里有重印，名字后面标神系和来源）。选中就把名字填进输入框，还可以接着改。
// 神祇来自本战役【库】里开着的包（scopes.json 的 deities，和别的条目同一个查询）；库没读出来时只剩输入框，不影响手写。
import { computed, onMounted, ref, shallowRef } from 'vue'
import { addProp } from '../../rules/kernel/card-types'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import type { ComboOption } from '../kit/Combobox.vue'
import TextPick from './TextPick.vue'

defineProps<{ label: string }>()
const model = defineModel<string>({ required: true })
const app = useAppStore()
const campaign = useCampaignStore()
const options = shallowRef<ComboOption[]>([])
const loading = ref(true)
const failed = ref(false)
onMounted(async () => {
  try {
    const key = campaign.owner?.ownerKey
    if (!key) return
    const backend = app.svc().backend
    const library = await backend.kernelSave.libraryOf(key)
    const prop = addProp(library.rule, 'deities')
    if (!prop) return
    const rows = await backend.library.scoped.query(library, prop) as Array<{ item: Record<string, unknown> | null; ref: { hash: string }; source?: string | null }>
    const list: ComboOption[] = []
    for (const r of rows) {
      const name = String(r.item?.name ?? '')
      if (!name) continue
      const value = r.ref.hash
      list.push({ value, label: name, en: r.item?.ENG_name ? String(r.item.ENG_name) : undefined, badge: [r.item?.pantheon, r.source ?? r.item?.source].filter(Boolean).join(' · ') || undefined })
    }
    options.value = list.sort((a, b) => a.label.localeCompare(b.label, 'zh'))
  } catch (e) { failed.value = true; console.warn('[trpg-assistant] 神祇没读出来', e) } finally { loading.value = false }
})
const hint = computed(() => (loading.value ? '正在读库里的神祇…' : failed.value ? '库里的神祇没读出来，先直接写' : options.value.length ? '' : '库里没有神祇条目，直接写'))
</script>

<template>
  <TextPick v-model="model" :label="label" :options="options" placeholder="写一个名字，或从库里选" pick-label="从库里选神祇" pick-placeholder="从库里搜神祇…" :hint="hint" testid="ps-faith" />
</template>
