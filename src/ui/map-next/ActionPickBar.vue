<script setup lang="ts">
// 行动向导 × 地图 统一挑选浮条（P8-7A 第一批）：复用 PickBar / mn-pickbar 紧凑视觉规范，390px 手机端不遮画布。
import { computed } from 'vue'
import { useActionMapPickStore } from '../../stores/action-map-pick'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import { discardShelvedActionModal, resumeActionWorkflow } from '../workflow/action-map-launch'
import { useTemplateTool } from './template-tool'

const pick = useActionMapPickStore()
const wf = useActionWorkflowStore()
const tpl = useTemplateTool()

const title = computed(() => {
  const name = wf.prep?.itemName || '行动'
  if (pick.active === 'target') return `${name} · 点选目标棋子（已选 ${pick.pickedTokenKeys.length}）`
  if (pick.active === 'template') return `${name} · 拖放范围模板（盖住 ${tpl.draftMeasured?.covered.length ?? 0} 枚）`
  if (pick.active === 'teleport') return `${name} · 点选传送落点（${pick.teleportCostLabel}）`
  if (pick.active === 'summon') return `${name} · 放置召唤物（${pick.summonPositions.length}/${pick.summonCount}）`
  return name
})

const canConfirm = computed(() => {
  if (pick.active === 'target') return pick.pickedTokenKeys.length > 0
  if (pick.active === 'template') return !!tpl.draft
  if (pick.active === 'teleport') return !!pick.teleportPoint
  if (pick.active === 'summon') return pick.summonPositions.length > 0
  return false
})

async function onConfirmToDraft(): Promise<void> {
  if (await pick.confirmToDraft()) resumeActionWorkflow()
}

async function onDirectTeleport(): Promise<void> {
  if (await pick.confirmPureTeleport()) discardShelvedActionModal()
}

function onCancel(): void {
  pick.cancel()
  resumeActionWorkflow()
}
</script>

<template>
  <div v-if="pick.active" class="mn-pickbar mn-actpick" data-testid="action-map-pickbar">
    <div class="mn-actpick__row">
      <span class="mn-actpick__title" data-testid="action-map-pick-title">{{ title }}</span>
      <span v-if="pick.active === 'teleport' && pick.teleportWarnings.length" class="mn-actpick__warn" data-testid="action-map-tp-warn">
        {{ pick.teleportWarnings[0] }}
      </span>
      <label v-if="pick.active === 'template'" class="mn-actpick__chk">
        <input v-model="pick.keepTemplateOnMap" type="checkbox" data-testid="action-map-keep-tpl"> 留图
      </label>
      <button v-if="pick.active === 'summon'" type="button" class="trpg-btn trpg-btn--small" data-testid="action-map-auto-place" @click="pick.autoPlaceSummons()">
        自动排布
      </button>
      <span class="mn-actpick__sp" />
      <button
        v-if="pick.isPureTeleport"
        type="button"
        class="trpg-btn trpg-btn--small trpg-btn--primary"
        :disabled="!canConfirm || wf.committing"
        data-testid="action-map-confirm-teleport"
        @click="onDirectTeleport"
      >确认传送</button>
      <button
        type="button"
        class="trpg-btn trpg-btn--small"
        :class="{ 'trpg-btn--primary': !pick.isPureTeleport }"
        :disabled="!canConfirm"
        data-testid="action-map-confirm-draft"
        @click="onConfirmToDraft"
      >{{ pick.isPureTeleport ? '进向导调整' : '带回向导' }}</button>
      <button type="button" class="trpg-btn trpg-btn--small" data-testid="action-map-cancel" @click="onCancel">取消</button>
    </div>
  </div>
</template>

<style scoped>
.mn-actpick {
  position: absolute;
  left: 50%;
  bottom: 52px;
  transform: translateX(-50%);
  z-index: 35;
  width: max-content;
  max-width: calc(100% - 16px);
  background: var(--trpg-surface, #fbf7f0);
  border: 1px solid var(--trpg-border, #c8b8a6);
  border-radius: 10px;
  box-shadow: 0 4px 16px rgba(42, 30, 22, 0.16);
  padding: 6px 10px;
}
.mn-actpick__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
}
.mn-actpick__title { font-weight: 600; color: var(--trpg-ink, #2a1e16); }
.mn-actpick__warn { color: #b45309; font-size: 11px; }
.mn-actpick__chk { display: inline-flex; align-items: center; gap: 3px; font-size: 11px; }
.mn-actpick__sp { flex: 1 1 auto; }
@media (max-width: 480px) {
  .mn-actpick { bottom: 56px; width: calc(100% - 16px); padding: 6px 8px; }
  .mn-actpick__row { gap: 4px; font-size: 11px; }
}
</style>
