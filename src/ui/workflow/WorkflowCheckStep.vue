<script setup lang="ts">
import { computed } from 'vue'
import type { ActionTokenTarget } from '../../core/action-map/types'
import { effectiveHitOf, effectiveSavePassedOf } from '../../stores/action-workflow-helpers'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import type { CheckAdvMode } from '../../rules/kernel/checks'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'

const wf = useActionWorkflowStore()
const p = computed(() => wf.prep)
const modeOpts = [
  { value: 'rule', label: '按规则' },
  { value: 'adv', label: '优势' },
  { value: 'dis', label: '劣势' },
]

function targetOptionsForAttack() {
  return [
    { value: '', label: '未指定目标' },
    ...wf.actionTargets.map((t) => ({
      value: t.id,
      label: `${t.name}${t.kind === 'token' ? '（棋子）' : t.kind === 'manual' ? '（手填）' : ''} (AC ${t.ac ?? '-'})`,
    })),
  ]
}

function attackTargetValue(row: { index: number; targetId: string | null }): string {
  return wf.attackTargetMap[row.index] ?? (row.targetId ? `p:${row.targetId}` : '')
}

function updateAttack(id: string, patch: { targetId?: string | null; mode?: CheckAdvMode; bonus?: string; acOverride?: number | null; manualHit?: boolean | null }): void {
  void wf.updateAttack(id, patch)
}

const tokenTargets = computed(() => wf.actionTargets.filter((t): t is ActionTokenTarget => t.kind === 'token'))
const activeSaveAb = computed(() => wf.saveAbility || p.value?.saveSpec?.abilities[0]?.key || 'dex')
function tokenSaveOf(id: string) { return wf.mapDraft.tokenSaves[id] ?? null }
function tokenSaveMod(t: ActionTokenTarget): number | null { return t.saveMods[activeSaveAb.value] ?? null }

function updateSave(actorId: string, patch: { mode?: CheckAdvMode; manualPassed?: boolean | null }): void {
  void wf.updateSave(actorId, patch)
}
</script>

<template>
  <div v-if="p" class="wf-step" data-testid="wf-step-check">
    <template v-if="p.selected.hasAttack">
      <div class="wf-bar">
        <b>攻击命中列表（{{ wf.attacks.length }} 发）</b>
        <span class="wf-gap" />
        <button type="button" class="trpg-btn trpg-btn--small" :disabled="wf.busy" data-testid="wf-add-ray" @click="wf.addAttackRay()">+ 加一发</button>
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="wf.busy" data-testid="wf-roll-all-attacks" @click="wf.rollAllAttacks()">全部掷命中</button>
      </div>
      <div v-for="(row, idx) in wf.attacks" :key="row.id" class="wf-card" :data-testid="`wf-atk-row-${idx}`">
        <div class="wf-card-head">
          <b>第 {{ idx + 1 }} 发</b>
          <SelectField
            v-if="wf.actionTargets.length"
            :model-value="attackTargetValue(row)"
            label="攻击目标"
            :options="targetOptionsForAttack()"
            :disabled="wf.busy"
            @update:model-value="void wf.setAttackTarget(row.id, String($event ?? ''))"
          />
          <label class="wf-inline-field">目标 AC
            <input
              type="number"
              class="trpg-input wf-num"
              :placeholder="String(row.targetId ? wf.targetsMap[row.targetId]?.ac ?? '-' : '-')"
              :value="row.targetAcOverride ?? ''"
              @change="updateAttack(row.id, { acOverride: ($event.target as HTMLInputElement).value ? Number(($event.target as HTMLInputElement).value) : null })"
            >
          </label>
          <button v-if="wf.attacks.length > 1" type="button" class="ps-link-btn" @click="wf.removeAttackRay(row.id)">删除</button>
        </div>
        <div class="wf-roll-controls">
          <Segmented :model-value="row.mode" :options="modeOpts" label="优劣势" @update:model-value="updateAttack(row.id, { mode: $event as CheckAdvMode })" />
          <input
            type="text"
            class="trpg-input wf-bonus"
            placeholder="加值如 +1d4"
            :value="row.bonus"
            @change="updateAttack(row.id, { bonus: ($event.target as HTMLInputElement).value })"
          >
          <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="wf.busy" :data-testid="`wf-roll-atk-${idx}`" @click="wf.rollOneAttack(row.id)">
            {{ row.result ? '重掷' : '掷命中' }}
          </button>
        </div>
        <div class="wf-verdict-row">
          <span v-if="!row.result && row.manualHit === null" class="wf-req-tag" data-testid="wf-req-atk">
            <Icon name="warning" :size="13" /> 待掷骰或手动判定
          </span>
          <span v-else-if="row.result" class="wf-roll-num">
            <b>{{ row.result.total }}</b>
            <small>（{{ row.result.formula }}<template v-if="row.result.targetAc !== null"> vs AC {{ row.result.targetAc }}</template>）</small>
            <em v-if="row.result.critical && effectiveHitOf(row)" class="wf-tag wf-tag--crit">暴击!</em>
            <em v-else-if="effectiveHitOf(row)" class="wf-tag wf-tag--hit">命中</em>
            <em v-else class="wf-tag wf-tag--miss">未中</em>
          </span>
          <span class="wf-gap" />
          <button type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-selected': effectiveHitOf(row) }" :data-testid="`wf-force-hit-${idx}`" @click="updateAttack(row.id, { manualHit: true })">改判命中</button>
          <button type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-selected': !effectiveHitOf(row) }" :data-testid="`wf-force-miss-${idx}`" @click="updateAttack(row.id, { manualHit: false })">改判未中</button>
        </div>
      </div>
    </template>

    <template v-else-if="p.selected.hasSave && p.saveSpec">
      <div class="wf-bar">
        <b>目标豁免（DC {{ p.saveSpec.dc }} · {{ p.saveSpec.onSaveLabel }}）</b>
        <span class="wf-gap" />
        <SelectField v-if="p.saveSpec.abilities.length > 1" v-model="wf.saveAbility" label="豁免属性" :options="p.saveSpec.abilities.map((a) => ({ value: a.key, label: a.label }))" />
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="wf.busy || !wf.saves.length" data-testid="wf-roll-all-saves" @click="wf.rollSaves()">全体掷豁免</button>
      </div>
      <p v-if="!wf.saves.length" class="ps-drawer-note">已选择不结算具体目标，可直接进入下一步。</p>
      <div v-for="row in wf.saves" :key="row.actorId" class="wf-card" :data-testid="`wf-save-row-${row.actorId}`">
        <div class="wf-roll-controls">
          <strong>{{ row.actorName }}</strong>
          <Segmented :model-value="row.mode" :options="modeOpts" label="豁免优劣势" @update:model-value="updateSave(row.actorId, { mode: $event as CheckAdvMode })" />
          <span class="wf-gap" />
          <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="wf.busy" :data-testid="`wf-roll-save-${row.actorId}`" @click="wf.rollSaves(row.actorId)">
            {{ row.result ? '重掷' : '掷豁免' }}
          </button>
        </div>
        <div class="wf-verdict-row">
          <span v-if="!row.result && row.manualPassed === null" class="wf-req-tag" data-testid="wf-req-save">
            <Icon name="warning" :size="13" /> 待掷豁免或手动判定
          </span>
          <span v-else-if="row.result" class="wf-roll-num">
            <b>{{ row.result.total }}</b><small>（{{ row.result.formula }} vs DC {{ p.saveSpec.dc }}）</small>
            <em class="wf-tag" :class="effectiveSavePassedOf(row) ? 'wf-tag--hit' : 'wf-tag--miss'">{{ effectiveSavePassedOf(row) ? '豁免通过' : '豁免失败' }}</em>
          </span>
          <span class="wf-gap" />
          <button type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-selected': effectiveSavePassedOf(row) }" :data-testid="`wf-force-pass-${row.actorId}`" @click="updateSave(row.actorId, { manualPassed: true })">改判通过</button>
          <button type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-selected': !effectiveSavePassedOf(row) }" :data-testid="`wf-force-fail-${row.actorId}`" @click="updateSave(row.actorId, { manualPassed: false })">改判失败</button>
        </div>
      </div>

      <div v-for="tok in tokenTargets" :key="tok.id" class="wf-card" :data-testid="`wf-tok-save-row-${tok.id}`">
        <div class="wf-roll-controls">
          <strong>{{ tok.name }}</strong>
          <small class="wf-pill">独立棋子{{ tokenSaveMod(tok) !== null ? ` · ${activeSaveAb.toUpperCase()} ${tokenSaveMod(tok)! >= 0 ? '+' : ''}${tokenSaveMod(tok)}` : ' · 无豁免记录' }}</small>
          <Segmented :model-value="tokenSaveOf(tok.id)?.mode ?? 'rule'" :options="modeOpts" label="棋子豁免优劣势" @update:model-value="wf.setTokenSaveMode(tok.id, $event as CheckAdvMode)" />
          <span class="wf-gap" />
          <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="tokenSaveMod(tok) === null" :data-testid="`wf-roll-tok-save-${tok.id}`" @click="wf.rollTokenSave(tok.id, activeSaveAb)">
            {{ tokenSaveOf(tok.id)?.total !== null && tokenSaveOf(tok.id)?.total !== undefined ? '重掷' : '掷豁免' }}
          </button>
        </div>
        <div class="wf-verdict-row">
          <span v-if="!tokenSaveOf(tok.id) || (tokenSaveOf(tok.id)!.total === null && tokenSaveOf(tok.id)!.manualPassed === null)" class="wf-req-tag" data-testid="wf-req-tok-save">
            <Icon name="warning" :size="13" /> {{ tokenSaveMod(tok) === null ? '缺少豁免调整值，请手动判定' : '待掷豁免或手动判定' }}
          </span>
          <span v-else class="wf-roll-num">
            <b v-if="tokenSaveOf(tok.id)!.total !== null">{{ tokenSaveOf(tok.id)!.total }}</b>
            <small v-if="tokenSaveOf(tok.id)!.formula">（{{ tokenSaveOf(tok.id)!.formula }} vs DC {{ p.saveSpec.dc }}）</small>
            <em class="wf-tag" :class="(tokenSaveOf(tok.id)!.manualPassed ?? tokenSaveOf(tok.id)!.passed) ? 'wf-tag--hit' : 'wf-tag--miss'">{{ (tokenSaveOf(tok.id)!.manualPassed ?? tokenSaveOf(tok.id)!.passed) ? '豁免通过' : '豁免失败' }}</em>
          </span>
          <span class="wf-gap" />
          <button type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-selected': (tokenSaveOf(tok.id)?.manualPassed ?? tokenSaveOf(tok.id)?.passed) === true }" @click="wf.rollTokenSave(tok.id, activeSaveAb, true)">改判通过</button>
          <button type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-selected': (tokenSaveOf(tok.id)?.manualPassed ?? tokenSaveOf(tok.id)?.passed) === false }" @click="wf.rollTokenSave(tok.id, activeSaveAb, false)">改判失败</button>
        </div>
      </div>
    </template>

    <template v-else-if="p.selected.hasCheck && p.checkSpec">
      <div class="wf-bar">
        <b>{{ p.checkSpec.label }}<template v-if="p.checkSpec.dc">（DC {{ p.checkSpec.dc }}）</template></b>
        <span class="wf-gap" />
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="wf.busy" data-testid="wf-roll-checks" @click="wf.rollChecks()">全体掷检定</button>
      </div>
      <div v-for="c in wf.checks" :key="c.actorId" class="wf-card">
        <div class="wf-roll-controls">
          <strong>{{ c.actorName }}</strong>
          <span v-if="!c.result" class="wf-req-tag"><Icon name="warning" :size="13" /> 待掷检定</span>
          <span v-else class="wf-roll-num"><b>{{ c.result.total }}</b><small>（{{ c.result.formula }}）</small><em v-if="c.result.passed !== null" class="wf-tag" :class="c.result.passed ? 'wf-tag--hit' : 'wf-tag--miss'">{{ c.result.passed ? '成功' : '失败' }}</em></span>
          <span class="wf-gap" />
          <button type="button" class="trpg-btn trpg-btn--small" :disabled="wf.busy" @click="wf.rollChecks(c.actorId)">{{ c.result ? '重掷' : '掷检定' }}</button>
        </div>
      </div>
    </template>

    <template v-else-if="p.selected.hasFormula && p.utilitySpec">
      <div class="wf-card">
        <div class="wf-card-head">
          <b>{{ p.utilitySpec.label }}：{{ p.utilitySpec.formula }}</b>
          <span v-if="!wf.utilityResult" class="wf-req-tag"><Icon name="warning" :size="13" /> 待掷公式</span>
        </div>
        <div class="wf-roll-controls">
          <input :value="wf.utilityBonus" type="text" class="trpg-input wf-bonus" placeholder="额外加值" @change="wf.utilityBonus = ($event.target as HTMLInputElement).value">
          <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="wf.busy" data-testid="wf-roll-utility" @click="wf.rollUtility()">
            {{ wf.utilityResult ? '重掷公式' : '掷出公式' }}
          </button>
        </div>
        <p v-if="wf.utilityResult" class="wf-roll-num">结果：<b>{{ wf.utilityResult.total }}</b>（{{ wf.utilityResult.formula }}）</p>
      </div>
    </template>
  </div>
</template>
