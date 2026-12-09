<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CheckAdvMode } from '../../rules/kernel/checks'
import { useActivityRollStore } from '../../stores/activity-roll'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import { CHECK_MODE_OPTIONS } from './check-spec'

const act = useActivityRollStore()
const detailOpen = ref(false)
const cur = computed(() => act.active!)
const fillLabel = computed(() => (act.fillState === 'done' ? '已填入 ✓' : act.fillState === 'failed' ? '尚未填入，再试一次' : '填入输入框'))
const CRIT_OPTIONS = [
  { value: 'normal', label: '普通伤害' },
  { value: 'crit', label: '暴击（双倍骰）' },
]
</script>

<template>
  <div class="trpg-dact" data-testid="activity-quick-roll">
    <div class="trpg-dact__top">
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" data-testid="act-roll-back" @click="act.clear()">
        <Icon name="caret-left" :size="13" />返回常规检定
      </button>
      <span class="trpg-dact__who">{{ cur.actorName }} · <b>{{ cur.itemName }}</b></span>
    </div>

    <template v-if="cur.kind === 'attack'">
      <section class="trpg-dcheck__opts">
        <div class="trpg-dcheck__opt-row">
          <span>掷骰方式</span>
          <Segmented :model-value="act.draft.mode" label="命中掷骰方式" :options="CHECK_MODE_OPTIONS" @update:model-value="act.draft.mode = $event as CheckAdvMode" />
        </div>
        <div class="trpg-dcheck__opt-row">
          <label for="act-atk-bonus">额外加值</label>
          <input id="act-atk-bonus" v-model="act.draft.bonus" class="trpg-input" placeholder="如 +1d4 或 +2" data-testid="act-roll-bonus">
        </div>
        <div class="trpg-dcheck__opt-row">
          <label for="act-atk-ac">目标 AC</label>
          <input id="act-atk-ac" v-model="act.draft.targetAc" type="number" min="0" max="99" class="trpg-input" placeholder="选填，如 15" data-testid="act-roll-ac">
        </div>
      </section>
      <button type="button" class="trpg-btn trpg-btn--primary trpg-dice__roll" :disabled="act.rolling" data-testid="act-roll-go" @click="act.roll()">
        {{ act.rolling ? '掷骰中…' : `掷${cur.itemName}命中` }}
      </button>
    </template>

    <template v-else>
      <section class="trpg-dcheck__opts">
        <div class="trpg-dcheck__opt-row">
          <span>伤害档位</span>
          <Segmented
            :model-value="act.draft.critical ? 'crit' : 'normal'" label="伤害档位" :options="CRIT_OPTIONS"
            data-testid="act-dmg-crit" @update:model-value="act.draft.critical = $event === 'crit'"
          />
        </div>
        <div class="trpg-dcheck__opt-row">
          <label for="act-dmg-bonus">额外加值</label>
          <input id="act-dmg-bonus" v-model="act.draft.bonus" class="trpg-input" placeholder="如 +1d6 或 +2" data-testid="act-roll-bonus">
        </div>
      </section>
      <button type="button" class="trpg-btn trpg-btn--primary trpg-dice__roll" :disabled="act.rolling" data-testid="act-roll-go" @click="act.roll()">
        {{ act.rolling ? '掷骰中…' : `掷${cur.itemName}${cur.isHealing ? '治疗' : '伤害'}` }}
      </button>
    </template>

    <p v-if="act.rollError" class="trpg-dcheck__err" role="alert">{{ act.rollError }}</p>

    <section v-if="act.attackResult" class="trpg-dcheck__res" aria-live="polite" data-testid="act-attack-result">
      <div class="trpg-dcheck__res-head">
        <div class="trpg-dcheck__total" :class="{ 'is-nat20': act.attackResult.natural === 20, 'is-nat1': act.attackResult.natural === 1 }" data-testid="act-roll-total">{{ act.attackResult.total }}</div>
        <div class="trpg-dcheck__verdict">
          <strong>{{ cur.itemName }} · 命中</strong>
          <span>
            <template v-if="act.attackResult.target !== null">
              AC {{ act.attackResult.target }} ·
              <b :class="act.attackResult.success ? 'is-pass' : 'is-fail'">{{ act.attackResult.success ? '命中' : '未中' }}</b>
            </template>
            <template v-else>{{ act.attackResult.formula }}</template>
            <span v-if="act.attackResult.isCritical" class="trpg-badge" data-tone="gold">暴击</span>
            <span v-else-if="act.attackResult.isFumble" class="trpg-badge" data-tone="danger">大失败</span>
          </span>
        </div>
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :aria-expanded="detailOpen" @click="detailOpen = !detailOpen">
          明细 <Icon :name="detailOpen ? 'caret-up' : 'caret-down'" :size="12" />
        </button>
      </div>
      <div v-if="detailOpen" class="trpg-dcheck__details">
        <div class="trpg-dice__minis">
          <template v-for="(d, di) in act.attackResult.dice" :key="di">
            <span v-for="(x, xi) in d.results" :key="`${di}-${xi}`" class="trpg-dcheck__diechip" :class="{ 'is-dim': !x.active }">d{{ d.faces }}: {{ x.result }}</span>
          </template>
        </div>
      </div>
      <div class="trpg-dcheck__acts">
        <button v-if="cur.hasDamage" type="button" class="trpg-btn trpg-btn--small" data-testid="act-next-damage" @click="act.switchToDamage(act.attackResult.isCritical)">继续掷伤害</button>
        <button type="button" class="trpg-btn trpg-btn--small" @click="act.roll()">再掷一次</button>
        <span class="trpg-dcheck__spacer" />
        <button type="button" class="trpg-btn trpg-btn--small" @click="act.copyResult()">{{ act.copied ? '已复制 ✓' : '复制' }}</button>
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" data-testid="act-roll-fill" @click="act.fillResult()">{{ fillLabel }}</button>
      </div>
    </section>

    <section v-else-if="act.damageResult" class="trpg-dcheck__res" aria-live="polite" data-testid="act-damage-result">
      <div class="trpg-dcheck__res-head">
        <div class="trpg-dcheck__total" :class="{ 'is-nat20': act.damageResult.isCritical }" data-testid="act-roll-total">{{ act.damageResult.total }}</div>
        <div class="trpg-dcheck__verdict">
          <strong>{{ cur.itemName }} · {{ act.damageResult.isHealing ? '治疗' : '伤害' }}</strong>
          <span>
            {{ act.damageResult.parts.map((p) => `${p.total} ${p.label}`).join(' + ') }}
            <span v-if="act.damageResult.isCritical" class="trpg-badge" data-tone="gold">暴击</span>
          </span>
        </div>
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :aria-expanded="detailOpen" @click="detailOpen = !detailOpen">
          明细 <Icon :name="detailOpen ? 'caret-up' : 'caret-down'" :size="12" />
        </button>
      </div>
      <div v-if="detailOpen" class="trpg-dcheck__details">
        <p v-for="(p, i) in act.damageResult.parts" :key="i" class="trpg-dice__small">{{ p.label || '伤害' }}：{{ p.formula }} = {{ p.total }}</p>
      </div>
      <div class="trpg-dcheck__acts">
        <button type="button" class="trpg-btn trpg-btn--small" @click="act.roll()">再掷一次</button>
        <span class="trpg-dcheck__spacer" />
        <button type="button" class="trpg-btn trpg-btn--small" @click="act.copyResult()">{{ act.copied ? '已复制 ✓' : '复制' }}</button>
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" data-testid="act-roll-fill" @click="act.fillResult()">{{ fillLabel }}</button>
      </div>
    </section>
  </div>
</template>
