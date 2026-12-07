<script setup lang="ts">
// 物品卡「效果」页：这件物品自己带的效果（装备 / 同调后给人物加数值之类）。列出来、能开关、改、删；没有时说明白并给「添加效果」。
// 写入经人物 store（可撤销）；新建 / 编辑用人物「效果」页同一个效果表单（EffectPage）。
import { computed, markRaw } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'
import EffectPage from './EffectPage.vue'
import { effectGroups } from './view-tabs'

const props = defineProps<{ itemId: string }>()
const person = usePersonStore()
const modal = useModalStore()
const ro = computed(() => person.readOnly)
const rows = computed(() => (person.sheet ? effectGroups(person.sheet).flatMap((g) => g.rows).filter((e) => e.parentId === props.itemId) : []))
const open = (title: string, p: Record<string, unknown>): void => modal.open({ key: `item-effect:${String(p.effectId ?? 'new')}`, title, component: markRaw(EffectPage), props: p, variant: 'dialog', width: 640, height: 620 })
</script>

<template>
  <div class="ieff" data-testid="ic-effects">
    <p v-if="!rows.length" class="ieff-empty" data-testid="ic-effects-empty">这件物品没有附带效果。</p>
    <ul v-else class="ieff-list">
      <li v-for="e in rows" :key="e.id" class="ieff-row" data-testid="ic-effect-row">
        <button type="button" class="dt-title ieff-name" @click="open(`编辑效果「${e.name}」`, { effectId: e.id, itemId })">{{ e.name }}</button>
        <small v-if="e.duration">{{ e.duration }}</small>
        <Switch :model-value="!e.disabled" :label="`${e.name}生效`" :disabled="ro || !e.toggleable" @update:model-value="(v: boolean) => person.edit(`${v ? '启用' : '停用'}效果「${e.name}」`, [{ kind: 'effect', effectId: e.id, itemId, path: 'disabled', value: !v }])" />
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" :aria-label="`删除效果「${e.name}」`" @click="person.edit(`删除了效果「${e.name}」`, [{ kind: 'effectDelete', effectId: e.id, itemId }])">删除</button>
      </li>
    </ul>
    <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ic-effect-add" @click="open('添加效果', { itemId })"><Icon name="plus" :size="14" />添加效果</button>
  </div>
</template>
