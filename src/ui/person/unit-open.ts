// 页头三个单元的编辑弹窗（驾驶员 11-25：页头每个框右上小铅笔 / 点框 → 这个单元的编辑弹窗）。
// 已有弹窗时同一个入口会在弹窗里翻页（stores/modal.ts open）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import NameDialog from './NameDialog.vue'
import ExperienceDialog from './ExperienceDialog.vue'
import OriginsDialog from './OriginsDialog.vue'
import TraitsDialog from './TraitsDialog.vue'
import AttributesPanel from './AttributesPanel.vue'
import AbilityDialog from './AbilityDialog.vue'
import AttributeHistory from './AttributeHistory.vue'
import ManualAdjustDialog from './ManualAdjustDialog.vue'

export function openName(): void {
  useModalStore().open({ key: 'person-name', title: '名字', component: markRaw(NameDialog), variant: 'dialog', width: 440, height: 260 })
}

/** 页头快捷入口和模块铅笔使用同一份表单。 */
export function openExperience(name: string, quick = false): void {
  useModalStore().open({ key: 'person-experience', title: quick ? `加经验 · ${name}` : '等级与经验', component: markRaw(ExperienceDialog), variant: 'dialog', width: 440, height: 350 })
}

/** 特征：体型 / 生物类型 / 速度 / 感官 / 阵营（选项从库里取，点了就生效）。 */
export function openTraits(): void {
  useModalStore().open({ key: 'person-traits', title: '特征', component: markRaw(TraitsDialog), variant: 'dialog', width: 560, height: 720 })
}

/** 职业与出身：start = 打开时选中哪一行（class:编号 / sub:编号 / race / background）；level = 直接进某个职业的改等级流程。 */
export function openOrigins(opts: { start?: string; level?: { classId: string; delta: number } } = {}): void {
  useModalStore().open({ key: 'person-origins', title: '职业与出身', component: markRaw(OriginsDialog), props: opts, variant: 'dialog', width: 920, height: 720 })
}

/** 整体属性面板：六属性账本 + 属性生成。 */
export function openAttributes(): void {
  useModalStore().open({ key: 'person-attributes', title: '属性', component: markRaw(AttributesPanel), header: markRaw(AttributeHistory), variant: 'dialog', width: 920, height: 720 })
}

/** 单项属性弹窗：页头卡片右上角齿轮打开；只编辑这一个属性。 */
export function openAbility(key: string, name?: string): void {
  useModalStore().open({ key: `person-ability:${key}`, title: name ?? '属性', component: markRaw(AbilityDialog), header: markRaw(AttributeHistory), props: { abilityKey: key, abilityName: name }, variant: 'dialog', width: 560, height: 720 })
}

/** 一个属性的手动调整项目管理（新增 / 修改 / 删除 / 停用启用）。 */
export function openManualAdjustments(key: string, name?: string): void {
  useModalStore().open({ key: `person-manual:${key}`, title: `${name ?? '属性'} · 手动调整`, component: markRaw(ManualAdjustDialog), header: markRaw(AttributeHistory), props: { abilityKey: key, abilityName: name }, variant: 'dialog', width: 560, height: 640 })
}
