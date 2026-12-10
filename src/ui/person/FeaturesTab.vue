<script setup lang="ts">
// 特性页（照 Tidy5e tabs/CharacterFeaturesTab.svelte）：工具条（搜索 · 排序 · 分组方式 按来源 / 按主动被动 · 全部展开 · 从库里加 · 新建特性）
// · 分组表（官方 sections：各职业特性 / 主动 / 被动 / 种族 / 背景 / 其他；列 次数 · 时间 · 恢复 · 来源）· 组头最右上角 ＋（从库添加专长 / 新建到这一组）。
// 新建特性 = 轻量快捷新建（名字 · 放哪一组 · 一句说明 → 建好打开特性卡），按钮放在「从库里加」旁边（驾驶员 12-08）。
// 职业 / 子职业的增删改在「属性」页特质卡（Tidy5e 同样放在那里）。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import { openNewFeature, openPick } from './edit-open'
import DocTable from './table/DocTable.vue'
import TableBar from './table/TableBar.vue'
import { useTable } from './table/use-table'
import { CUSTOM_PREFIX } from './table/feature-create'
import type { DocGroup, DocRow } from './table/rows'
import { canUseDocRow, openActionWorkflow } from '../workflow/entry'

const person = usePersonStore()
const t = useTable('features')
const ro = computed(() => person.readOnly)
/** 点哪一组的 ＋ 就预选哪一组：官方来源分组带 group-origin，自定义分组按名字（见 table/feature-create.ts）。 */
const placeKeyOf = (g: DocGroup): string | undefined => g.custom ? `${CUSTOM_PREFIX}${g.label}` : typeof g.dataset?.['group-origin'] === 'string' ? g.dataset['group-origin'] : undefined
function onUseRow(row: DocRow, activityId?: string): void {
  if (!person.id) return
  openActionWorkflow({ actorId: person.id, itemId: row.id, itemType: row.type, itemDisplayName: row.name, activityId })
}
</script>

<template>
  <div class="ps-features" data-testid="ps-features">
    <TableBar v-model:query="t.query.value" v-model:sort="t.sort.value" v-model:grouping="t.grouping.value" v-model:expand="t.expand.value" v-model:filters="t.filters.value" :controls="t.controls.value" placeholder="搜特性" testid="ps-features">
      <button class="trpg-btn trpg-btn--primary trpg-btn--small" type="button" :disabled="ro" data-testid="ps-features-add" @click="openPick('feats')"><Icon name="plus" :size="14" />从库里加专长 / 特性</button>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-features-create" @click="openNewFeature()"><Icon name="plus" :size="14" />新建特性</button>
    </TableBar>
    <p v-if="!t.groups.value.length" class="ps-drawer-note">{{ t.query.value ? '没有符合的特性。' : '还没有特性。建卡、升级，或从库里加专长后出现在这里。' }}</p>
    <DocTable domain="feature" tab="feat" :groups="t.groups.value" :expand="t.expand.value" :manual="t.sortKey.value === 'm'" creatable create-label="新建特性" :can-use="canUseDocRow" testid="ps-feat" @add="(g, how) => (how === 'lib' ? openPick('feats') : openNewFeature(placeKeyOf(g)))" @section="t.section" @use="onUseRow" />
  </div>
</template>
