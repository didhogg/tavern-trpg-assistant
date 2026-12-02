<script setup lang="ts">
// 右栏“它带来的”：按去向分组（属性 / 技能与语言 / 装备 / 特性 / 法术 / 其他），从后端 sheet.levels 读。
// 职业和子职业分开传 itemIds：职业概览只拿职业自己的成长，子职业概览只拿子职业自己的；逐级视图才把两件一起传进来。
import { computed } from 'vue'
import type { OffRow } from '../../rules/kernel/frame/off'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import Term from '../kit/Term.vue'
import { openEntry } from '../libview/open'
import { shownItemName, shownItemRef } from './view-tabs'
import type { LevelRowShown } from './LevelParts.vue'

const props = defineProps<{ itemIds: string[]; source: string; level?: number }>()
const person = usePersonStore()
const ro = computed(() => person.readOnly)
const s = computed(() => person.sheet!)

type GroupKey = 'ability' | 'skills' | 'equipment' | 'feature' | 'spell' | 'other'
const GROUPS: Array<{ key: GroupKey; label: string }> = [
  { key: 'ability', label: '属性' },
  { key: 'skills', label: '技能与语言' },
  { key: 'equipment', label: '装备' },
  { key: 'feature', label: '特性' },
  { key: 'spell', label: '法术' },
  { key: 'other', label: '其他' },
]
interface Grant {
  id: string; label: string; ref?: unknown; note?: string
  row: LevelRowShown; part?: string; value?: number; kind?: 'item' | 'key' | 'hp' | 'scale' | 'summary'
}
const rows = computed(() => ((s.value.levels ?? []) as LevelRowShown[])
  .filter((r) => props.itemIds.includes(r.itemId) && (props.level === undefined || r.level === props.level))
  .sort((a, b) => a.level - b.level || a.advancement.localeCompare(b.advancement)))
const itemType = (id: string): string => String((s.value.items as Array<{ id: string; type?: string }> | undefined)?.find((i) => i.id === id)?.type ?? '')
const groupOfItem = (id: string): GroupKey => {
  const type = itemType(id)
  if (type === 'spell') return 'spell'
  if (['feature', 'feat', 'class', 'subclass'].includes(type)) return 'feature'
  if (['equipment', 'weapon', 'consumable', 'tool', 'loot', 'container', 'backpack'].includes(type)) return 'equipment'
  return 'other'
}
const groupOfKey = (row: LevelRowShown, key: string): GroupKey => {
  if (row.type === 'AbilityScoreImprovement' || /^(str|dex|con|int|wis|cha)$/.test(key)) return 'ability'
  const prefix = key.split(':')[0]
  if (prefix === 'skills' || prefix === 'languages') return 'skills'
  if (prefix === 'armorProf' || prefix === 'weaponProf' || prefix === 'toolProf') return 'equipment'
  if (prefix === 'spell') return 'spell'
  return 'feature'
}
const groups = computed(() => {
  const out = new Map<GroupKey, Grant[]>(GROUPS.map((g) => [g.key, []]))
  for (const row of rows.value) {
    for (const it of row.items) {
      const label = shownItemName(s.value, it.id) ?? it.id
      out.get(groupOfItem(it.id))!.push({ id: `${row.advancement}:${row.level}:item:${it.id}`, label, ref: shownItemRef(s.value, it.id), row, part: it.part, kind: 'item' })
    }
    for (const k of row.keys) {
      const label = `${k.label ?? k.key}${k.value ? ` ${k.value > 0 ? '+' : ''}${k.value}` : ''}`
      out.get(groupOfKey(row, k.key))!.push({ id: `${row.advancement}:${row.level}:key:${k.key}`, label, ref: k.ref, row, part: k.key, value: k.value, kind: 'key' })
    }
    // 生命值 / 数值成长 / 摘要也放进“其他”；没有可单项取下的按钮
    if (row.hp) {
      const mode = { average: '取平均', roll: '掷骰', max: '最大', min: '最小', custom: '自定义', none: '不增加' }[row.hp.mode] ?? row.hp.mode
      out.get('other')!.push({ id: `${row.advancement}:${row.level}:hp`, label: `生命值 +${row.hp.value}（${mode}）`, row, kind: 'hp' })
    }
    for (const sc of row.scale ?? []) out.get('other')!.push({ id: `${row.advancement}:${row.level}:scale:${String(sc.label ?? '')}`, label: `${sc.label ?? '数值'} ${sc.from ?? '—'} → ${sc.to}`, row, kind: 'scale' })
    if (row.summary && !row.items.length && !row.keys.length && !row.hp && !(row.scale?.length)) out.get('other')!.push({ id: `${row.advancement}:${row.level}:summary`, label: row.summary, row, kind: 'summary' })
  }
  // 作者导入直接加的物品不在 dnd5e 的成长记录里（起始装备、法术、部分特性）：按人物身上的作者记录补上。
  // 职业页只补职业自己的；带 parentSubclassName 的是子职业带来的，留给子职业页。作者记录里没有单项取下写法，所以不画 [取下]。
  const rawItems = (s.value.items ?? []) as Array<{ id: string; type?: string; system?: { identifier?: string; classIdentifier?: string }; flags?: { plutonium?: { parentSubclassName?: string } } }>
  const owner = props.itemIds.map((id) => rawItems.find((i) => i.id === id)).find((i) => i?.type === 'class' || i?.type === 'subclass')
  const ownerKey = owner?.type === 'class' ? String(owner.system?.identifier ?? '') : owner?.type === 'subclass' ? String(owner.system?.identifier ?? '') : ''
  const parentKey = owner?.type === 'subclass' ? String(owner.system?.classIdentifier ?? '') : ''
  const seen = new Set(rows.value.flatMap((r) => r.items.map((i) => i.id)))
  const grants = (s.value.flags?.['tavern-trpg']?.grants ?? []) as Array<{ cls?: string; sub?: string; levels?: number[]; items?: string[] }>
  for (const grant of grants) {
    const match = owner?.type === 'class' ? grant.cls === ownerKey && !grant.sub : owner?.type === 'subclass' && grant.cls === parentKey && grant.sub === ownerKey
    if (!match) continue
    const level = Math.max(...(grant.levels ?? [1]))
    const pseudo: LevelRowShown = { itemId: owner!.id, itemType: owner!.type ?? '', ref: '', level, advancement: 'author-grant', type: 'AuthorGrant', title: '作者导入', items: [], keys: [], gained: true }
    for (const id of grant.items ?? []) {
      if (seen.has(id)) continue
      const item = rawItems.find((i) => i.id === id)
      if (!item || (owner?.type === 'class' && item.flags?.plutonium?.parentSubclassName && ['feat', 'feature'].includes(item.type ?? ''))) continue
      seen.add(id)
      out.get(groupOfItem(id))!.push({ id: `author:${id}`, label: shownItemName(s.value, id) ?? id, ref: shownItemRef(s.value, id), row: pseudo })
    }
  }
  return GROUPS.map((g, i) => ({ ...g, entries: out.get(g.key)!, open: i < 2 })).filter((g) => g.entries.length)
})
const off = computed(() => (s.value.off ?? []) as OffRow[])
const gone = (g: Grant): OffRow[] => g.part
  ? off.value.filter((o) => o.ref === g.row.ref && o.advancement === g.row.advancement && o.level === g.row.level && o.part === g.part)
  : []
const same = (a: OffRow, b: OffRow): boolean => a.ref === b.ref && (a.advancement ?? '') === (b.advancement ?? '') && (a.level ?? -1) === (b.level ?? -1) && (a.part ?? '') === (b.part ?? '')
const take = (g: Grant): void => { if (!g.part) return; void person.setOff(`取下${g.label}`, [...off.value, { ref: g.row.ref, advancement: g.row.advancement, level: g.row.level, part: g.part, label: g.label }]) }
const back = (o: OffRow): void => { void person.setOff(`补回${o.label ?? '这一项'}`, off.value.filter((x) => !same(x, o))) }
const sourceOf = (row: LevelRowShown): string => row.itemType === 'race' || row.itemType === 'background'
  ? props.source
  : `${row.itemType === 'subclass' ? '子职业' : '职业'} · ${row.level} 级`
</script>

<template>
  <div class="og" data-testid="level-parts">
    <details v-for="g in groups" :key="g.key" class="og-group" :open="g.open" :data-testid="g.key === 'ability' ? 'level-adv-AbilityScoreImprovement' : `origins-group-${g.key}`">
      <summary><span>{{ g.label }}</span><small>{{ g.entries.length }}</small></summary>
      <div class="og-list">
        <div v-for="e in g.entries" :key="e.id" class="og-row" :data-testid="e.kind === 'key' ? 'level-key' : undefined">
          <span class="og-label">
            <Term v-if="e.ref" :label="`查看${e.label}`" @open="openEntry(e.ref as never, e.label)">{{ e.label }}</Term>
            <template v-else>{{ e.label }}</template>
            <small v-if="!e.row.gained" class="og-future">未获得</small>
            <small v-if="e.row.complete === 'unconfigured' && e.row.level === 1" class="og-warn">⚠ 待选</small>
          </span>
          <span class="og-source">{{ sourceOf(e.row) }}</span>
          <button v-if="e.part && !ro" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet og-take" :disabled="!!gone(e).length" :data-testid="`origins-take-${e.id}`" @click="take(e)">取下</button>
          <button v-for="o in gone(e)" :key="o.part" type="button" class="tr-chip tr-chip--gone" :disabled="ro" :title="`${sourceOf(e.row)}，已取下，点了补回`" @click="back(o)">{{ o.label ?? e.label }}<Icon name="arrow-counter-clockwise" :size="12" /></button>
        </div>
      </div>
    </details>
    <p v-if="!groups.length" class="lp-none">这一条还没有可显示的成长记录。</p>
    <p v-if="person.levelsError" class="lp-none" role="alert">{{ person.levelsError }} <button type="button" class="trpg-btn trpg-btn--small" @click="person.loadLevels()">重试</button></p>
    <p v-else-if="s.levels === undefined" class="lp-none" role="status">正在读取成长记录…</p>
  </div>
</template>
