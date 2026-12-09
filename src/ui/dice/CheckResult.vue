<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCampaignStore } from '../../stores/campaign'
import { useCheckTrayStore } from '../../stores/check-tray'
import Icon from '../kit/Icon.vue'
import { CHECK_SPECS } from './check-spec'

const tray = useCheckTrayStore()
const campaign = useCampaignStore()
const detailOpen = ref(false)

const res = computed(() => tray.result)
const pending = computed(() => tray.pending)
const canReroll = computed(() => {
  if (!res.value || pending.value || tray.rolling || tray.confirming) return false
  return !CHECK_SPECS[res.value.roll.kind].canAlterActor
})
const fillLabel = computed(() => (tray.fillState === 'done' ? '已填入 ✓' : tray.fillState === 'failed' ? '尚未填入，再试一次' : '填入输入框'))
const modeTag = computed(() => (res.value?.roll.mode === 'adv' ? '优势' : res.value?.roll.mode === 'dis' ? '劣势' : ''))
</script>

<template>
  <section v-if="res" class="trpg-dcheck__res" aria-label="检定结果" aria-live="polite" data-testid="check-result">
    <div class="trpg-dcheck__res-head">
      <div class="trpg-dcheck__total" :class="{ 'is-nat20': res.roll.natural === 20, 'is-nat1': res.roll.natural === 1 }" data-testid="check-total">{{ res.roll.total }}</div>
      <div class="trpg-dcheck__verdict">
        <strong>{{ res.title }}</strong>
        <span>
          <template v-if="res.roll.target !== null">
            难度 {{ res.roll.target }} ·
            <b :class="res.roll.success ? 'is-pass' : 'is-fail'" data-testid="check-verdict">{{ res.roll.success ? '成功' : '失败' }}</b>
          </template>
          <template v-else>{{ res.subtitle }}</template>
          <span v-if="modeTag" class="trpg-badge">{{ modeTag }}</span>
          <span v-if="res.roll.natural" class="trpg-badge" :data-tone="res.roll.natural === 20 ? 'gold' : 'danger'">天然 {{ res.roll.natural }}</span>
        </span>
      </div>
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :aria-expanded="detailOpen" data-testid="check-detail-toggle" @click="detailOpen = !detailOpen">
        明细 <Icon :name="detailOpen ? 'caret-up' : 'caret-down'" :size="12" />
      </button>
    </div>

    <div v-if="detailOpen" class="trpg-dcheck__details" data-testid="check-details">
      <div class="trpg-dice__minis">
        <template v-for="(d, di) in res.roll.dice" :key="di">
          <span v-for="(x, xi) in d.results" :key="`${di}-${xi}`" class="trpg-dcheck__diechip" :class="{ 'is-dim': !x.active }">
            d{{ d.faces }}: {{ x.result }}<template v-if="!x.active"> 舍弃</template>
          </span>
        </template>
      </div>
      <p v-for="(line, i) in res.details" :key="i" class="trpg-dice__small">{{ line }}</p>
    </div>

    <div v-if="pending" class="trpg-dcheck__pending" data-testid="check-pending">
      <div class="trpg-dcheck__pending-title"><Icon name="warning" :size="15" />待应用（确认后写入，可撤销）</div>
      <dl class="trpg-dcheck__changes">
        <template v-for="(line, i) in pending.previewLines" :key="i">
          <dt>{{ line.label }}</dt>
          <dd>{{ line.from }} → <b>{{ line.to }}</b></dd>
        </template>
      </dl>
      <div class="trpg-dcheck__pending-acts">
        <button type="button" class="trpg-btn trpg-btn--small" :disabled="tray.confirming" data-testid="check-cancel" @click="tray.cancelPending()">取消</button>
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="tray.confirming || campaign.readOnly" data-testid="check-confirm" @click="tray.confirm()">
          {{ tray.confirming ? '正在应用…' : '确认应用' }}
        </button>
      </div>
    </div>

    <div v-else class="trpg-dcheck__acts">
      <span v-if="res.applied === false" class="trpg-badge" data-testid="check-unapplied">未应用</span>
      <button v-if="canReroll" type="button" class="trpg-btn trpg-btn--small" data-testid="check-reroll" @click="tray.roll()">再掷一次</button>
      <span class="trpg-dcheck__spacer" />
      <button type="button" class="trpg-btn trpg-btn--small" data-testid="check-copy" @click="tray.copyResult()">{{ tray.copied ? '已复制 ✓' : '复制' }}</button>
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" data-testid="check-fill" @click="tray.fillResult()">{{ fillLabel }}</button>
    </div>
  </section>
</template>
