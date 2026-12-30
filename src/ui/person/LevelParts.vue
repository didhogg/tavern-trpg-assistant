<script setup lang="ts">
// 一件职业 / 子职业的“成长”：只读后端 sheet.levels，只展示已经获得、实际拥有的东西。
// 等级一横排一层；层内按来源分开。未来级、职业表里的 ScaleValue 数量不进入这里；升级预览另行显示。
import { computed } from 'vue'
import { grantItemOf, grantOff, type OffRow } from '../../rules/kernel/frame/off'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import Term from '../kit/Term.vue'
import { openEntry } from '../libview/open'
import { shownItemName, shownItemRef } from './view-tabs'
import { useGrowthFold } from './growth-fold'

interface BackendSpell { id: string; label?: string; level: number; ref?: unknown }
export interface LevelRowShown {
  itemId: string; itemType?: string; ref: string; level: number; advancement: string; type: string; title: string | null
  gained?: boolean; summary?: string | null; hp?: { value: number; mode: string } | null
  scale?: Array<{ label: string | null; from: number | string | null; to: number | string }>
  complete?: 'complete' | 'partial' | 'unconfigured'
  items: Array<{ id: string; part: string; label?: string; ref?: unknown }>; keys: Array<{ key: string; label: string | null; value?: number; ref?: unknown }>
  spells?: BackendSpell[]; gone?: BackendSpell[]
}
interface BackendGrowthRow {
  itemId: string; itemType: string; ref: string; level: number; advancement: string; type: string; title: string | null
  items: Array<{ id: string; label: string; part: string; ref?: unknown }>
  keys: Array<{ key: string; label: string | null; value?: number; ref?: unknown }>
  hp: { value: number; mode: string } | null
  spells?: BackendSpell[]; gone?: BackendSpell[]
}

/** itemId = 职业或子职业；classId = 职业本体（只有职业成长可以按级重选）。 */
const props = defineProps<{ itemIds: string[]; classId?: string; source: string; includeZero?: boolean; levelLabel?: string }>()
const emit = defineEmits<{ redo: [level: number] }>()
const person = usePersonStore()
const ro = computed(() => person.readOnly)
const s = computed(() => person.sheet!)
const off = computed(() => (s.value.off ?? []) as OffRow[])
const rows = computed<LevelRowShown[]>(() => {
  const growth = s.value.originGrowth as Record<string, BackendGrowthRow[]> | undefined
  if (growth && typeof growth === 'object') {
    return props.itemIds.flatMap((id) => (growth[id] ?? [])).map((r) => ({
      itemId: r.itemId, itemType: r.itemType, ref: r.ref, level: r.level, advancement: r.advancement, type: r.type, title: r.title,
      gained: true, hp: r.hp, items: r.items, keys: r.keys, spells: r.spells, gone: r.gone,
    }))
  }
  // 旧读数 / 测试存档没有 originGrowth 时的只读回退：仍旧只留已获得、实际有内容的那几行。
  return ((s.value.levels ?? []) as LevelRowShown[]).filter((r) => props.itemIds.includes(r.itemId)
    && (r.level > 0 || (props.includeZero && r.level === 0))
    && r.gained !== false
    && (r.items.length > 0 || r.keys.length > 0 || !!r.hp))
})
const grouped = computed(() => {
  const map = new Map<number, LevelRowShown[]>()
  for (const r of rows.value) map.set(r.level, [...(map.get(r.level) ?? []), r])
  return [...map.entries()].sort(([a], [b]) => (a === -1 ? 1 : b === -1 ? -1 : a - b)).map(([level, rows]) => ({ level, rows }))
})
const fold = useGrowthFold()
const everyOpen = computed(() => grouped.value.length > 0 && grouped.value.every((g) => fold.isOpen(g.level)))
const countOf = (g: { rows: LevelRowShown[] }): number => g.rows.reduce((n, r) => n + r.items.length + r.keys.length + (r.spells?.length ?? 0) + (r.gone?.length ?? 0) + (r.hp ? 1 : 0), 0)
const same = (a: OffRow, b: OffRow): boolean => a.ref === b.ref && (a.advancement ?? '') === (b.advancement ?? '') && (a.level ?? -1) === (b.level ?? -1) && (a.part ?? '') === (b.part ?? '')
const rowOff = (r: LevelRowShown, part: string, label: string): OffRow => ({ ref: r.ref, advancement: r.advancement, level: r.level, part, label })
const goneKeys = (r: LevelRowShown) => off.value.filter((o) => grantItemOf(o) === null && o.ref === r.ref && o.advancement === r.advancement && o.level === r.level && o.part)
const itemName = (it: { id: string; label?: string }): string => it.label ?? shownItemName(s.value, it.id) ?? it.id
const itemRef = (it: { id: string; ref?: unknown }): unknown => it.ref ?? shownItemRef(s.value, it.id)
const keyRef = (k: { ref?: unknown }): unknown => k.ref
const spellName = (sp: BackendSpell): string => sp.label ?? shownItemName(s.value, sp.id) ?? sp.id
const spellRef = (sp: BackendSpell): unknown => sp.ref ?? shownItemRef(s.value, sp.id)
const takeSpell = (sp: BackendSpell): void => { const name = spellName(sp); void person.setOff(`取下${name}`, [...off.value, grantOff(sp.id, name)]) }
const backSpell = (sp: BackendSpell): void => { void person.setOff(`补回${spellName(sp)}`, off.value.filter((o) => grantItemOf(o) !== sp.id)) }
const chipText = (k: { key: string; label: string | null; value?: number }): string => `${k.label ?? k.key}${k.value ? ` ${k.value > 0 ? '+' : ''}${k.value}` : ''}`
const take = (r: LevelRowShown, part: string, label: string): void => { void person.setOff(`取下${label}`, [...off.value, rowOff(r, part, label)]) }
const back = (o: OffRow): void => { void person.setOff(`补回${o.label ?? '这一项'}`, off.value.filter((x) => !same(x, o))) }
const modeText = (mode: string): string => ({ average: '取平均', roll: '掷骰', max: '最大', min: '最小', custom: '自定义', none: '不增加' } as Record<string, string>)[mode] ?? mode
const sourceLabel = (type?: string): string => type === 'subclass' ? '子职业' : type === 'race' ? '种族' : type === 'background' ? '背景' : '职业'
const levelTitle = (level: number): string => level === -1 ? '没记等级' : level ? `${level} 级` : (props.levelLabel || '来源')
</script>

<template>
  <div class="lp" data-testid="level-parts">
    <div v-if="grouped.length" class="lp-tools">
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" data-testid="growth-toggle-all" :aria-label="everyOpen ? '全部收起' : '全部展开'" @click="fold.setAll(!everyOpen)"><Icon :name="everyOpen ? 'arrows-in-line-vertical' : 'arrows-out-line-vertical'" :size="14" />{{ everyOpen ? '全部收起' : '全部展开' }}</button>
    </div>
    <section v-for="g in grouped" :key="g.level" class="lp-level" :data-testid="`level-group-${g.level}`" :data-open="fold.isOpen(g.level)">
      <header class="lp-level-head">
        <button type="button" class="lp-level-toggle" :aria-expanded="fold.isOpen(g.level)" :aria-label="`${fold.isOpen(g.level) ? '收起' : '展开'}${levelTitle(g.level)}`" :data-testid="`level-toggle-${g.level}`" @click="fold.toggle(g.level)">
          <Icon name="caret-right" :size="12" /><h4>{{ levelTitle(g.level) }}</h4><small>{{ countOf(g) }} 项</small>
        </button>
        <button v-if="classId && !ro && g.level >= 0" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" data-testid="origins-redo-level" @click="emit('redo', g.level)">重新选这一级</button>
      </header>
      <section v-for="r in fold.isOpen(g.level) ? g.rows : []" :key="`${r.advancement}:${r.level}`" class="lp-adv" :data-testid="`level-adv-${r.type}`">
        <h5><span class="lp-source">{{ sourceLabel(r.itemType) }}</span>{{ r.title ?? r.type }}</h5>
        <ul v-if="r.items.length" class="lp-items">
          <li v-for="it in r.items" :key="it.id" class="lp-item" :data-src="`来源：${source}`">
            <Term v-if="itemRef(it)" :label="`查看${itemName(it) }`" @open="openEntry(itemRef(it) as never, itemName(it))">{{ itemName(it) }}</Term><span v-else>{{ itemName(it) }}</span>
            <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :disabled="ro" :data-testid="`level-take-${it.id}`" @click="take(r, it.part, itemName(it))">取下</button>
          </li>
        </ul>
        <div v-if="r.keys.length" class="tr-pills">
          <span v-for="k in r.keys" :key="k.key" class="tr-chip" :data-src="`来源：${source}`" data-testid="level-key"><Term v-if="keyRef(k)" :label="`查看${k.label ?? k.key}`" @open="openEntry(keyRef(k) as never, k.label ?? k.key)">{{ chipText(k) }}</Term><template v-else>{{ chipText(k) }}</template><button type="button" class="tr-chip-x" :aria-label="`${k.value ? '不计入' : '取下'}${chipText(k)}`" :disabled="ro" @click="take(r, k.key, chipText(k))"><Icon name="x" :size="12" /></button></span>
        </div>
        <div v-if="r.spells?.length || r.gone?.length" class="tr-pills" data-testid="level-spells">
          <span v-for="sp in r.spells ?? []" :key="sp.id" class="tr-chip" :data-src="`来源：${source}`" data-testid="level-spell" :data-spell="sp.id"><Term v-if="spellRef(sp)" :label="`查看${spellName(sp)}`" @open="openEntry(spellRef(sp) as never, spellName(sp))">{{ spellName(sp) }}</Term><template v-else>{{ spellName(sp) }}</template><button type="button" class="tr-chip-x" :aria-label="`取下${spellName(sp)}`" :disabled="ro" @click="takeSpell(sp)"><Icon name="x" :size="12" /></button></span>
          <button v-for="sp in r.gone ?? []" :key="sp.id" type="button" class="tr-chip tr-chip--gone" :data-src="`来源：${source}，已取下，点了补回`" :disabled="ro" data-testid="level-gone" :data-spell="sp.id" @click="backSpell(sp)">{{ spellName(sp) }}<Icon name="arrow-counter-clockwise" :size="12" /></button>
        </div>
        <div v-if="r.hp" class="lp-metrics">
          <span class="tr-chip">生命值 +{{ r.hp.value }}（{{ modeText(r.hp.mode) }}）</span>
          <small class="lp-none">生命值按官方随等级算，不单项取下</small>
        </div>
        <div v-if="goneKeys(r).length" class="tr-pills">
          <button v-for="o in goneKeys(r)" :key="o.part" type="button" class="tr-chip tr-chip--gone" :data-src="`来源：${source}，已取下，点了补回`" :disabled="ro" data-testid="level-gone" @click="back(o)">{{ o.label ?? '已取下的一项' }}<Icon name="arrow-counter-clockwise" :size="12" /></button>
        </div>
        <p v-if="r.complete === 'unconfigured'" class="lp-none lp-warn">⚠ 这一条还没选完</p>
      </section>
    </section>
    <p v-if="person.levelsError" class="lp-none" role="alert">{{ person.levelsError }} <button type="button" class="trpg-btn trpg-btn--small" @click="person.loadLevels()">重试</button></p>
    <p v-else-if="s.levels === undefined" class="lp-none" role="status">正在读取成长记录…</p>
    <p v-else-if="!grouped.length" class="lp-none">还没有已获得的成长记录。</p>
  </div>
</template>
