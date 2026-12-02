<script setup lang="ts">
// 职业与出身单元的行（照 Tidy5e ActorTraitClasses：职业行 + 紧贴的子职业行；Tidy5e 只有这一条列表，不另做全人物子职业块）。
//   职业行：图标、名字、等级下拉、每职业施法 / 生命骰、原始职业 ♛、⋯；子职业只跟所属职业。
//   逐级行按 itemId 分 [职业] / [结社]，不把子职业内容混进职业行；对不上任何职业的子职业单独列在最后。
// 点一行 = pick（职业与出身弹窗在右边显示这一行的资料）；改等级 = level（弹窗右边走升级问答或降级确认）。
// 本组件只显示、只发事件；看资料、编辑、换、删照旧走统一入口（在当前弹窗里翻页）。界面只读官方显示数据。
import { computed, markRaw } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useToastStore } from '../../stores/toast'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import SelectField from '../kit/SelectField.vue'
import Term from '../kit/Term.vue'
import { openEntry } from '../libview/open'
import { libraryRow, sameRef, subclassOf } from '../libview/usePickList'
import type { EntryRef } from '../../library/scopes'
import { openFields, openPick } from './edit-open'
import RemoveConfirm from './RemoveConfirm.vue'
import { background, species } from './view'
import { classBuilds, originId, orphanedSubclasses, shownItemName, type ClassBuild } from './view-tabs'
import type { LevelRowShown } from './LevelParts.vue'

/** 选中的那一行（职业与出身弹窗里高亮）：class:编号 / sub:编号 / lvl:职业编号:等级 / race / background。 */
const props = defineProps<{ selected?: string | null; levels?: boolean }>()
const emit = defineEmits<{ pick: [key: string]; level: [c: ClassBuild, delta: number] }>()
const person = usePersonStore()
const toast = useToastStore()
const modal = useModalStore()
const s = computed(() => person.sheet!)
const ro = computed(() => person.readOnly)
const cls = computed(() => classBuilds(s.value))
const orphans = computed(() => orphanedSubclasses(s.value))
const origins = computed(() => [
  { key: 'race' as const, kind: 'races' as const, label: '种族', row: species(s.value), id: originId(s.value, 'race') },
  { key: 'background' as const, kind: 'backgrounds' as const, label: '背景', row: background(s.value), id: originId(s.value, 'background') },
])
const view = (ref: unknown, name: string): void => { if (ref) openEntry(ref as never, name) }
/** 条目的图不在本战役包里（或路径失效）时不要留破图 + alt 文字，名字已经旁边显示。 */
const hideImg = (e: Event): void => { (e.target as HTMLImageElement).style.display = 'none' }
const edit = (id: string, name: string): void => openFields(name, { itemId: id, path: 'system' }, { width: 680, itemName: name })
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

/** 每个职业（连子职业）各级得到了什么：一级一行，职业 / 子职业分开标来源；只列已升到的级，没到的在右栏。 */
function levelLines(c: ClassBuild): Array<{ level: number; parts: Array<{ kind: 'class' | 'sub'; text: string }> }> {
  if (!props.levels) return []
  const ids = [c.id, c.subclass?.id].filter((x): x is string => !!x)
  const rows = ((s.value.levels ?? []) as LevelRowShown[]).filter((r) => ids.includes(r.itemId) && r.level > 0 && r.level <= c.levels)
  const levels = [...new Set(rows.map((r) => r.level))].sort((a, b) => a - b)
  const textOf = (itemId: string, level: number): string => {
    const found = rows.filter((r) => r.itemId === itemId && r.level === level)
    return found.flatMap((r) => (r.items.length ? r.items.map((x) => shownItemName(s.value, x.id) ?? '') : [r.title ?? ''])).filter(Boolean).join('　')
  }
  return levels.map((level) => ({
    level,
    parts: [
      { kind: 'class' as const, text: textOf(c.id, level) },
      ...(c.subclass ? [{ kind: 'sub' as const, text: textOf(c.subclass.id, level) }] : []),
    ].filter((x) => x.text),
  }))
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
/** 选 / 换子职业：只列这个职业的子职业（库里这个职业条目的名字 + 来源对上；同名 PHB / XPHB 各归各的）。 */
async function pickSubclass(c: ClassBuild, replace?: { id: string; name: string }): Promise<void> {
  const row = c.ref ? await libraryRow(c.ref as EntryRef) : null
  if (!row) { toast.error(`${c.name}在本战役库里没有资料（自定义职业或包没开），列不出它的子职业`); return }
  openPick('subclasses', replace, (item) => subclassOf(item, row.item as Record<string, unknown>), `为${c.name}（${c.levels} 级）选${subLabel(c)}`)
}
/** 兼职：只列这个人还没有的职业（已有的职业升级用那一行的等级下拉）。作者从 1 级加、熟练按兼职给。 */
function multiclass(): void {
  openPick('classes', undefined, (_item, ref) => !cls.value.some((c) => sameRef(c.ref as EntryRef, ref)), '兼职：加一个新职业（从 1 级开始）')
}
const total = computed(() => cls.value.reduce((n, c) => n + c.levels, 0))
/** 编辑分两种（驾驶员 11-25 评测：分清改的是哪里）：改这张人物卡上的这一件 / 到库里打开原条目。 */
const editItems = (ref: unknown) => [
  { key: 'edit', label: '改这张人物卡上的', disabled: ro.value },
  { key: 'lib', label: '到库里编辑原条目', disabled: !ref },
]
const confirmRemove = (id: string, name: string, type: string): void => {
  modal.open({ key: `remove:${id}`, title: `删除${name}`, component: markRaw(RemoveConfirm), props: { itemId: id, name, type }, variant: 'dialog', width: 520, height: 560 })
}
const classMenu = (c: ClassBuild) => [
  { key: 'view', label: '看资料', disabled: !c.ref },
  ...editItems(c.ref),
  ...(!c.original && cls.value.length > 1 ? [{ key: 'original', label: '设为原始职业', disabled: ro.value }] : []),
  { key: 'remove', label: `删除这个职业（退回 ${c.levels} 级）`, danger: true, disabled: ro.value },
]
function onClass(c: ClassBuild, key: string): void {
  if (key === 'view' || key === 'lib') view(c.ref, c.name)
  else if (key === 'edit') edit(c.id, c.name)
  else if (key === 'original') void person.edit(`把${c.name}设为原始职业`, [{ kind: 'set', path: 'system.details.originalClass', value: c.id }])
  else if (key === 'remove') confirmRemove(c.id, c.name, 'class')
}
function onSub(c: ClassBuild, key: string): void {
  if (!c.subclass) return
  if (key === 'view' || key === 'lib') view(c.subclass.ref, c.subclass.name)
  else if (key === 'edit') edit(c.subclass.id, c.subclass.name)
  else if (key === 'change') void pickSubclass(c, { id: c.subclass.id, name: c.subclass.name })
  else if (key === 'remove') confirmRemove(c.subclass.id, c.subclass.name, 'subclass')
}
type Origin = (typeof origins.value)[number]
const originMenu = (o: Origin) => [
  { key: 'view', label: '看资料', disabled: !o.row?.ref },
  ...editItems(o.row?.ref).map((x) => (x.key === 'edit' ? { ...x, disabled: x.disabled || !o.id } : x)),
  { key: 'change', label: `换${o.label}…`, disabled: ro.value },
  { key: 'remove', label: `删除${o.label}`, danger: true, disabled: ro.value || !o.id },
]
function onOrigin(o: Origin, key: string): void {
  if (key === 'view' || key === 'lib') view(o.row?.ref, o.row?.name ?? '')
  else if (key === 'edit' && o.id) edit(o.id, o.row?.name ?? o.label)
  else if (key === 'change') openPick(o.kind, o.id ? { id: o.id, name: o.row?.name ?? o.label } : undefined)
  else if (key === 'remove' && o.id) confirmRemove(o.id, `${o.label}${o.row?.name ?? ''}`, o.key)
}
function onOrphan(o: { id: string; name: string; ref?: unknown }, key: string): void {
  if (key === 'view' || key === 'lib') view(o.ref, o.name)
  else if (key === 'edit') edit(o.id, o.name)
  else if (key === 'remove') confirmRemove(o.id, o.name, 'subclass')
}
</script>

<template>
  <div class="ps-build" data-testid="ps-build">
    <div v-if="!cls.length" class="ps-build-row" data-testid="ps-build-class-empty">
      <span class="ps-build-label">职业</span>
      <span class="ps-build-main">
        <span class="ps-build-adds">
          <button class="trpg-btn trpg-btn--primary trpg-btn--small" type="button" :disabled="ro" data-testid="ps-build-add-class" @click="openPick('classes')"><Icon name="books" :size="14" />从库里选</button>
        </span>
      </span>
      <span />
    </div>
    <template v-for="(c, i) in cls" :key="c.id">
      <div class="ps-build-row" data-testid="ps-build-class" :data-id="c.id" :data-picked="selected === `class:${c.id}` || undefined" @click="emit('pick', `class:${c.id}`)">
        <span class="ps-build-label">{{ i ? '' : '职业' }}</span>
        <span class="ps-build-main">
          <span class="ps-build-name">
            <img v-if="c.img" :src="c.img" :alt="c.name" class="ps-build-img" @error="hideImg" />
            <Term v-if="c.ref" :label="`查看${c.name}`" @open="view(c.ref, c.name)">{{ c.name }}</Term><b v-else>{{ c.name }}</b>
            <Icon v-if="c.original" name="crown" :size="13" class="ps-build-crown" title="原始职业" />
          </span>
          <span class="ps-build-level" @click.stop><SelectField :key="c.levels" :model-value="String(c.levels)" :options="levelOptions(c)" :label="`${c.name}改到几级`" :disabled="ro" data-testid="ps-build-level" @update:model-value="(v) => pickLevel(c, v)" /></span>
          <small v-if="castOf(c)" class="ps-build-note ps-build-cast">{{ castOf(c) }}</small>
          <small v-if="hdOf(c)" class="ps-build-note ps-build-hd">{{ hdOf(c) }}</small>
        </span>
        <span @click.stop><MoreMenu :label="c.name" :items="classMenu(c)" @select="onClass(c, $event)" /></span>
      </div>
      <div v-if="c.subclass" class="ps-build-row ps-build-sub" data-testid="ps-build-subclass" :data-picked="selected === `sub:${c.subclass.id}` || undefined" @click="emit('pick', `sub:${c.subclass.id}`)">
        <span class="ps-build-label" />
        <span class="ps-build-main"><Icon name="arrow-elbow-down-right" :size="13" class="ps-build-turn" />
          <img v-if="c.subclass.img" :src="c.subclass.img" :alt="c.subclass.name" class="ps-build-img" @error="hideImg" />
          <Term v-if="c.subclass.ref" :label="`查看${c.subclass.name}`" @open="view(c.subclass.ref, c.subclass.name)">{{ c.subclass.name }}</Term><span v-else>{{ c.subclass.name }}</span>
          <small v-if="c.subclass.source" class="ps-build-note">{{ c.subclass.source }}</small>
          <small v-if="subCast(c)" class="ps-build-note ps-build-cast">{{ subCast(c) }}</small>
        </span>
        <span @click.stop><MoreMenu :label="c.subclass.name" :items="[{ key: 'view', label: '看资料', disabled: !c.subclass.ref }, ...editItems(c.subclass.ref), { key: 'change', label: '换子职业…', disabled: ro }, { key: 'remove', label: '删除子职业', danger: true, disabled: ro }]" @select="onSub(c, $event)" /></span>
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
      <div v-for="l in levelLines(c)" :key="`${c.id}:${l.level}`" class="ps-build-row ps-build-sub ps-build-lvl" data-testid="ps-build-lvl" :data-level="l.level" :data-picked="selected === `lvl:${c.id}:${l.level}` || undefined" @click="emit('pick', `lvl:${c.id}:${l.level}`)">
        <span class="ps-build-label" />
        <span class="ps-build-main">
          <b class="ps-build-lvl-n">{{ l.level }} 级</b>
          <span v-for="p in l.parts" :key="p.kind" class="ps-build-lvl-part"><span class="ps-build-src" :data-kind="p.kind">{{ p.kind === 'class' ? '职业' : subLabel(c) }}</span>{{ p.text }}</span>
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
      <span @click.stop><MoreMenu :label="o.name" :items="[{ key: 'view', label: '看资料', disabled: !o.ref }, ...editItems(o.ref), { key: 'remove', label: '删除子职业', danger: true, disabled: ro }]" @select="onOrphan(o, $event)" /></span>
    </div>
    <div v-for="o in origins" :key="o.key" class="ps-build-row" :data-testid="`ps-build-${o.key}`" :data-picked="selected === o.key || undefined" @click="o.row && emit('pick', o.key)">
      <span class="ps-build-label">{{ o.label }}</span>
      <span class="ps-build-main">
        <template v-if="o.row"><Term v-if="o.row.ref" :label="`查看${o.row.name}`" @open="view(o.row!.ref, o.row!.name)">{{ o.row.name }}</Term><span v-else>{{ o.row.name }}</span></template>
        <template v-else>
          <span class="ps-build-adds">
            <button class="trpg-btn trpg-btn--primary trpg-btn--small" type="button" :disabled="ro" :data-testid="`ps-build-pick-${o.key}`" @click="openPick(o.kind)"><Icon name="books" :size="14" />从库里选</button>
          </span>
        </template>
      </span>
      <span v-if="o.row" @click.stop><MoreMenu :label="o.label" :items="originMenu(o)" @select="onOrigin(o, $event)" /></span>
      <span v-else />
    </div>
  </div>
</template>
