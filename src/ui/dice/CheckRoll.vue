<script setup lang="ts">
import { computed, ref } from 'vue'
import { useActivityRollStore } from '../../stores/activity-roll'
import { useCampaignStore } from '../../stores/campaign'
import { useCheckMultiStore } from '../../stores/check-multi'
import type { CheckScope } from '../../stores/check-multi-helpers'
import { useCheckTrayStore, type ActorFilter } from '../../stores/check-tray'
import { isTrashed, useRosterStore } from '../../stores/roster'
import Combobox from '../kit/Combobox.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'
import AutoDcField from './AutoDcField.vue'
import CheckResult from './CheckResult.vue'
import ActivityQuickRoll from './ActivityQuickRoll.vue'
import ContestCheckRoll from './ContestCheckRoll.vue'
import GroupCheckRoll from './GroupCheckRoll.vue'
import { CHECK_KIND_OPTIONS, CHECK_MODE_OPTIONS, CHECK_SPECS, modeHint, signedNum } from './check-spec'
import type { CheckAdvMode, CheckKind } from '../../rules/kernel/checks'

defineProps<{ wide?: boolean }>()

const campaign = useCampaignStore()
const activityRoll = useActivityRollStore()
const multi = useCheckMultiStore()
const tray = useCheckTrayStore()
const roster = useRosterStore()
const optsOpen = ref(false)
const DEFAULT_ABILITY = '__default__'

const SCOPE_OPTIONS: Array<{ value: CheckScope; label: string }> = [
  { value: 'single', label: '单人' }, { value: 'group', label: '多人' }, { value: 'contest', label: '对抗' },
]

const CAT_OPTIONS: Array<{ value: ActorFilter; label: string }> = [
  { value: 'all', label: '全部' }, { value: 'party', label: '队伍' }, { value: 'npc', label: 'NPC' }, { value: 'enemy', label: '敌人' },
]
const DC_FROM_OPTIONS = [
  { value: 'damage', label: '按伤害算' }, { value: 'manual', label: '手填难度' }, { value: 'default', label: '默认 10' },
]

const hasKernel = computed(() => !!campaign.workspace?.data?.kernel)
const anyActorCount = computed(() => roster.rows.filter((r) => !isTrashed(r)).length)
const actorOptions = computed(() => tray.visibleActors.map((r) => ({
  value: r.id,
  label: r.name,
  ...(r.adjustments?.englishName ? { en: String(r.adjustments.englishName) } : {}),
  ...(r.cr !== null ? { badge: `CR ${r.cr}` } : r.level ? { badge: `${r.level}级` } : {}),
})))

const spec = computed(() => CHECK_SPECS[tray.target.kind])
const opts = computed(() => tray.options)

const abilityChoices = computed(() => (opts.value?.abilities ?? []).map((a) => ({
  value: a.key,
  label: `${a.label} (${signedNum(tray.target.kind === 'save' ? a.save : a.mod)})`,
})))
const skillChoices = computed(() => (opts.value?.skills ?? []).map((s) => ({
  value: s.key,
  label: s.label,
  badge: signedNum(s.total),
})))
const toolChoices = computed(() => (opts.value?.tools ?? []).map((t) => ({
  value: t.key,
  label: `${t.label} (${signedNum(t.total)})`,
})))
const tempAbilityChoices = computed(() => {
  const cur = currentItemAbility.value
  const curLabel = opts.value?.abilities.find((a) => a.key === cur)?.label ?? cur
  return [
    { value: DEFAULT_ABILITY, label: `默认（${curLabel || '自动'}）` },
    ...(opts.value?.abilities ?? []).map((a) => ({ value: a.key, label: `${a.label} (${signedNum(a.mod)})` })),
  ]
})

const currentItemAbility = computed(() => {
  if (!opts.value) return ''
  if (tray.target.kind === 'skill') return opts.value.skills.find((s) => s.key === tray.target.key)?.ability ?? ''
  if (tray.target.kind === 'tool') return opts.value.tools.find((t) => t.key === tray.target.key)?.ability ?? ''
  return ''
})

const summary = computed(() => {
  const o = opts.value
  if (!o) return { bonus: '—', note: '', ruleMode: 0, blocked: '' }
  const k = tray.target.kind, key = tray.target.key
  if (k === 'ability') {
    const a = o.abilities.find((x) => x.key === key)
    return { bonus: a ? signedNum(a.mod) : '—', note: '属性调整值', ruleMode: a?.checkMode ?? 0, blocked: a ? '' : '该人物没有这项属性' }
  }
  if (k === 'save') {
    const a = o.abilities.find((x) => x.key === key)
    return { bonus: a ? signedNum(a.save) : '—', note: '豁免加值', ruleMode: a?.saveMode ?? 0, blocked: a ? '' : '该人物没有这项豁免' }
  }
  if (k === 'skill') {
    const s = o.skills.find((x) => x.key === key)
    const abName = o.abilities.find((a) => a.key === (tray.draft.ability || s?.ability))?.label ?? ''
    return { bonus: s ? (tray.draft.ability && tray.draft.ability !== s.ability ? '按临时属性计算' : signedNum(s.total)) : '—', note: s ? `${abName} · 被动 ${s.passive}` : '', ruleMode: s?.mode ?? 0, blocked: s ? '' : '该人物没有这项技能' }
  }
  if (k === 'tool') {
    const t = o.tools.find((x) => x.key === key)
    return { bonus: t ? (tray.draft.ability && tray.draft.ability !== t.ability ? '按临时属性计算' : signedNum(t.total)) : '—', note: t ? '工具熟练' : '', ruleMode: t?.mode ?? 0, blocked: o.tools.length ? (t ? '' : '该人物没有这项工具') : '该人物没有工具熟练' }
  }
  if (k === 'initiative') {
    if (!o.init) return { bonus: '—', note: '', ruleMode: 0, blocked: '该人物没有先攻属性' }
    return { bonus: o.init.fixed !== null ? `固定 ${o.init.fixed}` : signedNum(o.init.total), note: '先攻加值', ruleMode: o.init.mode, blocked: '' }
  }
  if (k === 'concentration') {
    if (!o.concentration) return { bonus: '—', note: '', ruleMode: 0, blocked: '该人物不支持专注检定' }
    const effs = o.concentration.effects.map((e) => e.name).join('、')
    return { bonus: signedNum(o.concentration.save), note: effs ? `专注中：${effs}` : '当前未专注（只读试掷）', ruleMode: o.concentration.mode, blocked: '' }
  }
  if (!o.death) return { bonus: '—', note: '', ruleMode: 0, blocked: '该人物不支持死亡豁免' }
  return { bonus: '+0', note: `当前：成 ${o.death.success} · 败 ${o.death.failure}`, ruleMode: o.death.mode, blocked: o.death.available ? '' : (o.death.reason ?? '当前无需死亡豁免') }
})

const damageDc = computed(() => {
  const raw = String(tray.draft.damage ?? '').trim()
  const dmg = Number(raw)
  if (!Number.isFinite(dmg) || dmg < 0 || raw === '') return null
  return Math.max(10, Math.floor(dmg / 2))
})

const rollBtnLabel = computed(() => {
  if (tray.rolling) return '掷骰中…'
  const o = opts.value
  if (!o) return `掷${spec.value.label}`
  const k = tray.target.kind
  if (k === 'ability') return `掷${o.abilities.find((a) => a.key === tray.target.key)?.label ?? ''}检定`
  if (k === 'save') return `掷${o.abilities.find((a) => a.key === tray.target.key)?.label ?? ''}豁免`
  if (k === 'skill') return `掷${o.skills.find((s) => s.key === tray.target.key)?.label ?? ''}检定`
  if (k === 'tool') return `掷${o.tools.find((t) => t.key === tray.target.key)?.label ?? '工具'}检定`
  if (k === 'initiative') return '掷先攻'
  if (k === 'concentration') return '掷专注检定'
  return '掷死亡豁免'
})

const canRoll = computed(() => !tray.rolling && !tray.confirming && !tray.pending && !tray.optionsLoading && !!opts.value && !summary.value.blocked && !(tray.target.kind === 'tool' && !tray.target.key))
</script>

<template>
  <div class="trpg-dice__body trpg-dcheck">
    <p v-if="!hasKernel" class="trpg-dice__empty">请先新建或载入一个 D&D 5e 战役，才能使用人物掷骰。</p>
    <p v-else-if="!anyActorCount" class="trpg-dice__empty">当前战役还没有人物，请先去「人物」页新建或导入人物。</p>
    <template v-else>
      <div v-if="tray.queued" class="trpg-dcheck__queued" role="alert" data-testid="check-queued">
        <span>当前有{{ tray.pending ? '待确认应用的结果' : '正在进行的掷骰' }}，要放弃并切到「{{ tray.queued.label }}」吗？</span>
        <div class="trpg-dcheck__queued-acts">
          <button type="button" class="trpg-btn trpg-btn--small" @click="tray.keepCurrent()">继续当前</button>
          <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" @click="tray.discardAndApply()">放弃并切换</button>
        </div>
      </div>

      <div class="trpg-dcheck__scope">
        <Segmented :model-value="multi.scope" label="掷骰范围" :options="SCOPE_OPTIONS" data-testid="check-scope" @update:model-value="activityRoll.clear(); multi.setScope($event as CheckScope)" />
      </div>

      <ActivityQuickRoll v-if="activityRoll.active && multi.scope === 'single'" />
      <GroupCheckRoll v-else-if="multi.scope === 'group'" :wide="wide" />
      <ContestCheckRoll v-else-if="multi.scope === 'contest'" :wide="wide" />
      <template v-else>
      <section class="trpg-dcheck__picker">
        <Segmented :model-value="tray.target.category" label="对象类别" :options="CAT_OPTIONS" @update:model-value="tray.setCategory($event as ActorFilter)" />
        <Combobox
          :model-value="tray.target.actorId ?? ''" label="选择人物" placeholder="搜索或选择人物…"
          :options="actorOptions" data-testid="check-actor" @update:model-value="tray.setActor($event || null)"
        />
      </section>

      <section class="trpg-dcheck__mode-row">
        <SelectField
          :model-value="tray.target.kind" label="检定模式" :options="CHECK_KIND_OPTIONS"
          data-testid="check-kind" @update:model-value="tray.setKind($event as CheckKind)"
        />
        <SelectField
          v-if="tray.target.kind === 'ability' || tray.target.kind === 'save'"
          :model-value="tray.target.key" label="选择属性" :options="abilityChoices" :disabled="!abilityChoices.length"
          data-testid="check-key" @update:model-value="tray.setKey($event ?? '')"
        />
        <Combobox
          v-else-if="tray.target.kind === 'skill'"
          :model-value="tray.target.key" label="选择技能" placeholder="搜索技能…" :options="skillChoices"
          data-testid="check-key" @update:model-value="tray.setKey($event ?? '')"
        />
        <SelectField
          v-else-if="tray.target.kind === 'tool'"
          :model-value="tray.target.key" label="选择工具" :options="toolChoices" :placeholder="toolChoices.length ? '选择工具' : '无工具熟练'"
          :disabled="!toolChoices.length" data-testid="check-key" @update:model-value="tray.setKey($event ?? '')"
        />
        <span v-else class="trpg-dcheck__status-tag">{{ summary.note || spec.label }}</span>
      </section>

      <p v-if="tray.optionsLoading" class="trpg-dice__small" role="status">正在读取人物规则数据…</p>
      <p v-else-if="tray.optionsError" class="trpg-field__error" role="alert">{{ tray.optionsError }}</p>
      <template v-else-if="opts">
        <div class="trpg-dcheck__meta">
          <span>规则加值 <b data-testid="check-rule-bonus">{{ summary.bonus }}</b><small v-if="summary.note && spec.needsKey"> · {{ summary.note }}</small><small v-if="tray.draft.dc && !optsOpen" data-testid="check-dc-shown"> · 难度 <b>{{ tray.draft.dc }}</b></small></span>
          <button
            type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet"
            :aria-expanded="optsOpen" data-testid="check-opts-toggle" @click="optsOpen = !optsOpen"
          >
本次选项 <Icon :name="optsOpen ? 'caret-up' : 'caret-down'" :size="12" />
</button>
        </div>

        <div v-if="optsOpen || tray.target.kind === 'concentration'" class="trpg-dcheck__opts">
          <div v-if="spec.supportsAbilityOverride" class="trpg-dcheck__opt">
            <span>本次改用属性</span>
            <SelectField
              :model-value="tray.draft.ability || DEFAULT_ABILITY" label="本次改用属性" :options="tempAbilityChoices"
              data-testid="check-temp-ability" @update:model-value="tray.draft.ability = $event && $event !== DEFAULT_ABILITY ? $event : null"
            />
          </div>

          <template v-if="tray.target.kind === 'concentration'">
            <div class="trpg-dcheck__opt">
              <span>专注难度</span>
              <Segmented v-model="tray.draft.dcFrom" label="专注难度来源" :options="DC_FROM_OPTIONS" />
            </div>
            <label v-if="tray.draft.dcFrom === 'damage'" class="trpg-dcheck__opt">
              <span>本次伤害</span>
              <div class="trpg-dcheck__inline">
                <input v-model="tray.draft.damage" type="number" min="0" class="trpg-input" placeholder="留空按 10，如 24" data-testid="check-damage" @keydown.stop />
                <small class="trpg-dice__small">{{ damageDc !== null ? `→ 难度 ${damageDc}` : '自动取 max(10, 伤害÷2)' }}</small>
              </div>
            </label>
            <label v-else-if="tray.draft.dcFrom === 'manual'" class="trpg-dcheck__opt">
              <span>目标难度 DC</span>
              <input v-model="tray.draft.dc" type="number" min="0" class="trpg-input" placeholder="手填 DC，如 15" data-testid="check-dc" @keydown.stop />
            </label>
          </template>

          <AutoDcField
            v-else-if="spec.supportsDc" target="singleDc" :dc="tray.draft.dc" input-test-id="check-dc"
            @update:dc="tray.draft.dc = $event"
          />

          <label v-if="spec.supportsBonus" class="trpg-dcheck__opt">
            <span>本次额外加值</span>
            <input v-model="tray.draft.bonus" type="text" class="trpg-input" placeholder="数字或骰式，如 +1d4 或 -2" data-testid="check-bonus" @keydown.stop />
          </label>
        </div>

        <div class="trpg-dcheck__adv">
          <Segmented
            :model-value="tray.draft.mode" label="d20 掷法" :options="CHECK_MODE_OPTIONS"
            @update:model-value="tray.draft.mode = $event as CheckAdvMode"
          />
          <small v-if="modeHint(summary.ruleMode)" class="trpg-dice__small" data-testid="check-rule-mode">{{ modeHint(summary.ruleMode) }}</small>
        </div>

        <p v-if="summary.blocked" class="trpg-dcheck__warn" data-testid="check-blocked">{{ summary.blocked }}</p>
        <p v-if="tray.rollError" class="trpg-field__error" role="alert" data-testid="check-error">{{ tray.rollError }}</p>

        <button
          class="trpg-btn trpg-btn--primary trpg-dice__roll" type="button"
          :disabled="!canRoll" data-testid="check-roll-btn" @click="tray.roll()"
        >
<Icon name="dice-five" :size="20" />{{ rollBtnLabel }}
</button>
      </template>

      <CheckResult v-if="!wide && tray.result" />
      </template>
    </template>
  </div>
</template>
