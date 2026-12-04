<script setup lang="ts">
// 职业与出身单元的身份行（照 Tidy5e ActorTraitClasses：职业行 + 紧贴的子职业行；Tidy5e 只有这一条列表，不另做全人物子职业块）。
//   职业行：图标、名字、等级文字、每职业施法 / 生命骰、原始职业 ♛、⋯；子职业只跟所属职业。
//   左列不再显示逐级成长；成长只在右侧统一详情的“成长”里出现。
// 点一行 = pick（职业与出身弹窗在右边显示这一行的资料）；改等级只在右栏的升级 / 降级按钮里做。
// 本组件只显示、只发事件；看资料、编辑、换、删照旧走统一入口（在当前弹窗里翻页）。界面只读后端读数。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import Term from '../kit/Term.vue'
import { openEntry } from '../libview/open'
import { background, species } from './view'
import { useRaceFamily } from './race-family'
import { classBuilds, originId, orphanedSubclasses, type ClassBuild } from './view-tabs'

/** 左列只发身份/操作事件：不直接开删除弹窗，也不直接开资料库页；由 OriginsDialog 统一接。 */
export type BuildAction = {
  action: 'view' | 'edit' | 'lib' | 'remove' | 'original' | 'change-class' | 'primary-class' | 'change-subclass' | 'choose-subclass' | 'change-origin' | 'add-class' | 'add-race' | 'add-background' | 'multiclass'
  kind?: 'class' | 'subclass' | 'race' | 'background' | 'orphan'
  id?: string
  name?: string
  type?: string
  classId?: string
}
/** 选中的那一行（职业与出身弹窗里高亮）：class:编号 / sub:编号 / race / background。 */
const props = withDefaults(defineProps<{ selected?: string | null; showActions?: boolean }>(), { showActions: true })
const emit = defineEmits<{ pick: [key: string]; level: [c: ClassBuild, delta: number]; action: [action: BuildAction] }>()
const person = usePersonStore()
const s = computed(() => person.sheet!)
const ro = computed(() => person.readOnly)
const cls = computed(() => classBuilds(s.value))
const orphans = computed(() => orphanedSubclasses(s.value))
const origins = computed(() => [
  { key: 'race' as const, kind: 'races' as const, label: '种族', row: species(s.value), id: originId(s.value, 'race') },
  { key: 'background' as const, kind: 'backgrounds' as const, label: '背景', row: background(s.value), id: originId(s.value, 'background') },
])
/** 种族选中亚种时，左列把它折在基础种族下面；基础 / 亚种两个名字都能点开各自资料。 */
const raceFamily = useRaceFamily(computed(() => origins.value.find((o) => o.key === 'race')?.row?.ref ?? null))
const raceBase = computed(() => raceFamily.value?.base ?? null)
const view = (ref: unknown, name: string): void => { if (ref) openEntry(ref as never, name) }
/** 条目的图不在本战役包里（或路径失效）时不要留破图 + alt 文字，名字已经旁边显示。 */
const hideImg = (e: Event): void => { (e.target as HTMLImageElement).style.display = 'none' }
/** 官方技能 / 属性键 → 本战役语言（glossary 和人物页同一个显示出口）。 */
const labelOf = (group: 'abilities', key: string): string => String((person.glossary?.tables?.[group] as Record<string, string> | undefined)?.[key] ?? key)
const castOf = (c: ClassBuild): string => c.spellcasting ? `${labelOf('abilities', c.spellcasting.ability)} DC ${c.spellcasting.dc}` : ''
const hdOf = (c: ClassBuild): string => c.hitDice?.denomination ? `生命骰 ${c.hitDice.spent}/${c.hitDice.max} ${c.hitDice.denomination}` : ''
/** 作者叫法可能写作「德鲁伊结社」；列表里的来源标签用去掉职业名的短叫法。 */
const subLabel = (c: ClassBuild): string => c.subclassTitle.replace(c.name, '').trim() || '子职业'
const subCast = (c: ClassBuild): string => {
  const it = (s.value.items as Array<{ id: string; system?: { spellcasting?: { ability?: string; save?: number; dc?: number } } }> | undefined)?.find((i) => i.id === c.subclass?.id)
  const sc = it?.system?.spellcasting
  return sc?.ability ? `${labelOf('abilities', String(sc.ability))} DC ${Number(sc.save ?? sc.dc ?? 0)}` : ''
}

/**
 * 等级下拉：官方每一档都列（包括超过 20 的灰档）；写「N 级（+1 / -1）」，当前档写「（现在）」。
 * 官方 availableLevels 的 value = 差几级；界面用当前等级 + value 算显示级。
 */
type LevelOption = { value: string; label: string; disabled?: boolean }
const levelOptions = (c: ClassBuild): LevelOption[] => {
  const menu = c.levelsMenu.length ? c.levelsMenu : [{ delta: 0, disabled: false }]
  return menu.map((o) => {
    const lv = c.levels + o.delta
    const diff = o.delta ? `（${o.delta > 0 ? '+' : ''}${o.delta}）` : ''
    const now = o.delta === 0 ? '（现在）' : ''
    return { value: String(lv), label: `${lv} 级${diff}${now}${o.disabled ? ' · 总等级会超过 20' : ''}`, disabled: o.disabled }
  }).sort((a, b) => Number(a.value) - Number(b.value))
}
function pickLevel(c: ClassBuild, v: string | undefined): void { const d = Number(v) - c.levels; if (d) emit('level', c, d) }
/** 左列等级：用项目统一的菜单控件，选择后先收起菜单再换右栏。 */
const levelMenu = (c: ClassBuild) => levelOptions(c).map((o) => ({ key: o.value, label: o.label, disabled: o.disabled }))
/** 选 / 换子职业：只列这个职业的子职业（库里这个职业条目的名字 + 来源对上；同名 PHB / XPHB 各归各的）。 */
function pickSubclass(c: ClassBuild): void {
  emit('action', { action: 'choose-subclass', kind: 'class', id: c.id, classId: c.id, name: c.name })
}
/** 兼职：只列这个人还没有的职业（已有的职业升级用那一行的等级下拉）。作者从 1 级加、熟练按兼职给。 */
function multiclass(): void {
  emit('action', { action: 'multiclass' })
}
const total = computed(() => cls.value.reduce((n, c) => n + c.levels, 0))
const classMenu = (c: ClassBuild) => [
  { key: 'change', label: '更换该职业…', disabled: ro.value },
  ...(!c.original && cls.value.length > 1 ? [{ key: 'primary', label: '设置为主职业', disabled: ro.value }] : []),
  { key: 'remove', label: '删除该职业…', danger: true, disabled: ro.value },
]
function onClass(c: ClassBuild, key: string): void {
  emit('action', { action: key === 'change' ? 'change-class' : key === 'primary' ? 'primary-class' : key as BuildAction['action'], kind: 'class', id: c.id, name: c.name, type: 'class' })
}
function onSub(c: ClassBuild, key: string): void {
  if (!c.subclass) return
  emit('action', { action: key === 'change' ? 'change-subclass' : key as BuildAction['action'], kind: 'subclass', id: c.subclass.id, name: c.subclass.name, type: 'subclass', classId: c.id })
}
type Origin = (typeof origins.value)[number]
const originMenu = (o: Origin) => [
  { key: 'change', label: `更换该${o.label}…`, disabled: ro.value || !o.id },
  { key: 'remove', label: `删除该${o.label}`, danger: true, disabled: ro.value || !o.id },
]
function onOrigin(o: Origin, key: string): void {
  if (!o.id) return
  emit('action', { action: key === 'change' ? 'change-origin' : key as BuildAction['action'], kind: o.key as 'race' | 'background', id: o.id, name: `${o.label}${o.row?.name ?? ''}`, type: o.key })
}
function onOrphan(o: { id: string; name: string; ref?: unknown }, key: string): void {
  emit('action', { action: key === 'change' ? 'change-subclass' : key as BuildAction['action'], kind: 'orphan', id: o.id, name: o.name, type: 'subclass' })
}
</script>

<template>
  <div class="ps-build" data-testid="ps-build">
    <div v-if="!cls.length" class="ps-build-row" data-testid="ps-build-class-empty">
      <span class="ps-build-label">职业</span>
      <span class="ps-build-main">
        <span class="ps-build-adds">
          <button class="trpg-btn trpg-btn--primary trpg-btn--small" type="button" :disabled="ro" data-testid="ps-build-add-class" @click="emit('action', { action: 'add-class' })"><Icon name="books" :size="14" />从库里选</button>
        </span>
      </span>
      <span />
    </div>
    <template v-for="(c, i) in cls" :key="c.id">
      <div class="ps-build-row" data-testid="ps-build-class" :data-id="c.id" :data-picked="selected === `class:${c.id}` || undefined" @click="emit('pick', `class:${c.id}`)">
        <span class="ps-build-label">{{ i ? '' : '职业' }}</span>
        <span class="ps-build-main">
          <span class="ps-build-name">
            <span class="ps-build-role" :data-original="c.original || undefined">{{ c.original ? '主职' : '兼职' }}</span>
            <img v-if="c.img" :src="c.img" :alt="c.name" class="ps-build-img" @error="hideImg" />
            <Term v-if="c.ref" :label="`查看${c.name}`" @open="view(c.ref, c.name)">{{ c.name }}</Term><b v-else>{{ c.name }}</b>
            <Icon v-if="c.original" name="crown" :size="13" class="ps-build-crown" title="原始职业" />
          </span>
          <span class="ps-build-level" data-testid="ps-build-level" @click.stop><MoreMenu :label="`${c.name}改到几级`" :text="`${c.levels} 级`" :items="levelMenu(c)" @select="(v) => pickLevel(c, v)" /></span>
          <small v-if="castOf(c)" class="ps-build-note ps-build-cast">{{ castOf(c) }}</small>
          <small v-if="hdOf(c)" class="ps-build-note ps-build-hd">{{ hdOf(c) }}</small>
        </span>
        <span v-if="props.showActions" @click.stop><MoreMenu :label="c.name" :items="classMenu(c)" @select="onClass(c, $event)" /></span>
      </div>
      <div v-if="c.subclass" class="ps-build-row ps-build-sub" data-testid="ps-build-subclass" :data-picked="selected === `sub:${c.subclass.id}` || undefined" @click="emit('pick', `sub:${c.subclass.id}`)">
        <span class="ps-build-label" />
        <span class="ps-build-main"><Icon name="arrow-elbow-down-right" :size="13" class="ps-build-turn" />
          <img v-if="c.subclass.img" :src="c.subclass.img" :alt="c.subclass.name" class="ps-build-img" @error="hideImg" />
          <Term v-if="c.subclass.ref" :label="`查看${c.subclass.name}`" @open="view(c.subclass.ref, c.subclass.name)">{{ c.subclass.name }}</Term><span v-else>{{ c.subclass.name }}</span>
          <small v-if="c.subclass.source" class="ps-build-note">{{ c.subclass.source }}</small>
          <small v-if="subCast(c)" class="ps-build-note ps-build-cast">{{ subCast(c) }}</small>
        </span>
        <span v-if="props.showActions" @click.stop><MoreMenu :label="c.subclass.name" :items="[{ key: 'change', label: '更换该子职业…', disabled: ro }, { key: 'remove', label: '删除该子职业…', danger: true, disabled: ro }]" @select="onSub(c, $event)" /></span>
      </div>
      <div v-else-if="c.needsSubclass || c.subclassLevel" class="ps-build-row ps-build-sub" data-testid="ps-build-needs-sub">
        <span class="ps-build-label" />
        <span class="ps-build-main"><Icon name="arrow-elbow-down-right" :size="13" class="ps-build-turn" />
          <button v-if="c.needsSubclass" class="trpg-btn trpg-btn--primary trpg-btn--small" type="button" :disabled="ro" data-testid="ps-build-pick-sub" @click.stop="pickSubclass(c)">选择{{ subLabel(c) }}</button>
          <small v-else class="ps-build-note">到 {{ c.subclassLevel }} 级后可选{{ subLabel(c) }}</small>
          <small v-if="c.needsSubclass" class="ps-build-note">⚠ 已经到门槛，还没选</small>
        </span>
        <span />
      </div>
    </template>
    <div v-if="cls.length" class="ps-build-row ps-build-sub" data-testid="ps-build-class-add">
      <span class="ps-build-label" />
      <span class="ps-build-main">
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro || total >= 20" data-testid="ps-build-multiclass" @click="multiclass()"><Icon name="plus" :size="13" />兼职：加一个新职业</button>
        <small class="ps-build-note" data-testid="ps-build-total">人物总等级 {{ total }} / 20</small>
        <small v-if="total >= 20" class="ps-build-note">人物总等级已到 20，不能再加职业</small>
      </span>
      <span />
    </div>
    <div v-for="o in orphans" :key="o.id" class="ps-build-row ps-build-sub ps-build-orphan" data-testid="ps-build-orphan" :data-picked="selected === `sub:${o.id}` || undefined" @click="emit('pick', `sub:${o.id}`)">
      <span class="ps-build-label" />
      <span class="ps-build-main"><Icon name="warning" :size="13" class="ps-build-turn" />
        <img v-if="o.img" :src="o.img" :alt="o.name" class="ps-build-img" @error="hideImg" />
        <span>{{ o.name }}</span><small class="ps-build-note">对不上任何职业</small>
      </span>
      <span v-if="props.showActions" @click.stop><MoreMenu :label="o.name" :items="[{ key: 'change', label: '更换该子职业…', disabled: ro }, { key: 'remove', label: '删除该子职业…', danger: true, disabled: ro }]" @select="onOrphan(o, $event)" /></span>
    </div>
    <div v-for="o in origins" :key="o.key" class="ps-build-row" :data-testid="`ps-build-${o.key}`" :data-picked="selected === o.key || undefined" @click="o.row && emit('pick', o.key)">
      <span class="ps-build-label">{{ o.label }}</span>
      <span class="ps-build-main">
        <template v-if="o.row">
          <span v-if="o.key === 'race' && raceBase" class="ps-build-race" data-testid="ps-build-race-base">
            <Term v-if="raceBase.ref" :label="`查看${raceBase.name}`" @open="view(raceBase.ref, raceBase.name)">{{ raceBase.name }}</Term>
            <span v-else>{{ raceBase.name }}</span>
            <span class="ps-build-race-sub" data-testid="ps-build-race-sub">
              <Icon name="arrow-elbow-down-right" :size="12" class="ps-build-turn" />
              <Term v-if="o.row.ref" :label="`查看${o.row.name}`" @open="view(o.row.ref, o.row.name)">{{ o.row.name }}</Term>
              <span v-else>{{ o.row.name }}</span>
            </span>
          </span>
          <template v-else><Term v-if="o.row.ref" :label="`查看${o.row.name}`" @open="view(o.row!.ref, o.row!.name)">{{ o.row.name }}</Term><span v-else>{{ o.row.name }}</span></template>
        </template>
        <template v-else>
          <span class="ps-build-adds">
            <button class="trpg-btn trpg-btn--primary trpg-btn--small" type="button" :disabled="ro" :data-testid="`ps-build-pick-${o.key}`" @click="emit('action', { action: o.key === 'race' ? 'add-race' : 'add-background' })"><Icon name="books" :size="14" />从库里选</button>
          </span>
        </template>
      </span>
      <span v-if="o.row && props.showActions" @click.stop><MoreMenu :label="o.label" :items="originMenu(o)" @select="onOrigin(o, $event)" /></span>
      <span v-else />
    </div>
  </div>
</template>
