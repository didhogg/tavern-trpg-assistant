<script setup lang="ts">
import { computed, watch } from 'vue'
import { useCheckMultiStore } from '../../stores/check-multi'
import { actorDcChoices, passiveChoices, resolveAutoDc, type DcSourceMode } from '../../stores/check-multi-helpers'
import { isTrashed, useRosterStore } from '../../stores/roster'
import Combobox from '../kit/Combobox.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'
import { STANDARD_DCS } from './check-spec'

const props = withDefaults(defineProps<{
  target: 'singleDc' | 'groupDc'
  dc: string
  inputTestId?: string
}>(), { inputTestId: 'check-dc' })

const emit = defineEmits<{ 'update:dc': [val: string] }>()
const multi = useCheckMultiStore()
const roster = useRosterStore()

const SOURCE_OPTIONS: Array<{ value: DcSourceMode; label: string }> = [
  { value: 'manual', label: '手填' },
  { value: 'actorDc', label: '人物 DC' },
  { value: 'passive', label: '对方被动' },
]

const dcState = computed(() => multi[props.target])
const actorOptions = computed(() => roster.rows.filter((r) => !isTrashed(r)).map((r) => ({
  value: r.id,
  label: r.name,
  ...(r.adjustments?.englishName ? { en: String(r.adjustments.englishName) } : {}),
  ...(r.cr !== null ? { badge: `CR ${r.cr}` } : r.level ? { badge: `${r.level}级` } : {}),
})))

const sourceOpts = computed(() => (dcState.value.actorId ? multi.optsCache[dcState.value.actorId] ?? null : null))
const dcList = computed(() => actorDcChoices(sourceOpts.value))
const passiveList = computed(() => passiveChoices(sourceOpts.value))
const dcSelectOptions = computed(() => dcList.value.map((c) => ({ value: c.key, label: c.label })))
const passiveSelectOptions = computed(() => passiveList.value.map((s) => ({ value: s.key, label: s.label })))
const resolved = computed(() => resolveAutoDc(dcState.value, sourceOpts.value))

async function applySource(): Promise<void> {
  if (dcState.value.source === 'manual') return
  const draftBox = { dc: props.dc }
  await multi.syncDcSource(dcState.value, draftBox)
  if (draftBox.dc !== props.dc) emit('update:dc', draftBox.dc)
}

function patchState(patch: Partial<{ source: DcSourceMode; actorId: string | null; dcKey: string; skillKey: string }>): void {
  Object.assign(multi[props.target], patch)
}

watch(() => [dcState.value.source, dcState.value.actorId, dcState.value.dcKey, dcState.value.skillKey], () => {
  void applySource()
}, { immediate: true })
</script>

<template>
  <div class="trpg-dcheck__opt">
    <span>目标难度 DC</span>
    <Segmented :model-value="dcState.source" label="难度来源" :options="SOURCE_OPTIONS" @update:model-value="patchState({ source: $event as DcSourceMode })" />

    <template v-if="dcState.source === 'manual'">
      <input
        :value="dc" type="number" min="0" class="trpg-input" placeholder="留空只看总数"
        :data-testid="inputTestId" @input="emit('update:dc', ($event.target as HTMLInputElement).value)" @keydown.stop
      />
      <div class="trpg-dcheck__chips">
        <button
          v-for="d in STANDARD_DCS" :key="d.value" type="button"
          class="trpg-btn trpg-btn--small trpg-dcheck__chip"
          :data-active="String(dc ?? '').trim() === String(d.value) || undefined"
          @click="emit('update:dc', String(d.value))"
        >
{{ d.label }}
</button>
      </div>
    </template>

    <template v-else-if="dcState.source === 'actorDc'">
      <Combobox
        :model-value="dcState.actorId ?? ''" label="DC 来源人物" placeholder="选择施法或能力来源人物…"
        :options="actorOptions" data-testid="autodc-actor" @update:model-value="patchState({ actorId: $event || null })"
      />
      <SelectField
        :model-value="dcState.dcKey" label="DC 来源项" :options="dcSelectOptions"
        :placeholder="dcSelectOptions.length ? '选择 DC 来源' : '正在读取或无可用项'"
        :disabled="!dcSelectOptions.length" data-testid="autodc-key" @update:model-value="patchState({ dcKey: $event ?? '' })"
      />
      <small v-if="resolved.dc !== null" class="trpg-dice__small" data-testid="autodc-preview">自动填入：{{ resolved.note }} → DC {{ resolved.dc }}</small>
    </template>

    <template v-else>
      <Combobox
        :model-value="dcState.actorId ?? ''" label="对方人物" placeholder="选择计算被动的人物…"
        :options="actorOptions" data-testid="autodc-actor" @update:model-value="patchState({ actorId: $event || null })"
      />
      <SelectField
        :model-value="dcState.skillKey" label="被动技能" :options="passiveSelectOptions"
        :placeholder="passiveSelectOptions.length ? '选择被动技能' : '正在读取…'"
        :disabled="!passiveSelectOptions.length" data-testid="autodc-skill" @update:model-value="patchState({ skillKey: $event ?? 'prc' })"
      />
      <small v-if="resolved.dc !== null" class="trpg-dice__small" data-testid="autodc-preview">自动填入：{{ resolved.note }} → DC {{ resolved.dc }}</small>
    </template>
  </div>
</template>
