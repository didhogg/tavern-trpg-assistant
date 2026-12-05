import { markRaw } from 'vue'
import type { EntryRef } from '../../library/scopes'
import { useModalStore } from '../../stores/modal'
import { openUnit } from './modal-unit'
import ChallengeDialog from './ChallengeDialog.vue'
import TotalLevelDialog from './TotalLevelDialog.vue'
import ClassGrowth from './ClassGrowth.vue'
import LevelDialog from './LevelDialog.vue'
import OriginsDetail, { type OriginsView } from './OriginsDetail.vue'
import type { ClassBuild } from './view-tabs'

export function classLevelView(c: ClassBuild, delta: number, redo?: number): OriginsView {
  const to = redo ?? c.levels + delta
  return {
    kind: 'level', key: `${redo === undefined ? 'level' : 'redo'}:${c.id}:${to}`, classId: c.id, name: c.name,
    ref: (c.ref ?? null) as EntryRef | null, from: redo ?? c.levels, to,
    ...(redo === undefined ? {} : { redo: { top: c.levels } }),
  }
}

export function openLevelChange(c: ClassBuild, delta: number, redo?: number): void {
  if (redo !== undefined ? !c.ref : !delta || !c.levelsMenu.some(o => o.delta === delta && !o.disabled) || (delta > 0 && !c.ref)) return
  const view = classLevelView(c, delta, redo)
  openUnit({
    key: view.key, title: redo === undefined ? `${c.name} · 改等级` : `${c.name} · 重新选第 ${redo} 级`,
    component: markRaw(OriginsDetail), props: { view, page: true }, width: 760, height: 680, variant: 'dialog',
  })
}

export function openLevelDialog(name: string, chooseUpgrade = false): void {
  openUnit({
    key: 'person-level', title: `${chooseUpgrade ? '升级' : '等级与经验'} · ${name}`,
    component: markRaw(LevelDialog), props: { chooseUpgrade }, width: 560, height: 620, variant: 'dialog',
  })
}
export function openChallenge(name: string): void {
  openUnit({ key: 'person-challenge', title: `挑战等级 · ${name}`, component: markRaw(ChallengeDialog), width: 460, height: 300, variant: 'dialog' })
}
/** 怪物类型的总等级（官方没有这个字段，值记在人物上）。 */
export function openTotalLevel(name: string): void {
  openUnit({ key: 'person-total-level', title: `总等级 · ${name}`, component: markRaw(TotalLevelDialog), width: 460, height: 300, variant: 'dialog' })
}
export function openClassGrowth(): void {
  useModalStore().open({ key: 'person-growth', title: '已获成长', component: markRaw(ClassGrowth), width: 680, height: 620, variant: 'dialog' })
}
