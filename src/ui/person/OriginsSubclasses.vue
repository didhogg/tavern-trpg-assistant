<script setup lang="ts">
// 职业资料的“子职业”标签：只列这个职业的子职业；最多勾 3 个，按等级并排看（OBR SubclassComparison 的同一种读法）。
// 只读库条目；选 / 换子职业仍走作者导入，不在这个只读比较表里写人物。
import { computed, onMounted, ref } from 'vue'
import type { EntryRef } from '../../library/scopes'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { usePersonStore } from '../../stores/person'
import { libraryRow, subclassOf } from '../libview/usePickList'
import { byLevel, flattenFeatures, type Feature } from '../libview/class-data'

const props = defineProps<{ classRef: EntryRef; className: string; subclassTitle: string; current?: { id: string; name: string } | null }>()
const emit = defineEmits<{ choose: [row: { ref: EntryRef; name: string }] }>()
const app = useAppStore()
const campaign = useCampaignStore()
const person = usePersonStore()
interface Row { id: string; ref: EntryRef; name: string; source: string; item: Record<string, unknown> }
const rows = ref<Row[] | null>(null)
const error = ref<string | null>(null)
const chosen = ref<string[]>([])
const loading = ref(true)
const selected = computed(() => (rows.value ?? []).filter((r) => chosen.value.includes(r.id)))
const featuresOf = (row: Row): Feature[] => flattenFeatures((row.item as { subclassFeatures?: unknown }).subclassFeatures)
const featureRows = (row: Row): Array<{ level: number; features: Feature[] }> => byLevel(featuresOf(row))
const levels = computed(() => [...new Set(selected.value.flatMap((row) => featureRows(row).map((g) => g.level)))].sort((a, b) => a - b))
function toggle(id: string): void {
  chosen.value = chosen.value.includes(id) ? chosen.value.filter((x) => x !== id) : chosen.value.length >= 3 ? chosen.value : [...chosen.value, id]
}
onMounted(async () => {
  try {
    const key = campaign.owner?.ownerKey
    if (!key) throw Error('还没有当前战役')
    const clsRow = await libraryRow(props.classRef)
    if (!clsRow) throw Error('库里没有这个职业的原条目')
    const library = await app.svc().backend.kernelSave.libraryOf(key)
    const all = await app.svc().backend.library.scoped.query(library, 'subclass')
    rows.value = all.filter((r) => subclassOf(r.item as Record<string, unknown>, clsRow.item as Record<string, unknown>))
      .map((r) => ({ id: `${r.ref.set}:${r.ref.hash}`, ref: r.ref, name: String((r.item as { name?: string }).name ?? ''), source: String(r.source ?? ''), item: r.item as Record<string, unknown> }))
      .sort((a, b) => a.name.localeCompare(b.name, 'zh'))
    const now = rows.value.find((r) => r.name === props.current?.name)
    if (now) chosen.value = [now.id]
  } catch (e) { error.value = e instanceof Error ? e.message : String(e) }
  loading.value = false
})
</script>

<template>
  <div class="osc" data-testid="origins-subclasses">
    <p class="od-hint">比较{{ subclassTitle }}（最多勾 3 个，按等级并排看）；“选这个子职业”直接进换子职业预览，仍由作者导入。</p>
    <p v-if="loading" class="lp-none">正在读取子职业…</p>
    <p v-else-if="error" class="lp-none" role="alert">{{ error }}</p>
    <p v-else-if="!rows?.length" class="lp-none">库里没有这个职业的子职业。</p>
    <template v-else>
      <div class="osc-picks">
        <label v-for="r in rows" :key="r.id" class="osc-pick">
          <input type="checkbox" :checked="chosen.includes(r.id)" :disabled="person.readOnly || (chosen.length >= 3 && !chosen.includes(r.id))" @change="toggle(r.id)" />
          <span>{{ r.name }}</span><small>{{ r.source }}</small>
          <span v-if="current?.name === r.name" class="od-hint">当前</span>
        </label>
      </div>
      <div v-if="selected.length" class="osc-table-wrap">
        <table class="osc-table">
          <thead><tr><th scope="col">等级</th><th v-for="r in selected" :key="r.id" scope="col">{{ r.name }}<small>{{ r.source }}</small></th></tr></thead>
          <tbody>
            <tr v-for="lv in levels" :key="lv">
              <th scope="row">{{ lv }}</th>
              <td v-for="r in selected" :key="r.id">{{ featureRows(r).find((g) => g.level === lv)?.features.map((f) => f.name).join('、') || '—' }}</td>
            </tr>
            <tr v-if="!levels.length"><th scope="row">正文</th><td v-for="r in selected" :key="r.id">{{ r.name }}</td></tr>
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">选这个</th>
              <td v-for="r in selected" :key="`choose:${r.id}`">
                <button class="trpg-btn trpg-btn--small" type="button" :disabled="person.readOnly || current?.name === r.name" :data-testid="`origins-choose-subclass-${r.id}`" @click="emit('choose', { ref: r.ref, name: r.name })">{{ current?.name === r.name ? '当前' : '选这个子职业' }}</button>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p v-else class="lp-none">勾一个子职业开始比较。</p>
    </template>
  </div>
</template>
