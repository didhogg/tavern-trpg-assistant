<script setup lang="ts">
// 法术页（照 Tidy5e tabs/ActorSpellbookTab.svelte）：施法职业卡（SpellcastingClassSummaryCard：施法属性 · 设为主施法属性 · 攻击 · DC · 已准备）
// · 工具条（搜索 · 排序 · 全部展开）· 按环分组表（组头 法术位圆点 SpellSlotTracker + 上限设置 SpellSlotManagement · ＋ 新建这一环）
// · 页底（ActorSpellbookFooter：专注中 → 打断）。第 5 批：工具条和环阶组头可开「自定义法术」小窗，也能从现成法术改、去资料库新建。
// 数据全取官方显示数据；写入经人物 store。
import { computed, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useToastStore } from '../../stores/toast'
import { openPrepare } from './prepare-open'
import Icon from '../kit/Icon.vue'
import { openNewOwn, openNewSpell, openPick } from './edit-open'
import { openSpellSlots } from './spell-slots-open'
import { named } from './view'
import SpellSlotPips from './SpellSlotPips.vue'
import { useSpellSetup } from './use-spell-setup'
import { spellRemaining } from './spell-pick-filter'
import type { SpellSetupSlot } from '../../stores/person-reads'
import type { SpellLimit } from '../../rules/kernel/frame/spell-limits'
import type { ShellEffect, SpellSlot } from '../../rules/kernel/frame/shell-rows'
import type { Displayed } from '../../rules/kernel/shown'
import DocTable from './table/DocTable.vue'
import TableBar from './table/TableBar.vue'
import { useTable } from './table/use-table'
import { flatRows, shownName, type DocGroup, type DocRow } from './table/rows'
import { canUseDocRow, openActionWorkflow, quickRollDocRow } from '../workflow/entry'

const person = usePersonStore()
const toast = useToastStore()
const t = useTable('spells')
const ro = computed(() => person.readOnly)
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方显示数据没有类型声明 */
/** 这一项施法的准备公式在哪件职业 / 子职业上（官方施法卡不带编号：按它自己存的公式对，多个一样的按顺序对）。 */
function preparationOwner(formula: unknown, index: number): string | null {
  const list = ((person.sheet?.items ?? []) as any[]).filter((i) => (i.type === 'class' || i.type === 'subclass') && i.system?.spellcasting?.progression !== 'none' && String(i.system?.spellcasting?.preparation?.formula ?? '') === String(formula ?? ''))
  return list.length ? String(list[Math.min(index, list.length - 1)].id) : null
}
interface LimitView extends SpellLimit { key: 'cantrips' | 'known'; label: string; itemId: string }
const { setup: spellSetup } = useSpellSetup()
const casting = computed(() => ((person.sheet?.view?.parts?.spells?.spellcasting ?? []) as any[]).map((c, i) => {
  const max = Number(c.preparation?.max ?? 0); const value = Number(c.preparation?.value ?? 0)
  const cls = spellSetup.value?.classes[i] ?? null
  const limits: LimitView[] = []
  if (cls?.cantrips && cls.cantrips.max > 0) limits.push({ ...cls.cantrips, key: 'cantrips', label: '戏法', itemId: cls.itemId })
  if (cls?.known && cls.known.max > 0) limits.push({ ...cls.known, key: 'known', label: '已学法术', itemId: cls.itemId })
  return {
    label: String(c.label ?? ''), ability: String(c.ability?.ability ?? ''), abilityName: named(person.glossary, 'abilities', c.ability?.ability ?? ''), mod: Number(c.ability?.mod ?? 0),
    attack: Number(c.attack ?? 0), save: c.save, primary: !!c.primary, prepared: max ? `${value} / ${max}` : '', over: max > 0 ? Math.max(0, value - max) : 0,
    owner: preparationOwner(c.preparation?.formula, i), limits,
  }
}))
const actorCantrips = computed<LimitView | null>(() => {
  const lim = spellSetup.value?.actorCantrips ?? null
  return lim && lim.max > 0 ? { ...lim, key: 'cantrips', label: '戏法', itemId: '' } : null
})
const setupSlots = computed(() => new Map((spellSetup.value?.slots ?? []).map((s) => [s.key, s])))
const setupSlotOf = (key: string | null | undefined): Displayed<SpellSetupSlot> | null => (key ? setupSlots.value.get(key) ?? null : null)
/** 施法卡标题官方法是「职业 施法」；加法术窗口标题 / 归属只写职业名。 */
const casterName = (label: string): string => label.replace(/\s*施法$/, '')
/** 戏法 / 已学没学满：点左边数字去加这个职业的法术（学满或超了、只读时只是普通数字）。 */
function addLimitSpell(c: { label: string }, l: LimitView): void {
  if (ro.value || l.count >= l.max) return
  openPick('spells', undefined, undefined, undefined, undefined, undefined, undefined, false, { itemId: l.itemId, kind: l.key, label: casterName(c.label), remaining: spellRemaining(l.count, l.max) })
}
/** 点「已准备 x / y」：打开「准备法术」悬浮窗（准备 / 设置两个页签）。 */
const editPrepared = (c: { label: string; owner: string | null }): void => { if (c.owner) openPrepare(c.owner, c.label) }
/** 多个施法职业：卡片默认收成一行，点标题展开（只在这次打开时记着）。 */
const multi = computed(() => casting.value.length > 1)
const openCards = ref(new Set<string>())
const isOpen = (c: { label: string }): boolean => !multi.value || openCards.value.has(c.label)
const toggleCard = (c: { label: string }): void => { const n = new Set(openCards.value); if (n.has(c.label)) n.delete(c.label); else n.add(c.label); openCards.value = n }
/** 勾选后超出准备上限：提示一次（只是提示，不拦着、不替玩家取消）。 */
watch(() => casting.value.map((c) => c.over), (now, before) => { now.forEach((n, i) => { if (n > (before?.[i] ?? 0)) toast.info(`${casting.value[i]!.label}：已准备 ${casting.value[i]!.prepared}，超出 ${n} 个`) }) })
/** 一个法术都没有（没搜索词、没筛选）：给空状态。 */
const noSpells = computed(() => !((person.sheet?.items ?? []) as any[]).some((i) => i.type === 'spell'))
const signed = (n: number): string => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`)
/** 专注中的效果（人物身上带“专注”状态的效果；Tidy5e 页底 Concentrating 按钮）。 */
const concEffects = computed(() => ((person.sheet?.effects ?? []) as any[]).filter((e) => (e.statuses ?? []).includes('concentrating') && !e.disabled))
const concentrating = computed(() => concEffects.value.length > 0)
const concentrationText = computed(() => {
  const effects: Displayed<ShellEffect>[] = person.sheet?.shellRows?.effects ?? []
  const names = effects
    .filter((effect) => effect.kind === 'concentration')
    .map((effect) => String(effect.name ?? '').trim()).filter((name) => name && name !== '专注')
  return names.length ? `专注中：${names.join('、')} · 打断` : '专注中 · 打断'
})

const slots = computed(() => new Map(((person.sheet?.shellRows?.slots ?? []) as Displayed<SpellSlot>[]).map(slot => [slot.key, slot])))
const groupGear = (g: DocGroup): boolean => !!g.usesSlots && !!g.slot && slots.value.has(g.slot)
/** 这一组是几环（官方分区自己说的 dataset.level；「额外法术」这类不是按环的组没有＋）。 */
const spellLevel = (g: DocGroup): number | null => (g.dataset?.method === 'item' || typeof g.dataset?.level !== 'number' ? null : g.dataset.level)
/** 组头最右上角的「＋」：从库添加（只看这一环）/ 新建法术（法术是复杂条目，走库里同一套新建条目流程，存好回选择页；驾驶员 12-07 / 12-08）。 */
/** 自定义法术加好后：看它是不是被当前搜索 / 筛选藏起来了；藏起来了提示条给「清除筛选」。 */
function afterCustomAdd(itemId: string): { hidden: boolean; clear: () => void } {
  const visible = t.groups.value.some((g) => flatRows(g.rows).some((r) => r.id === itemId))
  return { hidden: !visible, clear: () => { t.query.value = ''; t.clearFilters() } }
}
function addCustom(g: DocGroup): void {
  const level = spellLevel(g)
  openNewSpell(level === null ? undefined : level, afterCustomAdd)
}
const addIn = (g: DocGroup, how: 'lib' | 'new'): void => {
  const level = spellLevel(g)
  if (how === 'new') void openNewOwn('spells')
  else openPick('spells', undefined, undefined, undefined, undefined, undefined, level === null ? undefined : { label: level === 0 ? '戏法' : `${level} 环`, level })
}
/** 旧存档里记错法术方式的法术（后端按「来源职业是契约魔法」认出，见 shell-rows.ts misfiledSpells）：一键把官方的法术方式改成契约魔法（一条撤销）。 */
const misfiled = computed(() => ((person.sheet?.shellRows as { misfiled?: string[] } | undefined)?.misfiled ?? []))
const misfiledNames = computed(() => misfiled.value.map((id) => shownName(person.sheet!, id)).join('、'))
const fileMisfiled = (): void => { void person.edit(`把${misfiled.value.length}个法术归到契约魔法`, misfiled.value.map((id) => ({ kind: 'item' as const, itemId: id, path: 'system.method', value: 'pact' }))) }
const setPrimary = (ability: string, label: string): void => { void person.edit(`${label}设为主施法属性`, [{ kind: 'set', path: 'system.attributes.spellcasting', value: ability }]) }
/** 打断专注 = 删掉专注效果（官方 endConcentration 也是这样）。 */
const breakConc = (): void => { void person.edit('打断专注', concEffects.value.map((e) => ({ kind: 'effectDelete' as const, effectId: String(e._id ?? e.id) }))) }
function onQuickRoll(row: DocRow, kind: 'hit' | 'save' | 'damage'): void {
  quickRollDocRow({ actorId: person.id ?? '', actorName: person.sheet?.name ?? '', row, kind })
}
function onUseRow(row: DocRow, activityId?: string): void {
  if (!person.id) return
  openActionWorkflow({ actorId: person.id, itemId: row.id, itemType: row.type, itemDisplayName: row.name, activityId })
}
</script>

<template>
  <div class="ps-spells" data-testid="ps-spells">
    <div v-if="casting.length" class="ps-casting">
      <div v-for="c in casting" :key="c.label" class="ps-card ps-casting-card" :data-compact="!isOpen(c) || undefined" data-testid="ps-casting">
        <div class="ps-casting-head">
          <button v-if="multi" class="ps-casting-toggle" type="button" :aria-expanded="isOpen(c)" :aria-label="`${isOpen(c) ? '收起' : '展开'}${c.label}`" data-testid="ps-casting-toggle" @click="toggleCard(c)"><Icon :name="isOpen(c) ? 'caret-down' : 'caret-right'" :size="13" />{{ c.label }}</button>
          <b v-else class="ps-casting-title">{{ c.label }}</b>
        </div>
        <button class="trpg-icon-btn ps-casting-gear" type="button" aria-label="施法设置" title="施法与法术位设置" :disabled="ro" data-testid="ps-spell-slots-card" @click="openSpellSlots()"><Icon name="gear" :size="14" /></button>
        <span v-if="!isOpen(c)" class="ps-casting-sum" data-testid="ps-casting-sum">{{ c.abilityName }} {{ signed(c.mod) }} · 攻击 {{ signed(c.attack) }} · DC {{ c.save }}<template v-if="c.prepared"> · 已准备 {{ c.prepared }}</template></span>
        <template v-else>
          <span><small>施法属性</small><i class="ps-casting-ab">{{ c.abilityName }} <em class="ps-casting-mod" data-testid="ps-casting-mod">{{ signed(c.mod) }}</em></i>
            <button v-if="!c.primary" class="ps-link-btn" type="button" :disabled="ro" data-testid="ps-casting-primary" @click="setPrimary(c.ability, c.abilityName)">设为主施法属性</button>
            <em v-else class="ps-tag">主施法</em>
          </span>
          <span><small>法术攻击</small>{{ signed(c.attack) }}</span>
          <span><small>豁免 DC</small>{{ c.save }}</span>
          <button v-if="c.prepared" class="ps-casting-prep" type="button" :disabled="ro || !c.owner" :data-over="c.over || undefined" title="点开：准备法术、改每天最多能准备几个" data-testid="ps-casting-prepared" @click="editPrepared(c)"><small>已准备</small>{{ c.prepared }}<em v-if="c.over">超出 {{ c.over }}</em></button>
          <div v-if="c.limits.length" class="ps-casting-limits" data-testid="ps-casting-limits">
            <div v-for="l in c.limits" :key="l.key" class="ps-casting-limit" :data-over="l.over || undefined" :data-kind="l.key" :data-testid="`ps-limit-${l.key}`" role="group" :aria-label="`${l.label}：${l.count} / ${l.max}，点开设置`" title="点这一行打开施法与法术位设置" @click="openSpellSlots()">
              <small>{{ l.label }}</small>
              <span class="ps-limit-num">
                <button v-if="!ro && l.count < l.max" class="ps-limit-count ps-limit-add" type="button" data-testid="ps-limit-count" :aria-label="`还能学 ${spellRemaining(l.count, l.max)} 个，去加法术`" :title="`还能学 ${spellRemaining(l.count, l.max)} 个，去加法术`" @click.stop="addLimitSpell(c, l)">{{ l.count }}</button><b v-else data-testid="ps-limit-count" title="现在有几个，加减法术自己变">{{ l.count }}</b><span aria-hidden="true"> / </span>
                <b class="ps-limit-max" data-testid="ps-limit-max">{{ l.max }}</b>
              </span>
              <em v-if="l.over" class="ps-limit-over" data-testid="ps-limit-over">超 {{ l.over }} 个</em>
            </div>
          </div>
        </template>
      </div>
    </div>
    <div v-if="!casting.length && actorCantrips" class="ps-casting" data-testid="ps-actor-cantrips">
      <div class="ps-card ps-casting-card">
        <div class="ps-casting-head"><b class="ps-casting-title">戏法</b></div>
        <button class="trpg-icon-btn ps-casting-gear" type="button" aria-label="施法设置" title="施法与法术位设置" :disabled="ro" data-testid="ps-spell-slots-card" @click="openSpellSlots()"><Icon name="gear" :size="14" /></button>
        <div class="ps-casting-limits">
          <div class="ps-casting-limit" :data-over="actorCantrips.over || undefined" :data-kind="actorCantrips.key" :data-testid="`ps-limit-${actorCantrips.key}`" role="group" :aria-label="`戏法：${actorCantrips.count} / ${actorCantrips.max}，点开设置`" title="点这一行打开施法与法术位设置" @click="openSpellSlots()">
            <small>戏法</small>
            <span class="ps-limit-num">
              <button v-if="!ro && actorCantrips.count < actorCantrips.max" class="ps-limit-count ps-limit-add" type="button" data-testid="ps-limit-count" :aria-label="`还能学 ${spellRemaining(actorCantrips.count, actorCantrips.max)} 个，去加法术`" :title="`还能学 ${spellRemaining(actorCantrips.count, actorCantrips.max)} 个，去加法术`" @click.stop="openPick('spells')">{{ actorCantrips.count }}</button><b v-else data-testid="ps-limit-count">{{ actorCantrips.count }}</b><span aria-hidden="true"> / </span>
              <b class="ps-limit-max" data-testid="ps-limit-max">{{ actorCantrips.max }}</b>
            </span>
            <em v-if="actorCantrips.over" class="ps-limit-over" data-testid="ps-limit-over">超 {{ actorCantrips.over }} 个</em>
          </div>
        </div>
      </div>
    </div>
    <TableBar v-model:query="t.query.value" v-model:sort="t.sort.value" v-model:grouping="t.grouping.value" v-model:expand="t.expand.value" v-model:filters="t.filters.value" v-model:origin="t.origin.value" :origin-options="t.originOptions" :controls="t.controls.value" placeholder="搜法术" testid="ps-spells">
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-new-spell" @click="openNewSpell(undefined, afterCustomAdd)"><Icon name="plus" :size="14" />自定义法术</button>
      <button class="trpg-btn trpg-btn--primary trpg-btn--small" type="button" :disabled="ro" data-testid="ps-spells-add" @click="openPick('spells')"><Icon name="plus" :size="14" />从库里加法术</button>
      <button v-if="!casting.length" class="trpg-icon-btn" type="button" aria-label="施法设置" title="施法与法术位设置" :disabled="ro" data-testid="ps-spell-slots-toolbar" @click="openSpellSlots()"><Icon name="gear" :size="14" /></button>
    </TableBar>
    <div v-if="noSpells && !t.query.value && !t.filters.value.length" class="ps-empty" data-testid="ps-spells-empty">
      <b>还没有法术</b>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="ro" data-testid="ps-spells-empty-add" @click="openPick('spells')"><Icon name="plus" :size="14" />从库里加法术</button>
      <p class="ps-drawer-note">也可以点上面的「自定义法术」自己写一个。</p>
    </div>
    <p v-else-if="!t.groups.value.length" class="ps-drawer-note">没有符合的法术。</p>
    <div v-if="misfiled.length" class="ps-misfiled" role="status" data-testid="ps-misfiled">
      <span>{{ misfiledNames }}：来自契约魔法职业，旧存档里却记成了普通法术位，所以没排进「契约魔法」。</span>
      <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="ro" data-testid="ps-misfiled-fix" @click="fileMisfiled">归到契约魔法</button>
    </div>
    <DocTable domain="spell" tab="spell" :groups="t.groups.value" :expand="t.expand.value" :manual="t.sortKey.value === 'm'" creatable create-label="新建法术" middle-add="自定义法术" :addable="(g) => spellLevel(g) !== null" :can-use="canUseDocRow" testid="ps-spell" @add="addIn" @middle="addCustom" @section="t.section" @quick-roll="onQuickRoll" @use="onUseRow">
      <template #group="{ group }">
        <SpellSlotPips v-if="group.slot && slots.has(group.slot)" :pool="slots.get(group.slot)!" :setup="setupSlotOf(group.slot)" />
        <button v-if="groupGear(group)" class="trpg-icon-btn ps-slot-gear" type="button" aria-label="法术位" title="法术位" :disabled="ro" data-testid="ps-spell-slots-open" @click="openSpellSlots(group.slot)"><Icon name="gear" :size="13" /></button>
      </template>
    </DocTable>
    <footer v-if="concentrating" class="dt-foot" data-testid="ps-spells-foot">
      <button class="trpg-btn trpg-btn--small dt-conc" type="button" :disabled="ro" title="点了打断专注" data-testid="ps-conc-break" @click="breakConc"><Icon name="sparkle" :size="14" />{{ concentrationText }}</button>
    </footer>
  </div>
</template>
