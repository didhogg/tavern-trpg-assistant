// 系统自己按生命、负重开关的效果（浴血、超重）怎么认：内核里的状态栏（frame/shell-rows.ts）和
// 人物状态记到棋子上（core/map/token-state.ts）同一套。力竭不算（它按人物记的等级走，是用户调的）。

/** dnd5e 的固定编号（系统源码 ActiveEffect5e.ID；单测对着源码核）。内核里用运行时那张表，拿不到运行时的地方用这份。 */
export const DND5E_EFFECT_IDS: Record<string, string> = { BLOODIED: 'dnd5ebloodied000', ENCUMBERED: 'dnd5eencumbered0', EXHAUSTION: 'dnd5eexhaustion0' }

export function automaticKind(effectId: unknown, ids: Record<string, string>): 'hp' | 'load' | 'system' | null {
  const key = Object.keys(ids).find((k) => ids[k] === effectId && k !== 'EXHAUSTION')
  return key === undefined ? null : key === 'BLOODIED' ? 'hp' : key === 'ENCUMBERED' ? 'load' : 'system'
}
