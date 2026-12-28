// 没有人物卡的棋子自己记的状态（只作记号，不算规则）拼成和人物读数一样的形状：状态栏、添加窗口、底栏九种判断（core/status.ts）原样能用；
// 它们要写的改动（SheetEdit）在这里落回 flags.runtime。纯函数。
import type { SheetEdit } from '../../rules/kernel/frame/commands-sheet'
import type { StatusMeta, StatusSheet } from '../status'
import type { TokenEffect, TokenRuntime } from './token-data'

const UNIT_WORD: Record<string, string> = { rounds: '轮', turns: '回合', seconds: '秒', minutes: '分钟', hours: '小时', days: '天', months: '月', years: '年' }
const plain = (html: unknown): string => String(html ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&amp;/g, '&').trim()

export function runtimeSheet(runtime: TokenRuntime): StatusSheet {
  const statuses = runtime.statuses ?? [], effects = runtime.effects ?? []
  const row = { itemId: null, source: null, auto: null }
  return {
    system: { attributes: { exhaustion: runtime.statusLevels?.exhaustion ?? 0 } },
    shellRows: { effects: [
      ...statuses.map((id) => ({ ...row, id: `status:${id}`, kind: 'status' as const, name: id, duration: null, statusId: id, statuses: [id], dismiss: 'status' as const, passive: false })),
      ...effects.filter((e) => !e.disabled).map((e) => ({ ...row, id: e.id, kind: 'effect' as const, name: e.name, duration: e.duration ?? null, statusId: null, statuses: [], dismiss: 'disable' as const, passive: e.kind === 'custom' && !e.duration })),
    ] },
    effects: effects.map((e) => ({ id: e.id, disabled: !!e.disabled, description: e.description ?? '', mark: e.kind || e.sourceRef ? { kind: e.kind ?? 'custom', ...(e.sourceRef ? { sourceRef: e.sourceRef } : {}) } : null })),
  }
}

/** 把一批改动落到棋子自己记的状态上；不认识的改动 = 报错，不悄悄丢。newId 给新建的记号编号。 */
export function applyRuntimeEdits(runtime: TokenRuntime, edits: readonly SheetEdit[], statuses: readonly StatusMeta[], newId: () => string): TokenRuntime {
  let on = [...(runtime.statuses ?? [])], effects = [...(runtime.effects ?? [])]
  const levels = { ...(runtime.statusLevels ?? {}) }
  for (const e of edits) {
    if (e.kind === 'status') {
      const group = statuses.find((s) => s.id === e.statusId)?.group
      const same = new Set(group ? statuses.filter((s) => s.group === group).map((s) => s.id) : [e.statusId])
      on = on.filter((id) => !(e.active ? same.has(id) : id === e.statusId))
      if (e.active) on.push(e.statusId)
    } else if (e.kind === 'set' && e.path === 'system.attributes.exhaustion') {
      if (Number(e.value) > 0) levels.exhaustion = Number(e.value); else delete levels.exhaustion
    } else if (e.kind === 'effect' && e.path === 'disabled') {
      effects = effects.map((x) => (x.id === e.effectId ? { ...x, disabled: !!e.value } : x))
    } else if (e.kind === 'effectDelete') {
      effects = effects.filter((x) => x.id !== e.effectId)
    } else if (e.kind === 'effectCreate') {
      const d = e.data as { name?: string; description?: string; duration?: { value?: number | null; units?: string }; flags?: { 'tavern-trpg'?: { kind?: string; sourceRef?: TokenEffect['sourceRef'] } } }
      const mark = d.flags?.['tavern-trpg'], duration = d.duration?.value ? `${d.duration.value} ${UNIT_WORD[d.duration.units ?? ''] ?? d.duration.units ?? ''}`.trim() : ''
      effects.push({ id: newId(), name: String(d.name ?? ''), kind: mark?.kind === 'disease' ? 'disease' : 'custom', ...(duration ? { duration } : {}), ...(d.description ? { description: plain(d.description) } : {}), ...(mark?.sourceRef ? { sourceRef: mark.sourceRef } : {}) })
    } else throw new Error('这枚棋子没有人物卡，记不了这一项')
  }
  const { statuses: _s, statusLevels: _l, effects: _e, ...rest } = runtime
  return { ...rest, ...(on.length ? { statuses: on } : {}), ...(Object.keys(levels).length ? { statusLevels: levels } : {}), ...(effects.length ? { effects } : {}) }
}
