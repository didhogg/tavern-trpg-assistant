<script setup lang="ts">
// 置顶条（照 Tidy5e shared/SheetPins.svelte / SheetPinItem.svelte）：这一页置顶的条目排在表格上方——名字 · 次数（原地改）或数量 · × 取消置顶。
// 法术的小卡：名字 · 这个法术用的那一环法术位圆点（原地点）· 准备开关（Tidy5e 小卡上的施放按钮要等 P7 骰盘接线，这里先不放）。
// 置顶存在人物 flags.tavern-trpg.pins.<页>（物品编号的列表），写入经人物 store（可撤销）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方显示数据没有类型声明 */
import { computed } from 'vue'
import { usePersonStore } from '../../../stores/person'
import Icon from '../../kit/Icon.vue'
import { useItemWrites } from '../bag-actions'
import NumIn from './NumIn.vue'
import { pinsOf, shownName, PINS_PATH, type DocRow } from './rows'
import SpellSlotPips from '../SpellSlotPips.vue'
import { useItemMenu } from './item-menu'
import type { SpellSlot } from '../../../rules/kernel/frame/shell-rows'
import type { Displayed } from '../../../rules/kernel/shown'

const props = defineProps<{ tab: string }>()
const person = usePersonStore()
const w = useItemWrites()
const menu = useItemMenu()
const ro = computed(() => person.readOnly)
/** 法术小卡要放的：这个法术在官方法术分区里挂的法术位（分区自己说 slot，不在这里按环 / 施法方式推）；准备开关的状态取官方每件物品的显示上下文。 */
function spellPin(s: NonNullable<typeof person.sheet>, id: string, item: any): { pool: Displayed<SpellSlot> | null; prep: { title: string; on: boolean; disabled: boolean } | null; row: DocRow } {
  const secs = s.view?.parts?.spells?.sections
  const section = (Array.isArray(secs) ? secs : Object.values(secs ?? {})).find((x: any) => (Array.isArray(x.items) ? x.items : Object.values(x.items ?? {})).some((i: any) => i.id === id)) as any
  const key = section?.usesSlots ? String(section.slot ?? '') : ''
  const pool = ((s.shellRows?.slots ?? []) as Displayed<SpellSlot>[]).find((x) => x.key === key) ?? null
  const p = s.view?.base?.itemContext?.[id]?.preparation
  return { pool, prep: p?.applicable ? { title: String(p.title ?? '准备'), on: p.cls === 'active', disabled: !!p.disabled } : null, row: { id, name: shownName(s, id), item, ctx: s.view?.base?.itemContext?.[id] ?? {}, type: 'spell', children: [], subtitle: '', labels: {} } as DocRow }
}
const rows = computed(() => {
  const s = person.sheet
  if (!s) return []
  const ic: Record<string, any> = s.view?.base?.itemContext ?? {}
  return pinsOf(s, props.tab).map((id) => {
    const item = (s.items ?? []).find((i: any) => i.id === id)
    if (!item) return null
    const u = ic[id]?.uses ?? {}
    const max = Number(u.max)
    return { id, name: shownName(s, id), uses: u.hasUses && max > 0 ? { value: Number(u.value ?? 0), max } : null, quantity: Number(item.system?.quantity ?? 0), spell: item.type === 'spell' ? spellPin(s, id, item) : null }
  }).filter((x): x is NonNullable<typeof x> => !!x)
})
const unpin = (id: string, name: string): void => { void person.edit(`取消置顶${name}`, [{ kind: 'set', path: `${PINS_PATH}.${props.tab}`, value: pinsOf(person.sheet!, props.tab).filter((x) => x !== id) }]) }
</script>

<template>
  <div v-if="rows.length" class="ps-pins-strip" :data-testid="`ps-pins-${tab}`">
    <div v-for="r in rows" :key="r.id" class="ps-pin-card">
      <Icon name="push-pin" :size="13" class="ps-pin-icon" />
      <b class="ps-pin-name">{{ r.name }}</b>
      <SpellSlotPips v-if="r.spell?.pool" :pool="r.spell.pool" compact />
      <button v-if="r.spell?.prep" class="trpg-icon-btn ps-pin-prep" type="button" :data-on="r.spell.prep.on || undefined" :aria-pressed="r.spell.prep.on" :aria-label="`${r.spell.prep.title}：${r.name}`" :title="r.spell.prep.title" :disabled="ro || r.spell.prep.disabled" data-testid="ps-pin-prepare" @click="menu.run(r.spell.row, 'prepare')"><Icon name="check-circle" :size="15" /></button>
      <span v-if="r.uses" class="ps-uses"><NumIn :value="r.uses.value" :max="r.uses.max" :label="`${r.name}剩余次数`" :disabled="ro" @set="(v) => w.uses(r.name, r.id, v, r.uses!.max)" /><small>/ {{ r.uses.max }}</small></span>
      <NumIn v-else-if="r.quantity > 0" :value="r.quantity" step :label="`${r.name}数量`" :disabled="ro" @set="(v) => w.quantity(r.name, r.id, v)" />
      <button class="trpg-icon-btn" type="button" :aria-label="`取消置顶${r.name}`" :disabled="ro" @click="unpin(r.id, r.name)"><Icon name="x" :size="12" /></button>
    </div>
  </div>
</template>
