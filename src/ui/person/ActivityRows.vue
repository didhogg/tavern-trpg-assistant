<script setup lang="ts">
// 展开区 / 物品卡共用动作栏（§7.5）：一个框，表头条 + 对齐的动作行；命中 / 豁免 / 伤害小按钮点了走现有掷骰入口。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import NumIn from './table/NumIn.vue'
import UseButton from './UseButton.vue'
import { named } from './view'
import { activitiesShowOwnOne } from './use-button-text'
import { activityColumns, activityIcon, activitySubline, activityVerb, damageLabelsOf, hitText, saveAbilityText, type ActivityRowData } from './activity-row'
import { quickRollActivity } from '../workflow/entry'
import DetailBlock from './DetailBlock.vue'

const props = withDefaults(defineProps<{
  itemId: string
  itemName: string
  itemType?: string
  actions: ActivityRowData[]
  /** 整件物品能不能用（未鉴定 / 不可用类型 = 假；旧按钮整个消失）。 */
  canUse?: boolean
  readonly?: boolean
  foldZeroDice?: boolean
  /** 朗读名带不带物品名（展开区带、物品卡动作页签只带动作名）。 */
  prefixName?: boolean
  /** 展开区能折叠（记在本机）；物品卡的动作页签不给折叠。 */
  collapsible?: boolean
  useTestid?: string
}>(), { itemType: '', canUse: true, readonly: false, foldZeroDice: false, prefixName: true, collapsible: true, useTestid: 'ps-act-detail-use' })
const emit = defineEmits<{ use: [action: ActivityRowData] }>()
const person = usePersonStore()
const ro = computed(() => props.readonly || person.readOnly)
const cols = computed(() => activityColumns(props.actions))
const ownOne = computed(() => activitiesShowOwnOne(props.actions as never))
const gridCols = computed(() => {
  if (cols.value.hitSave && cols.value.damage) return 'minmax(0, 1fr) 4.8rem 7rem auto'
  if (cols.value.hitSave) return 'minmax(0, 1fr) 4.8rem auto'
  if (cols.value.damage) return 'minmax(0, 1fr) 7rem auto'
  return 'minmax(0, 1fr) auto'
})

function nameOfAbility(key: string): string {
  return named(person.glossary, 'abilities', key)
}
function saveText(a: ActivityRowData): string {
  return saveAbilityText(a.save, nameOfAbility)
}
function dmg(a: ActivityRowData): { shown: string[]; folded: boolean } {
  return damageLabelsOf(a.labels, props.foldZeroDice)
}
function canRoll(a: ActivityRowData): boolean {
  return !ro.value && !!a.roll
}
function roll(a: ActivityRowData, kind: 'hit' | 'save' | 'damage'): void {
  if (!person.id || !canRoll(a)) return
  quickRollActivity({ actorId: person.id, actorName: person.sheet?.name ?? '', itemName: props.itemName, activity: a, kind })
}
function setUses(a: ActivityRowData, v: number): void {
  if (!a.id || !a.uses) return
  const max = Number(a.uses.max ?? 0)
  void person.edit(`${a.name} 剩余次数 ${v}`, [{ kind: 'item', itemId: props.itemId, path: `system.activities.${a.id}.uses.spent`, value: Math.max(0, max - v) }])
}
function useName(a: ActivityRowData): string {
  return props.prefixName ? `${props.itemName}：${a.name}` : a.name
}
function onUse(a: ActivityRowData): void {
  emit('use', a)
}
</script>

<template>
  <DetailBlock
    class="ar" kind="actions" title="动作" :count="actions.length" :collapsible="collapsible" :grid-cols="gridCols"
    data-testid="activity-rows" :data-hit="cols.hitSave ? '1' : undefined" :data-dmg="cols.damage ? '1' : undefined"
  >
    <template #columns>
      <span v-if="cols.hitSave" class="ar-col ar-col-hit">命中/豁免</span>
      <span v-if="cols.damage" class="ar-col ar-col-dmg">伤害</span>
    </template>
    <template #head-actions><slot name="head-actions" /></template>
    <ul class="ar-rows">
      <li v-for="(a, i) in actions" :key="a.id ?? i" class="ar-row" :data-hidden="a.hidden || undefined" :data-act="a.id" data-testid="activity-row">
        <div class="ar-name">
          <span class="dt-initial ar-icon" aria-hidden="true"><Icon :name="activityIcon(a.type, itemType)" :size="15" /></span>
          <div class="ar-name-main">
            <div class="ar-name-line">
              <slot name="name" :action="a"><span class="ar-name-text">{{ a.name }}</span></slot>
              <small v-if="a.hidden" class="ar-unavailable">（现在不可用）</small>
              <span v-if="a.uses" class="ar-uses" :title="`剩 ${a.uses.value} / ${a.uses.max}`">
                <NumIn :value="a.uses.value" :max="a.uses.max" :label="`${a.name}剩余次数`" :disabled="ro" @set="(v) => setUses(a, v)" /><small>/ {{ a.uses.max }}</small>
              </span>
            </div>
            <small v-if="activitySubline(a.labels)" class="ar-sub">{{ activitySubline(a.labels) }}</small>
          </div>
        </div>
        <div v-if="cols.hitSave" class="ar-cell ar-hit">
          <template v-if="a.labels?.toHit">
            <button v-if="canRoll(a) && a.roll?.attackId" type="button" class="ps-roll-chip ps-mod" data-testid="ps-act-roll-hit" :title="`掷命中 (${hitText(a.labels.toHit)})`" @click.stop="roll(a, 'hit')">{{ hitText(a.labels.toHit) }}</button>
            <b v-else class="ps-mod">{{ hitText(a.labels.toHit) }}</b>
          </template>
          <template v-if="a.save">
            <button v-if="canRoll(a)" type="button" class="ps-roll-chip ps-stack" data-testid="ps-act-roll-save" :title="`发起多人${saveText(a)}豁免`" @click.stop="roll(a, 'save')"><small>{{ saveText(a) }}</small><b>{{ a.save.dc }}</b></button>
            <span v-else class="ps-stack"><small>{{ saveText(a) }}</small><b>{{ a.save.dc }}</b></span>
          </template>
        </div>
        <div v-if="cols.damage" class="ar-cell ar-dmg">
          <template v-if="dmg(a).shown.length">
            <button v-if="canRoll(a) && a.roll?.damageId" type="button" class="ps-roll-chip ps-formula" data-testid="ps-act-roll-dmg" :title="`掷公式：${dmg(a).shown.join('、')}`" @click.stop="roll(a, 'damage')">{{ dmg(a).shown.slice(0, 2).join(' · ') }}<small v-if="dmg(a).shown.length > 2"> +{{ dmg(a).shown.length - 2 }}</small></button>
            <span v-else class="ps-formula" :title="dmg(a).shown.join('、')">{{ dmg(a).shown.slice(0, 2).join(' · ') }}<small v-if="dmg(a).shown.length > 2"> +{{ dmg(a).shown.length - 2 }}</small></span>
          </template>
          <span v-else-if="dmg(a).folded" class="ps-dim" data-testid="ps-act-folded-0d" title="当前等级该段伤害为 0 骰，随等级提升生效">—</span>
          <span v-else class="ps-dim">—</span>
        </div>
        <div class="ar-ops">
          <UseButton
            v-if="canUse && !a.hidden && a.canUse !== false" :verb="activityVerb(a, itemType)" :name="useName(a)"
            :costs="(a.costs ?? []) as never" :recovery="[]" :show-own-one="ownOne" sub :disabled="ro" :testid="useTestid"
            @click="onUse(a)" />
          <slot name="actions" :action="a" />
        </div>
      </li>
    </ul>
  </DetailBlock>
</template>
