<script setup lang="ts">
import { computed } from 'vue'
import type { ActionInclusionMode, ActionSpellScope, ActionViewKind } from '../../rules/kernel/action-meta'
import type { RosterCategory } from '../../rules/kernel/people'
import { useActionsPrefsStore } from '../../stores/actions-prefs'
import { useModalStore } from '../../stores/modal'
import { CATEGORIES } from '../../stores/roster'
import Segmented from '../kit/Segmented.vue'
import Switch from '../kit/Switch.vue'

const props = defineProps<{ category: RosterCategory }>()
const store = useActionsPrefsStore()
const modal = useModalStore()
const prefs = computed(() => store.prefsFor(props.category))
const catLabel = computed(() => CATEGORIES.find((c) => c.id === props.category)?.label ?? '队伍')

const VIEW_OPTS: Array<{ value: ActionViewKind; label: string }> = [
  { value: 'category', label: '按类别（含来源）' },
  { value: 'origin', label: '按来源' },
  { value: 'economy', label: '按动作经济' },
]
const INCLUSION_OPTS: Array<{ value: ActionInclusionMode; label: string }> = [
  { value: 'auto', label: '自动收录可用项' },
  { value: 'manual', label: '仅手动加入' },
]
const SPELL_OPTS: Array<{ value: ActionSpellScope; label: string }> = [
  { value: 'combat', label: '战斗法术' },
  { value: 'cantrip', label: '仅戏法' },
  { value: 'all', label: '全部可施放' },
]
</script>

<template>
  <div class="pf" data-testid="actions-settings">
    <section class="rest-summary">
      <b>{{ catLabel }}</b>
      <span>当前设置仅对「{{ catLabel }}」分类持久生效，与另外两类互不影响。</span>
    </section>

    <div class="pf-body ps-actset">
      <section class="pf-card ps-actset-sec">
        <h4>一、显示方式</h4>
        <div class="ps-actset-row">
          <span>默认分组视图</span>
          <Segmented
            :model-value="prefs.view" label="默认分组视图" :options="VIEW_OPTS"
            data-testid="actions-set-view" @update:model-value="store.setView(category, $event as ActionViewKind)"
          />
        </div>
        <label class="ps-actset-switch">
          <span>类别视图显示来源子标题</span>
          <Switch :model-value="prefs.showSubOrigins" label="类别视图显示来源子标题" data-testid="actions-set-suborigins" @update:model-value="store.patch(category, { showSubOrigins: $event })" />
        </label>
        <label class="ps-actset-switch">
          <span>折叠未升阶的 0dN 伤害（如 1 级轰雷剑的 0d8）</span>
          <Switch :model-value="prefs.foldZeroDice" label="折叠 0dN 伤害" data-testid="actions-set-fold0" @update:model-value="store.patch(category, { foldZeroDice: $event })" />
        </label>
      </section>

      <section class="pf-card ps-actset-sec">
        <h4>二、行动页默认收录内容</h4>
        <div class="ps-actset-row">
          <span>收录模式</span>
          <Segmented
            :model-value="prefs.inclusion" label="收录模式" :options="INCLUSION_OPTS"
            data-testid="actions-set-inclusion" @update:model-value="store.patch(category, { inclusion: $event as ActionInclusionMode })"
          />
        </div>
        <template v-if="prefs.inclusion === 'auto'">
          <label class="ps-actset-switch">
            <span>战斗消耗品（药水 / 卷轴 / 弹药 / 毒药）</span>
            <Switch :model-value="prefs.includeCombatConsumables" label="战斗消耗品" data-testid="actions-set-combat-consumable" @update:model-value="store.patch(category, { includeCombatConsumables: $event })" />
          </label>
          <label class="ps-actset-switch">
            <span>日用杂物消耗品（食物 / 口粮 / 水袋 / 麻绳 / 岩钉 / 饰品）</span>
            <Switch :model-value="prefs.includeUtilityConsumables" label="日用杂物消耗品" data-testid="actions-set-utility-consumable" @update:model-value="store.patch(category, { includeUtilityConsumables: $event })" />
          </label>
          <label class="ps-actset-switch">
            <span>隐藏放在容器里的物品</span>
            <Switch :model-value="prefs.hideContainerItems" label="隐藏容器内物品" data-testid="actions-set-hide-container" @update:model-value="store.patch(category, { hideContainerItems: $event })" />
          </label>
          <label class="ps-actset-switch">
            <span>显示被动特性</span>
            <Switch :model-value="prefs.includePassive" label="显示被动特性" data-testid="actions-set-passive" @update:model-value="store.patch(category, { includePassive: $event })" />
          </label>
          <div class="ps-actset-row">
            <span>法术收录范围</span>
            <Segmented
              :model-value="prefs.spellScope" label="法术收录范围" :options="SPELL_OPTS"
              data-testid="actions-set-spells" @update:model-value="store.patch(category, { spellScope: $event as ActionSpellScope })"
            />
          </div>
        </template>
        <p class="ps-drawer-note ps-actset-tip">任何物品或法术仍可在背包 / 法术 / 特性页的 ⋯ 菜单里单独「显示到行动页」或「从行动页拿掉」。</p>
      </section>
    </div>

    <div class="pf-foot">
      <button type="button" class="trpg-btn trpg-btn--quiet" data-testid="actions-settings-reset" @click="store.reset(category)">恢复「{{ catLabel }}」默认</button>
      <span class="pf-gap" />
      <button type="button" class="trpg-btn trpg-btn--primary" data-testid="actions-settings-done" @click="modal.done()">完成</button>
    </div>
  </div>
</template>
