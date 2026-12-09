<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { CheckAdvMode, CheckKind } from '../../rules/kernel/checks'
import { useCheckMultiStore } from '../../stores/check-multi'
import { defaultKeyFor } from '../../stores/check-tray-helpers'
import type { ActorFilter } from '../../stores/check-tray'
import { isTrashed, useRosterStore } from '../../stores/roster'
import Combobox from '../kit/Combobox.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'
import ActorMultiPicker from './ActorMultiPicker.vue'
import { CHECK_MODE_OPTIONS, CONTEST_KIND_OPTIONS, signedNum } from './check-spec'
import ContestCheckResult from './ContestCheckResult.vue'

defineProps<{ wide?: boolean }>()
const multi = useCheckMultiStore()
const roster = useRosterStore()
const initCat = ref<ActorFilter>('all')
const initOptsOpen = ref(false)
const defOptsOpen = ref(false)
const DEFAULT_ABILITY = '__default__'

const CAT_OPTIONS: Array<{ value: ActorFilter; label: string }> = [
  { value: 'all', label: '全部' }, { value: 'party', label: '队伍' }, { value: 'npc', label: 'NPC' }, { value: 'enemy', label: '敌人' },
]
const DEF_MODE_OPTIONS = [
  { value: 'active', label: '掷骰对抗' },
  { value: 'passive', label: '用被动值对抗' },
]

const initActorOptions = computed(() => roster.rows
  .filter((r) => !isTrashed(r) && (initCat.value === 'all' || r.category === initCat.value))
  .map((r) => ({
    value: r.id,
    label: r.name,
    ...(r.adjustments?.englishName ? { en: String(r.adjustments.englishName) } : {}),
    ...(r.cr !== null ? { badge: `CR ${r.cr}` } : r.level ? { badge: `${r.level}级` } : {}),
  })))

watch(() => multi.initiator.actorId, (id) => { if (id) void multi.ensureActorOptions(id) }, { immediate: true })
const defSeedId = computed(() => multi.defenderIds[0] ?? roster.rows.find((r) => !isTrashed(r))?.id ?? null)
watch(defSeedId, (id) => { if (id) void multi.ensureActorOptions(id) }, { immediate: true })

const initOpts = computed(() => (multi.initiator.actorId ? multi.optsCache[multi.initiator.actorId] ?? null : null))
const defOpts = computed(() => (defSeedId.value ? multi.optsCache[defSeedId.value] ?? null : null))

const choicesFor = (opts: typeof initOpts.value, kind: CheckKind, passive = false) => {
  if (!opts) return []
  if (kind === 'ability' || kind === 'save') return opts.abilities.map((a) => ({ value: a.key, label: `${a.label} (${signedNum(kind === 'save' ? a.save : a.mod)})` }))
  if (kind === 'skill') return opts.skills.map((s) => ({ value: s.key, label: s.label, badge: passive ? `被动 ${s.passive}` : signedNum(s.total) }))
  return opts.tools.map((t) => ({ value: t.key, label: `${t.label} (${signedNum(t.total)})` }))
}
const initChoices = computed(() => choicesFor(initOpts.value, multi.initiator.kind))
const defChoices = computed(() => choicesFor(defOpts.value, multi.usePassiveDefender ? 'skill' : multi.defenderKind, multi.usePassiveDefender))
const tempAbilities = (opts: typeof initOpts.value) => [
  { value: DEFAULT_ABILITY, label: '默认（按各自技能/工具属性）' },
  ...(opts?.abilities ?? []).map((a) => ({ value: a.key, label: `${a.label} (${signedNum(a.mod)})` })),
]

function setInitiatorKind(kind: CheckKind): void {
  multi.initiator.kind = kind
  multi.initiator.ability = null
  multi.initiator.key = defaultKeyFor(kind, initOpts.value, multi.initiator.key)
}
function setDefenderKind(kind: CheckKind): void {
  multi.defenderKind = kind
  multi.defenderAbility = null
  multi.defenderKey = defaultKeyFor(kind, defOpts.value, multi.defenderKey)
}
function setPassiveMode(mode: string): void {
  multi.usePassiveDefender = mode === 'passive'
  if (multi.usePassiveDefender) {
    multi.defenderKind = 'skill'
    multi.defenderKey = defaultKeyFor('skill', defOpts.value, multi.defenderKey || 'prc')
  }
}
</script>

<template>
  <div class="trpg-dmulti">
    <section class="trpg-dcontest__box">
      <div class="trpg-dcontest__head">
        <strong>发起方（主动方）</strong>
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" @click="initOptsOpen = !initOptsOpen">
          选项 <Icon :name="initOptsOpen ? 'caret-up' : 'caret-down'" :size="12" />
        </button>
      </div>
      <Segmented v-model="initCat" label="发起方类别" :options="CAT_OPTIONS" />
      <Combobox
        :model-value="multi.initiator.actorId" label="发起方人物" placeholder="选择发起方…"
        :options="initActorOptions" data-testid="contest-init-actor" @update:model-value="multi.initiator.actorId = $event || ''"
      />
      <div class="trpg-dcheck__mode-row">
        <SelectField :model-value="multi.initiator.kind" label="发起方检定" :options="CONTEST_KIND_OPTIONS" data-testid="contest-init-kind" @update:model-value="setInitiatorKind($event as CheckKind)" />
        <Combobox v-if="multi.initiator.kind === 'skill'" :model-value="multi.initiator.key" label="发起方技能" :options="initChoices" data-testid="contest-init-key" @update:model-value="multi.initiator.key = $event ?? ''" />
        <SelectField v-else :model-value="multi.initiator.key" label="发起方具体项" :options="initChoices" data-testid="contest-init-key" @update:model-value="multi.initiator.key = $event ?? ''" />
      </div>
      <div v-if="initOptsOpen" class="trpg-dcheck__opts">
        <SelectField v-if="multi.initiator.kind === 'skill' || multi.initiator.kind === 'tool'" :model-value="multi.initiator.ability || DEFAULT_ABILITY" label="发起方临时属性" :options="tempAbilities(initOpts)" @update:model-value="multi.initiator.ability = $event && $event !== DEFAULT_ABILITY ? $event : null" />
        <input v-model="multi.initiator.bonus" type="text" class="trpg-input" placeholder="发起方额外加值，如 +1d4" @keydown.stop />
      </div>
      <div class="trpg-dcheck__adv">
        <Segmented :model-value="multi.initiator.mode" label="发起方优劣势" :options="CHECK_MODE_OPTIONS" @update:model-value="multi.initiator.mode = $event as CheckAdvMode" />
      </div>
    </section>

    <section class="trpg-dcontest__box">
      <div class="trpg-dcontest__head">
        <strong>应对方（防御方 · 支持 1 人或多人）</strong>
        <button v-if="!multi.usePassiveDefender" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" @click="defOptsOpen = !defOptsOpen">
          选项 <Icon :name="defOptsOpen ? 'caret-up' : 'caret-down'" :size="12" />
        </button>
      </div>
      <Segmented :model-value="multi.usePassiveDefender ? 'passive' : 'active'" label="应对方式" :options="DEF_MODE_OPTIONS" data-testid="contest-def-mode" @update:model-value="setPassiveMode($event ?? 'active')" />
      <ActorMultiPicker
        :selected-ids="multi.defenderIds" title="已选应对方" :show-combat-preset="false" testid-prefix="contest-def"
        @toggle="multi.toggleDefenderActor($event)" @quick="(p, cat) => multi.quickSelectDefender(p, cat)"
      />
      <div class="trpg-dcheck__mode-row">
        <SelectField v-if="!multi.usePassiveDefender" :model-value="multi.defenderKind" label="应对方检定" :options="CONTEST_KIND_OPTIONS" data-testid="contest-def-kind" @update:model-value="setDefenderKind($event as CheckKind)" />
        <span v-else class="trpg-dcheck__status-tag">被动技能对抗</span>
        <Combobox v-if="multi.usePassiveDefender || multi.defenderKind === 'skill'" :model-value="multi.defenderKey" label="应对方技能" :options="defChoices" data-testid="contest-def-key" @update:model-value="multi.defenderKey = $event ?? ''" />
        <SelectField v-else :model-value="multi.defenderKey" label="应对方具体项" :options="defChoices" data-testid="contest-def-key" @update:model-value="multi.defenderKey = $event ?? ''" />
      </div>
      <div v-if="defOptsOpen && !multi.usePassiveDefender" class="trpg-dcheck__opts">
        <SelectField v-if="multi.defenderKind === 'skill' || multi.defenderKind === 'tool'" :model-value="multi.defenderAbility || DEFAULT_ABILITY" label="应对方临时属性" :options="tempAbilities(defOpts)" @update:model-value="multi.defenderAbility = $event && $event !== DEFAULT_ABILITY ? $event : null" />
        <input v-model="multi.defenderBonus" type="text" class="trpg-input" placeholder="应对方额外加值，如 +2" @keydown.stop />
      </div>
      <div v-if="!multi.usePassiveDefender" class="trpg-dcheck__adv">
        <Segmented :model-value="multi.defenderMode" label="应对方优劣势" :options="CHECK_MODE_OPTIONS" @update:model-value="multi.defenderMode = $event as CheckAdvMode" />
      </div>
    </section>

    <p v-if="multi.contestError" class="trpg-field__error" role="alert">{{ multi.contestError }}</p>

    <button
      class="trpg-btn trpg-btn--primary trpg-dice__roll" type="button"
      :disabled="!multi.initiator.actorId || !multi.defenderIds.length || multi.contestRolling"
      data-testid="contest-roll-btn" @click="multi.rollContest()"
    >
      <Icon name="scales" :size="20" />{{ multi.contestRolling ? '对抗掷骰中…' : `开始对抗掷骰 (${multi.defenderIds.length} 名应对方)` }}
    </button>

    <ContestCheckResult v-if="!wide && multi.contestResult" />
  </div>
</template>
