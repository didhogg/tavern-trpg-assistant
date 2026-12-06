<script setup lang="ts">
// 同调（照 Tidy5e 页底同调提示的 AttunementSummaryTooltip：列出已同调的物品；驾驶员 12-06 B3）：
// 已同调（可取消）· 需要同调但还没同调（可同调）· 最多同调几件。读物品自己的字段显示，写入走人物 store 的改动记录（可撤销）；超过上限只变红提示，不拦（官方也只是警告）。
// 给物品标「需要同调」在物品卡里（执行文档 §14，C 单元）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import { openFields } from './edit-open'
import { shownName } from './table/rows'

const person = usePersonStore()
const att = computed(() => person.sheet?.system.attributes?.attunement ?? null)
const items = computed(() => ((person.sheet?.items ?? []) as any[]))
const over = computed(() => !!att.value && Number(att.value.value) > Number(att.value.max))
const attuned = computed(() => items.value.filter((i) => i.system?.attuned))
/** 有同调要求（必需或可选）、还没同调、已鉴定的物品。 */
const waiting = computed(() => items.value.filter((i) => i.system?.attunement && !i.system?.attuned && i.system?.identified !== false))
const nameOf = (i: any): string => shownName(person.sheet!, i.id) || String(i.name ?? '')
const toggle = (i: any, on: boolean): void => { void person.edit(`${on ? '同调' : '取消同调'}${nameOf(i)}`, [{ kind: 'item', itemId: i.id, path: 'system.attuned', value: on }]) }
</script>

<template>
  <div class="pf" data-testid="attune-page">
    <div class="pf-body">
      <p class="att-count" :data-over="over || undefined" data-testid="attune-count"><Icon name="sun" :size="16" />同调 {{ att?.value ?? 0 }} / {{ att?.max ?? 0 }}<span v-if="over" class="att-over">（超过上限了）</span></p>
      <h3 class="att-h">已同调</h3>
      <ul v-if="attuned.length" class="att-list" data-testid="attune-on">
        <li v-for="i in attuned" :key="i.id"><span>{{ nameOf(i) }}</span><button class="trpg-btn trpg-btn--small" type="button" :disabled="person.readOnly" :aria-label="`取消同调${nameOf(i)}`" @click="toggle(i, false)">取消同调</button></li>
      </ul>
      <p v-else class="ps-drawer-note">还没有同调的物品。</p>
      <h3 class="att-h">需要同调、还没同调</h3>
      <ul v-if="waiting.length" class="att-list" data-testid="attune-off">
        <li v-for="i in waiting" :key="i.id"><span>{{ nameOf(i) }}</span><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="person.readOnly" :aria-label="`同调${nameOf(i)}`" @click="toggle(i, true)">同调</button></li>
      </ul>
      <p v-else class="ps-drawer-note">没有等着同调的物品。</p>
      <p class="pf-intro">某件物品要不要同调，在这件物品的「调整」里设；这里只管同调与取消。</p>
    </div>
    <div class="pf-foot">
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="person.readOnly" data-testid="attune-max" @click="openFields('同调', { path: 'system.attributes.attunement' })"><Icon name="gear" :size="14" />最多同调 {{ att?.max ?? 0 }}</button>
    </div>
  </div>
</template>
