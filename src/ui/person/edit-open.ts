// 打开模块的调整值抽屉（通用编辑窗口，P6-R）：哪一块（人物上的路径，或某件物品上的路径）+ 标题 + 可选的说明 / 总数 / 添加调整值落点。
// 一次只开一个，不叠加。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import { usePersonStore } from '../../stores/person'
import FieldEditor from './FieldEditor.vue'
import CombatDialog from './CombatDialog.vue'
import SkillDialog from './SkillDialog.vue'
import FieldsHeader from './FieldsHeader.vue'
import SkillTableDialog from './SkillTableDialog.vue'
import SpecialTraitsPage from './SpecialTraitsPage.vue'
import ItemPickPage from './ItemPickPage.vue'
import CurrencyPage from './CurrencyPage.vue'
import AttunePage from './AttunePage.vue'
import ItemCard from './ItemCard.vue'
import { itemLeave, NEW_ITEM_LEAVE_KEY, NEW_SPELL_LEAVE_KEY } from './item-leave'
import NewItemPage from './table/NewItemPage.vue'
import NewSpellPage, { type CustomSpellAfterAdd } from './table/NewSpellPage.vue'
import NewFeaturePage from './table/NewFeaturePage.vue'
import { kindPhrase } from './item-card-spec'
import type { PickScope, SpellPickTarget } from './pick-scope'
import type { CurrencyStart } from './currency-start'
import ImportAsk from './ask/ImportAsk.vue'
import type { AddKind } from '../../rules/kernel/card-types'
import type { PickKeep } from '../libview/usePickList'
import { addProp } from '../../rules/kernel/card-types'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useToastStore } from '../../stores/toast'
import { openStart } from '../libview/edit-flow'
import { packTitle } from '../libview/mine'
import { useLibViewStore } from '../../stores/libview'

export interface FieldsOpts { itemName?: string; hint?: string; total?: { label: string; value: string }; addKey?: string; names?: Record<string, string>; omitPaths?: string[]; /** 用后端整理好的组成代替「官方算出来的字段」：hp = 最大生命，ac / init / concentration = 战斗卡三项。 */ composition?: 'hp' | 'ac' | 'init' | 'concentration'; /** 把「底值」折进一个叫这个名字的折叠区（默认收起）。 */ foldBase?: string; summary?: Array<{ label: string; value: string }>; width?: number; /** 按这个分栏摆（field-sections.ts）。 */ sections?: Array<{ title?: string; paths?: string[]; slot?: string }>; /** 标题栏右侧放 撤销 / 重做 / 用回自动。 */ autoHeader?: boolean }
export function openFields(title: string, target: { itemId?: string; path: string }, opts: FieldsOpts = {}): void {
  const { width = 560, autoHeader, ...rest } = opts
  useModalStore().open({ key: `person-fields:${target.itemId ?? ''}:${target.path}`, title, component: markRaw(FieldEditor), props: { target, title, ...rest }, ...(autoHeader ? { header: markRaw(FieldsHeader), inheritHeader: true } : {}), variant: 'dialog', width, height: 760 })
}

/** 特殊特质窗口：only = flags 只开「特性 / 种族特质」，bonuses 只开「全局调整值」，不给 = 三栏全开。同一批官方字段。 */
export function openSpecialTraits(only?: 'flags' | 'bonuses'): void {
  useModalStore().open({ key: `person-special-traits:${only ?? 'all'}`, title: only === 'bonuses' ? '全局调整值' : '特殊特质', component: markRaw(SpecialTraitsPage), props: { only }, header: markRaw(FieldsHeader), inheritHeader: true, variant: 'dialog', width: 620, height: 720 })
}
/** 单个技能的设置窗口（熟练与属性 · 调整值 · 掷骰范围与优势 · 全局调整值 · 被动调整值）。 */
export function openSkill(key: string, label: string): void {
  useModalStore().open({ key: `person-skill:${key}`, title: `${label}设置`, component: markRaw(SkillDialog), props: { skillKey: key, label }, header: markRaw(FieldsHeader), inheritHeader: true, variant: 'dialog', width: 560, height: 760 })
}
/** 技能一览表：一行一个技能，一次保存。 */
export function openSkillTable(): void {
  useModalStore().open({ key: 'person-skill-table', title: '技能一览', component: markRaw(SkillTableDialog), variant: 'dialog', width: 760, height: 780 })
}

/** 战斗格右上小铅笔：护甲等级 · 先攻 · 专注三项在同一个窗口里改，一次保存。 */
export function openCombat(): void {
  useModalStore().open({ key: 'person-combat', title: '护甲等级 · 先攻 · 专注', component: markRaw(CombatDialog), variant: 'dialog', width: 600, height: 780 })
}

/** 从库里给人物加东西（物品 / 法术 / 专长），和「从模板加入」同一个两栏页。 */
/** heading = 弹窗标题换成这一句（如「为德鲁伊（2 级）选子职业」）；query = 打开时搜索框里先填的（刚新建的自制条目）。 */
/** scope = 组头「＋ 从库添加」带来的分类限制（只看这一组那一类，选择页上能点「看全部」去掉）。 */
/** editAfter = 自定义物品的「从现成物品改」：选好加进来后直接换成新物品的物品卡（停在详情）。 */
function pickPage(kind: AddKind, replace?: { id: string; name: string }, keep?: PickKeep, heading?: string, query?: string, gate?: boolean, scope?: PickScope, editAfter = false, spellPick?: SpellPickTarget): Parameters<ReturnType<typeof useModalStore>['open']>[0] {
  const baseTitle = heading ?? (replace ? `换掉「${replace.name}」` : { items: '加物品', spells: '加法术', feats: '加专长', conditions: '加状态或疾病', deities: '选神祇', races: '选种族', backgrounds: '选背景', classes: '加职业', subclasses: '选子职业' }[kind])
  const title = spellPick && !heading ? `加法术 · ${spellPick.label}还能学 ${Math.max(0, spellPick.remaining ?? 0)} 个` : baseTitle
  const pickKey = spellPick ? `:${spellPick.itemId}:${spellPick.kind}` : ''
  return { key: `person-pick:${kind}:${query ?? ''}:${scope?.label ?? ''}${pickKey}`, title, component: markRaw(ItemPickPage), props: { kind, replace, keep, query, gate, scope, editAfter, spellPick }, variant: 'dialog', width: 920, height: 680 }
}
export function openPick(kind: AddKind, replace?: { id: string; name: string }, keep?: PickKeep, heading?: string, query?: string, gate?: boolean, scope?: PickScope, editAfter = false, spellPick?: SpellPickTarget): void {
  useModalStore().open(pickPage(kind, replace, keep, heading, query, gate, scope, editAfter, spellPick))
}

/**
 * 新建自制职业 / 种族 / 背景 / 法术（驾驶员 11-25 评测：不另开入口；12-07 法术页不再有快捷新建，选择页里走这条）：进【我的库】同一个新建条目流程（选起点 → 编辑器 → 预览兼保存，选存进哪个包），
 * 类别按本战役规则定好；存好回到这里的选条目页、搜索框填好刚存的名字，点「用这条」走和官方条目同一条作者导入。
 */
export async function openNewOwn(kind: AddKind, opts: { replace?: boolean } = {}): Promise<void> {
  const app = useAppStore()
  const key = useCampaignStore().owner?.ownerKey
  if (!key) return
  const library = await app.svc().backend.kernelSave.libraryOf(key)
  const prop = addProp(library.rule, kind)
  const type = prop ? (await app.svc().backend.library.custom.entryTypes(library.codeSet)).find((t) => t.prop === prop) : undefined
  if (!type) { useToastStore().error('这套资料不收这一类自制条目'); return }
  // 存进哪个包：默认上次用的（一个包都没有时后端建「我的资料」，和「复制成我的」同一个默认），预览兼保存页还能换
  const custom = app.svc().backend.library.custom
  const packId = await custom.suggestedPack(library.codeSet)
  const mine = (await custom.packs(library.codeSet)).find((p) => p.id === packId)
  await useLibViewStore().loadPairs(app.svc())
  openStart(library.codeSet, mine ? { id: mine.id, name: packTitle(mine) } : null, type, ({ name }) => {
    const page = pickPage(kind, undefined, undefined, undefined, name)
    const m = useModalStore()
    // 自定义物品小窗：存好后小窗换成加物品页（下面的半填表单不留着）；其余入口照旧推进一页
    if (opts.replace) m.replace(page)
    else m.open(page)
  })
}

/** 已知要换成哪一条（子职业比较的“选这一个”）：直接进作者导入；旧条目走 ImportAsk 的替换预览。 */
export function openImportReplace(entryRef: unknown, name: string, replace?: { id: string; name: string }, title?: string): void {
  useModalStore().open({
    key: `person-import-replace:${replace?.id ?? ''}:${name}`,
    title: title ?? (replace ? `把「${replace.name}」换成「${name}」` : name),
    component: markRaw(ImportAsk),
    props: { entryRef, name, replace, closeOnBack: true },
    variant: 'dialog',
    width: 760,
    height: 680,
  })
}

/** 钱币管理（背包页钱币行的按钮；容器行的 [存入]/[取出] 交可选起点直接开转账页）。 */
export function openCurrency(start?: CurrencyStart): void {
  useModalStore().open({ key: 'person-currency', title: '钱币管理', component: markRaw(CurrencyPage), ...(start ? { props: { start } } : {}), variant: 'dialog', width: 520, height: 600 })
}
/** 同调面板（背包页「同调 x / y」）：已同调、等着同调的物品，最多同调几件。 */
export function openAttune(): void {
  useModalStore().open({ key: 'person-attune', title: '同调', component: markRaw(AttunePage), variant: 'dialog', width: 520, height: 560 })
}
/** 物品卡：战役里调整人物手里这一件（头部条、开关、放在、说明 / 详情 / 活动 / 效果）；不是库里的条目。 */
export function openItemCard(itemId: string, startTab?: 'desc' | 'detail' | 'acts' | 'effects', replace = false): void {
  const type = String(usePersonStore().sheet?.items?.find((i: { id: string }) => i.id === itemId)?.type ?? '')
  const page = { key: `person-item-card:${itemId}`, title: `调整${kindPhrase(type)}`, component: markRaw(ItemCard), props: { itemId, startTab }, variant: 'dialog' as const, width: 720, height: 780, canLeave: (again: () => void) => itemLeave.get(itemId)?.(again) ?? true }
  if (replace) useModalStore().replace(page)
  else useModalStore().open(page)
}
/** 快捷新建物品：类型 · 名字 · 数量，建好直接打开物品卡。type = 先选哪一类（组头 ＋ 带进来）。 */
/** 快捷新建特性（place = 预选哪一组，见 table/feature-create.ts）。 */
export function openNewFeature(place?: string): void {
  useModalStore().open({ key: `person-new-feature:${place ?? ''}`, title: '新建特性', component: markRaw(NewFeaturePage), props: { place }, variant: 'dialog', width: 520, height: 520 })
}
export function openNewItem(type?: string, afterAdd?: (itemId: string, name: string) => { hidden: boolean; clear: () => void } | null): void {
  useModalStore().open({
    key: `person-new-item:${type ?? ''}`, title: '自定义物品', component: markRaw(NewItemPage), props: { type, afterAdd }, variant: 'dialog', width: 560, height: 720, fit: true,
    canLeave: (again: () => void) => itemLeave.get(NEW_ITEM_LEAVE_KEY)?.(again) ?? true,
  })
}

/** 自定义法术小窗：可选预填环阶（组头 ＋ 带进来）；加入成功后交回新法术编号。 */
export function openNewSpell(level?: number, afterAdd?: CustomSpellAfterAdd): void {
  useModalStore().open({
    key: `person-new-spell:${level ?? ''}`, closeOnMask: true, title: '自定义法术', component: markRaw(NewSpellPage), props: { level, afterAdd }, variant: 'dialog', width: 680, height: 760, fit: true,
    canLeave: (again: () => void) => itemLeave.get(NEW_SPELL_LEAVE_KEY)?.(again) ?? true,
  })
}
