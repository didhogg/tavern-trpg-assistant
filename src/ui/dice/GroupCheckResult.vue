<script setup lang="ts">
import { computed, ref } from 'vue'
import { ROSTER_CATEGORY_LABELS } from '../../rules/kernel/people-roster'
import { useCheckMultiStore } from '../../stores/check-multi'
import { evaluateGroupSummary, saveDamageRef } from '../../stores/check-multi-helpers'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'

const multi = useCheckMultiStore()
const detailId = ref<string | null>(null)
const dmgOpen = ref(false)
const CAT_LABEL: Readonly<Record<string, string>> = ROSTER_CATEGORY_LABELS
const ON_SAVE_OPTS = [
  { value: 'half', label: '成功减半（向下取整）' },
  { value: 'none', label: '成功免伤（0 伤）' },
]

const res = computed(() => multi.groupResult)
const summary = computed(() => (res.value ? evaluateGroupSummary(res.value.items, res.value.kind, res.value.target) : null))
const dmgNum = computed(() => {
  const s = String(multi.groupDamage.amount ?? '').trim()
  if (s === '') return null
  const n = Number(s)
  return Number.isFinite(n) && n >= 0 ? n : null
})
const fillLabel = computed(() => (multi.fillState === 'done' ? '已填入 ✓' : multi.fillState === 'failed' ? '尚未填入，再试一次' : '填入酒馆输入框'))
</script>

<template>
  <section v-if="res" class="trpg-dcheck__res trpg-dmulti__res" aria-label="多人检定结果" aria-live="polite" data-testid="group-result">
    <div class="trpg-dmulti__res-head">
      <div class="trpg-dmulti__res-title">
        <strong>{{ res.kind === 'initiative' ? `先攻顺位 · 共 ${res.items.length} 人` : `群体${res.label} · ${res.items.length} 人` }}</strong>
        <span v-if="res.kind !== 'initiative' && summary" class="trpg-dmulti__res-sub">
          <template v-if="res.target !== null">
            成功 {{ summary.passCount }} / 失败 {{ summary.failCount }}
            <span v-if="summary.groupPass !== null" class="trpg-badge" :data-tone="summary.groupPass ? 'success' : 'danger'" data-testid="group-verdict">
              {{ summary.groupPass ? '群体检定通过（≥半数）' : '群体检定未过' }}
            </span>
          </template>
          <template v-else>填写难度 DC 即可标出成功/失败</template>
          <small v-if="res.dcNote" class="trpg-dice__small"> · {{ res.dcNote }}</small>
        </span>
      </div>
      <label v-if="res.kind !== 'initiative'" class="trpg-dmulti__dc-inline">
        <span>DC</span>
        <input
          type="number" min="0" class="trpg-input" placeholder="—"
          :value="res.target ?? ''" data-testid="group-live-dc"
          @input="multi.setGroupLiveDc(($event.target as HTMLInputElement).value)" @keydown.stop
        />
      </label>
    </div>

    <div v-if="res.kind === 'save'" class="trpg-dmulti__dmg-bar">
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" data-testid="group-dmg-toggle" @click="dmgOpen = !dmgOpen">
        伤害参考（选填）<Icon :name="dmgOpen ? 'caret-up' : 'caret-down'" :size="12" />
      </button>
      <div v-if="dmgOpen" class="trpg-dmulti__dmg-row">
        <input v-model="multi.groupDamage.amount" type="number" min="0" class="trpg-input" placeholder="伤害值，如 28" data-testid="group-dmg-input" @keydown.stop />
        <SelectField v-model="multi.groupDamage.onSave" label="豁免成功伤害规则" :options="ON_SAVE_OPTS" />
      </div>
    </div>

    <ul class="trpg-dmulti__rows" data-testid="group-result-rows">
      <li v-for="(row, idx) in res.items" :key="row.actorId" class="trpg-dmulti__row">
        <div class="trpg-dmulti__row-main">
          <span v-if="res.kind === 'initiative'" class="trpg-dmulti__rank">#{{ idx + 1 }}</span>
          <span v-else-if="row.roll && res.target !== null" class="trpg-dmulti__mark" :class="row.roll.total >= res.target ? 'is-pass' : 'is-fail'">
            {{ row.roll.total >= res.target ? '✓' : '✗' }}
          </span>
          <span v-else class="trpg-dmulti__mark">•</span>

          <b class="trpg-dmulti__total" :class="{ 'is-nat20': row.roll?.natural === 20, 'is-nat1': row.roll?.natural === 1 }">{{ row.roll ? row.roll.total : '!' }}</b>

          <span class="trpg-dmulti__who">
            <span class="trpg-dmulti__name">{{ row.name }}<span class="trpg-badge">{{ CAT_LABEL[row.category] }}</span></span>
            <small v-if="row.error" class="trpg-field__error">{{ row.error }}</small>
            <small v-else class="trpg-dice__small">
              {{ row.line }}
              <template v-if="row.tied"> · <b class="trpg-warn">同分</b></template>
              <template v-if="res.kind === 'save' && row.roll && res.target !== null && dmgNum !== null">
                · <b>参考 −{{ saveDamageRef(dmgNum, row.roll.total >= res.target, multi.groupDamage.onSave) }}</b>
              </template>
            </small>
          </span>

          <button v-if="row.details.length" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" @click="detailId = detailId === row.actorId ? null : row.actorId">明细</button>
          <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :disabled="multi.groupRolling" @click="multi.rerollGroupMember(row.actorId)">重掷</button>
        </div>
        <div v-if="detailId === row.actorId" class="trpg-dmulti__row-detail">
          <p v-for="(d, di) in row.details" :key="di" class="trpg-dice__small">{{ d }}</p>
        </div>
      </li>
    </ul>

    <p v-if="res.kind === 'initiative'" class="trpg-dice__small">当前仅排序与记录，P9 战斗上线后将支持写入战斗轮次表。</p>

    <div class="trpg-dcheck__acts">
      <button type="button" class="trpg-btn trpg-btn--small" :disabled="multi.groupRolling" data-testid="group-reroll-all" @click="multi.rollGroup()">再掷全组</button>
      <span class="trpg-dcheck__spacer" />
      <button type="button" class="trpg-btn trpg-btn--small" data-testid="group-copy" @click="multi.exportResult('group', 'copy')">{{ multi.copied ? '已复制 ✓' : '复制' }}</button>
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" data-testid="group-fill" @click="multi.exportResult('group', 'fill')">{{ fillLabel }}</button>
    </div>
  </section>
</template>
