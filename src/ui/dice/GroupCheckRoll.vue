<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { CheckAdvMode, CheckKind } from '../../rules/kernel/checks'
import { useCheckMultiStore } from '../../stores/check-multi'
import { isTrashed, useRosterStore } from '../../stores/roster'
import Combobox from '../kit/Combobox.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'
import ActorMultiPicker from './ActorMultiPicker.vue'
import AutoDcField from './AutoDcField.vue'
import { CHECK_MODE_OPTIONS, CHECK_SPECS, GROUP_KIND_OPTIONS, signedNum } from './check-spec'
import GroupCheckResult from './GroupCheckResult.vue'

defineProps<{ wide?: boolean }>()
const multi = useCheckMultiStore()
const roster = useRosterStore()
const optsOpen = ref(false)
const DEFAULT_ABILITY = '__default__'

const seedId = computed(() => multi.groupIds[0] ?? roster.rows.find((r) => !isTrashed(r))?.id ?? null)
watch(seedId, (id) => { if (id) void multi.ensureActorOptions(id) }, { immediate: true })
const seedOpts = computed(() => (seedId.value ? multi.optsCache[seedId.value] ?? null : null))
const spec = computed(() => CHECK_SPECS[multi.groupKind])

const abilityChoices = computed(() => (seedOpts.value?.abilities ?? []).map((a) => ({ value: a.key, label: a.label })))
const skillChoices = computed(() => (seedOpts.value?.skills ?? []).map((s) => ({ value: s.key, label: s.label })))
const toolChoices = computed(() => (seedOpts.value?.tools ?? []).map((t) => ({ value: t.key, label: t.label })))
const tempAbilityChoices = computed(() => [
  { value: DEFAULT_ABILITY, label: '默认（按各自技能/工具属性）' },
  ...(seedOpts.value?.abilities ?? []).map((a) => ({ value: a.key, label: `${a.label} (${signedNum(a.mod)})` })),
])

const rollLabel = computed(() => {
  if (multi.groupRolling) return '全员掷骰中…'
  const n = multi.groupIds.length
  if (multi.groupKind === 'initiative') return `全员掷先攻 (${n} 人)`
  if (multi.groupKind === 'save') {
    const ab = seedOpts.value?.abilities.find((a) => a.key === multi.groupKey)?.label ?? ''
    return `全员掷${ab}豁免 (${n} 人)`
  }
  if (multi.groupKind === 'skill') {
    const sk = seedOpts.value?.skills.find((s) => s.key === multi.groupKey)?.label ?? ''
    return `全员掷${sk} (${n} 人)`
  }
  return `全员掷${spec.value.label} (${n} 人)`
})
</script>

<template>
  <div class="trpg-dmulti">
    <ActorMultiPicker
      :selected-ids="multi.groupIds" title="已选参检人" testid-prefix="group"
      @toggle="multi.toggleGroupActor($event)" @quick="(p, cat) => multi.quickSelectGroup(p, cat)"
    />

    <section class="trpg-dcheck__mode-row">
      <SelectField
        :model-value="multi.groupKind" label="群体检定模式" :options="GROUP_KIND_OPTIONS"
        data-testid="group-kind" @update:model-value="multi.setGroupKind($event as CheckKind)"
      />
      <SelectField
        v-if="multi.groupKind === 'ability' || multi.groupKind === 'save'"
        :model-value="multi.groupKey" label="选择属性" :options="abilityChoices" :disabled="!abilityChoices.length"
        data-testid="group-key" @update:model-value="multi.groupKey = $event ?? ''"
      />
      <Combobox
        v-else-if="multi.groupKind === 'skill'"
        :model-value="multi.groupKey" label="选择技能" placeholder="搜索技能…" :options="skillChoices"
        data-testid="group-key" @update:model-value="multi.groupKey = $event ?? ''"
      />
      <SelectField
        v-else-if="multi.groupKind === 'tool'"
        :model-value="multi.groupKey" label="选择工具" :options="toolChoices" :placeholder="toolChoices.length ? '选择工具' : '参照人无工具'"
        :disabled="!toolChoices.length" data-testid="group-key" @update:model-value="multi.groupKey = $event ?? ''"
      />
      <span v-else class="trpg-dcheck__status-tag">1d20 + 各自先攻加值（自动排序）</span>
    </section>

    <div class="trpg-dcheck__meta">
      <span>按每位人物各自真实规则与属性分别掷骰</span>
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :aria-expanded="optsOpen" data-testid="group-opts-toggle" @click="optsOpen = !optsOpen">
        本次选项 <Icon :name="optsOpen ? 'caret-up' : 'caret-down'" :size="12" />
      </button>
    </div>

    <div v-if="optsOpen" class="trpg-dcheck__opts">
      <div v-if="spec.supportsAbilityOverride" class="trpg-dcheck__opt">
        <span>本次改用属性</span>
        <SelectField
          :model-value="multi.groupDraft.ability || DEFAULT_ABILITY" label="本次改用属性" :options="tempAbilityChoices"
          @update:model-value="multi.groupDraft.ability = $event && $event !== DEFAULT_ABILITY ? $event : null"
        />
      </div>
      <AutoDcField v-if="spec.supportsDc" target="groupDc" :dc="multi.groupDraft.dc" input-test-id="group-dc" @update:dc="multi.groupDraft.dc = $event" />
      <label class="trpg-dcheck__opt">
        <span>本次额外加值</span>
        <input v-model="multi.groupDraft.bonus" type="text" class="trpg-input" placeholder="如 +1d4 或 -2" @keydown.stop />
      </label>
    </div>

    <div class="trpg-dcheck__adv">
      <Segmented :model-value="multi.groupDraft.mode" label="全组 d20 掷法" :options="CHECK_MODE_OPTIONS" @update:model-value="multi.groupDraft.mode = $event as CheckAdvMode" />
    </div>

    <p v-if="multi.groupError" class="trpg-field__error" role="alert">{{ multi.groupError }}</p>

    <button
      class="trpg-btn trpg-btn--primary trpg-dice__roll" type="button"
      :disabled="!multi.groupIds.length || multi.groupRolling" data-testid="group-roll-btn" @click="multi.rollGroup()"
    >
      <Icon name="dice-five" :size="20" />{{ rollLabel }}
    </button>

    <GroupCheckResult v-if="!wide && multi.groupResult" />
  </div>
</template>
