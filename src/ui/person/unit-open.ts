// 页头三个单元的编辑弹窗（驾驶员 11-25：页头每个框右上小铅笔 / 点框 → 这个单元的编辑弹窗）。
// 已有弹窗时同一个入口会在弹窗里翻页（stores/modal.ts open）。职业与出身 / 等级与经验 / 特征三个弹窗用 openUnit（带撤销 / 重做，见 modal-unit.ts）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import { openUnit } from './modal-unit'
import NameDialog from './NameDialog.vue'
import ExperienceDialog from './ExperienceDialog.vue'
import AwardDialog from './AwardDialog.vue'
import OriginsDialog from './OriginsDialog.vue'
import TraitsDialog from './TraitsDialog.vue'
import TraitPage from './TraitPage.vue'
import AttributesPanel from './AttributesPanel.vue'
import AbilityDialog from './AbilityDialog.vue'
import AttributeHistory from './AttributeHistory.vue'
import ManualAdjustDialog from './ManualAdjustDialog.vue'

export function openName(): void {
  useModalStore().open({ key: 'person-name', title: '名字与身份', component: markRaw(NameDialog), variant: 'dialog', width: 560, height: 720 })
}

/** 页头快捷入口和模块铅笔使用同一份表单。 */
export function openExperience(name: string, quick = false): void {
  openUnit({ key: 'person-experience', title: quick ? `加经验 · ${name}` : '等级与经验', component: markRaw(ExperienceDialog), variant: 'dialog', width: 440, height: 350 })
}

/** 获取经验：击败这个怪物，把经验发给队伍里勾选的人。 */
export function openAward(name: string): void {
  useModalStore().open({ key: 'person-award', title: `获取经验 · ${name}`, component: markRaw(AwardDialog), variant: 'dialog', width: 480, height: 560 })
}

/** 特征：13 类总览（阵营 12-08 起在名字模块）；focus = 从属性页齿轮进来时滚到身体项的那一节。 */
export function openTraits(opts: { focus?: string } = {}): void {
  openUnit({ key: 'person-traits', title: '特征', component: markRaw(TraitsDialog), props: opts, variant: 'dialog', width: 560, height: 720 })
}

/** 某一类特质的勾选子页（与抽屉里「选择 ›」同一个入口）。 */
export function openTraitPage(trait: string, title?: string): void {
  openUnit({ key: `person-trait:${trait}`, title: title ?? '特质', component: markRaw(TraitPage), props: { trait }, variant: 'dialog', width: 560, height: 720 })
}

/** 职业与出身：start = 打开时选中哪一行（class:编号 / sub:编号 / race / background）；level = 直接进某个职业的改等级流程。 */
export function openOrigins(opts: { start?: string; level?: { classId: string; delta: number } } = {}): void {
  openUnit({ key: 'person-origins', title: '职业与出身', component: markRaw(OriginsDialog), props: opts, variant: 'dialog', width: 920, height: 720 })
}

/** 整体属性面板：六属性账本 + 属性生成。 */
export function openAttributes(): void {
  useModalStore().open({ key: 'person-attributes', title: '属性', component: markRaw(AttributesPanel), header: markRaw(AttributeHistory), inheritHeader: true, variant: 'dialog', width: 920, height: 720 })
}

/** 单项属性弹窗：页头卡片右上角齿轮打开；只编辑这一个属性。 */
export function openAbility(key: string, name?: string): void {
  useModalStore().open({ key: `person-ability:${key}`, title: name ?? '属性', component: markRaw(AbilityDialog), header: markRaw(AttributeHistory), inheritHeader: true, props: { abilityKey: key, abilityName: name }, variant: 'dialog', width: 560, height: 720 })
}

/** 一个属性的手动调整项目管理（新增 / 修改 / 删除 / 停用启用）。 */
export function openManualAdjustments(key: string, name?: string): void {
  useModalStore().open({ key: `person-manual:${key}`, title: `${name ?? '属性'} · 手动调整`, component: markRaw(ManualAdjustDialog), header: markRaw(AttributeHistory), inheritHeader: true, props: { abilityKey: key, abilityName: name }, variant: 'dialog', width: 560, height: 640 })
}
