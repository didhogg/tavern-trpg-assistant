// 状态在人物和没人物卡的棋子之间搬（P8-6A 返工 §5.4）：解除同步、人物没了、转成人物都只走这两个函数。纯函数。
import type { SheetEdit } from '../../rules/kernel/frame/commands-sheet'
import type { TokenEffect, TokenRuntime } from './token-data'
import { automaticKind, DND5E_EFFECT_IDS } from '../../rules/kernel/auto-effects'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)

export const UNIT_WORD: Record<string, string> = { rounds: '轮', turns: '回合', seconds: '秒', minutes: '分钟', hours: '小时', days: '天', months: '月', years: '年' }
export const plainText = (html: unknown): string => String(html ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim()
const htmlOf = (text: string): string => text.split('\n').map((line) => `<p>${line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`).join('')

/** 名单里那一行读得到的几格。 */
export interface PersonLine { hp?: { value?: number | null; max?: number | null; effectiveMax?: number | null; temp?: number | null } | null; ac?: number | null; speed?: number | string | null }

const durationText = (d: unknown): string => (isRow(d) && d.value ? `${String(d.value)} ${UNIT_WORD[String(d.units)] ?? String(d.units ?? '')}`.trim() : '')
function durationOf(text: string | undefined): { value: number; units: string } | null {
  const m = /^(\d+)\s*(.+)$/.exec(text ?? '')
  const units = m && Object.entries(UNIT_WORD).find(([, word]) => word === m[2])?.[0]
  return m && units ? { value: Number(m[1]), units } : null
}
const ownMark = (e: Row): { manual?: boolean; kind?: string; sourceRef?: TokenEffect['sourceRef'] } | null => {
  const flags = isRow(e.flags) ? e.flags['tavern-trpg'] : undefined
  return isRow(flags) && (flags.manual || flags.kind) ? flags : null
}

/**
 * 人物现在的状态记成棋子自己的一份。actor = kernel.actors 里那个人（doc 是完整数据）；line = 名单那一行（上限、护甲、速度）。
 * 手动和从库里加的效果都带（没写持续的、停用的也带）；装备、种族的常驻效果留在人物卡，它们临时造成的状态照记。
 */
export function runtimeOfPerson(actor: { doc?: unknown } | undefined, line: PersonLine | null | undefined): TokenRuntime {
  const doc = isRow(actor?.doc) ? actor.doc : null
  const attributes = isRow(doc?.system) && isRow(doc.system.attributes) ? doc.system.attributes : {}
  const own = isRow(attributes.hp) ? attributes.hp : {}
  const max = num(line?.hp?.effectiveMax) || num(line?.hp?.max) || num(own.max)
  const value = num(own.value) ?? num(line?.hp?.value) ?? max
  const temp = num(own.temp) ?? num(line?.hp?.temp)
  const statuses = new Set<string>(), effects: TokenEffect[] = []
  const lit = (e: Row): void => { if (e.disabled !== true) for (const id of Array.isArray(e.statuses) ? e.statuses : []) if (typeof id === 'string' && id !== 'exhaustion') statuses.add(id) }
  // 按血量、负重自动挂的不带：没有人物卡的棋子不会自己消掉它
  for (const e of rows(doc?.effects).filter((x) => !automaticKind(x._id, DND5E_EFFECT_IDS))) {
    const mark = ownMark(e), timed = durationText(e.duration)
    if (!mark) lit(e)
    // 官方状态自己那条只记状态编号；手动加的、有持续时间的另记一条
    if (!mark && !(timed && !(Array.isArray(e.statuses) && e.statuses.length))) continue
    if (mark) lit(e)
    const description = plainText(e.description)
    effects.push({
      id: typeof e._id === 'string' ? e._id : `effect${effects.length}`, name: String(e.name ?? ''),
      kind: mark?.kind === 'disease' ? 'disease' : mark?.kind === 'status' ? 'status' : 'custom',
      ...(e.disabled === true ? { disabled: true } : {}), ...(timed ? { duration: timed } : {}),
      ...(description ? { description } : {}), ...(mark?.sourceRef ? { sourceRef: mark.sourceRef } : {}),
    })
  }
  for (const item of rows(doc?.items)) for (const e of rows(item.effects)) if (durationText(e.duration)) lit(e)
  const exhaustion = num(attributes.exhaustion)
  return {
    ...(max ? { hp: { value: value ?? max, max, ...(temp ? { temp } : {}) } } : {}),
    ...(line?.ac != null ? { ac: line.ac } : {}), ...(line?.speed != null ? { speed: typeof line.speed === 'number' ? `${line.speed} 尺` : line.speed } : {}),
    ...(statuses.size ? { statuses: [...statuses] } : {}), ...(exhaustion ? { statusLevels: { exhaustion } } : {}), ...(effects.length ? { effects } : {}),
  }
}

/** 把棋子自己记的状态带回人物。 */
export function editsOfRuntime(runtime: TokenRuntime): SheetEdit[] {
  const hp = runtime.hp
  const set = (path: string, value: unknown): SheetEdit => ({ kind: 'set', path, value })
  return [
    ...(hp ? [set('system.attributes.hp.max', hp.max), set('system.attributes.hp.value', hp.value)] : []),
    ...(hp?.temp ? [set('system.attributes.hp.temp', hp.temp)] : []),
    ...(runtime.statuses ?? []).map((statusId): SheetEdit => ({ kind: 'status', statusId, active: true })),
    ...(runtime.statusLevels?.exhaustion ? [set('system.attributes.exhaustion', runtime.statusLevels.exhaustion)] : []),
    ...(runtime.effects ?? []).map((e): SheetEdit => {
      const duration = durationOf(e.duration), marked = e.kind === 'disease' || e.kind === 'status'
      return {
        kind: 'effectCreate',
        data: {
          name: e.name, disabled: !!e.disabled, ...(duration ? { duration } : {}), ...(e.description ? { description: htmlOf(e.description) } : {}),
          flags: { 'tavern-trpg': { manual: true, ...(marked ? { kind: e.kind } : {}), ...(e.sourceRef ? { sourceRef: e.sourceRef } : {}) } },
        },
      }
    }),
  ]
}
