// 战斗格三项（AC / 先攻 / 专注）各自的调整值窗口参数：格子上的小齿轮（单开一项）和右上小铅笔（三项一起改）共用，数都取读数。
import type { FieldsOpts } from './edit-open'
import type { PersonSheet } from '../../stores/person'
import { signed } from './view'

export interface CombatPart { key: 'ac' | 'init' | 'concentration'; title: string; target: { path: string }; opts: FieldsOpts }

export function combatParts(sys: PersonSheet['system']): CombatPart[] {
  const a = sys.attributes ?? {}
  const parts: CombatPart[] = [
    { key: 'ac', title: '护甲等级', target: { path: 'system.attributes.ac' }, opts: { total: { label: 'AC', value: String(a.ac?.value ?? '') }, addKey: 'system.attributes.ac.bonus', composition: 'ac', foldBase: '公式与底值' } },
    { key: 'init', title: '先攻', target: { path: 'system.attributes.init' }, opts: { total: { label: '先攻', value: signed(a.init?.total) }, addKey: 'system.attributes.init.bonus', composition: 'init' } },
  ]
  if (a.concentration) parts.push({ key: 'concentration', title: '专注', target: { path: 'system.attributes.concentration' }, opts: { total: { label: '专注豁免', value: signed(a.concentration?.save) }, addKey: 'system.attributes.concentration.bonuses.save', composition: 'concentration' } })
  return parts
}
