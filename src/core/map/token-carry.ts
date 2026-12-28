// 整张地图被复制、存库、导出、覆盖时棋子怎么走（P8-6A 设计稿 §2.2 那张表）。纯函数。
import { categoryOf } from '../../rules/kernel/people-roster'
import { usableImage } from './token-look'
import { tokenFlags, withTokenFlags, type TokenDoc } from './token-data'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])

interface Actor { id: string; name?: string; adjustments?: Record<string, unknown>; doc?: Record<string, unknown> }
const actorsOf = (kernel: unknown): Actor[] => rows(isRow(kernel) ? kernel.actors : undefined) as unknown as Actor[]
/** 这份战役里的队员（名册「队伍」分类）。 */
export const partyIdsOf = (kernel: unknown): Set<string> =>
  new Set(actorsOf(kernel).filter((a) => categoryOf(a.adjustments ?? {}, typeof a.doc?.type === 'string' ? a.doc.type : null) === 'party').map((a) => a.id))

/**
 * 带出本战役的棋子：指向本战役人物的编号去掉（名字照人物现在的记下）；
 * 队员棋子只有 keepParty 时才带。收在标记里的同样处理。scene = 那枚棋子所在的图。
 */
export function portableTokens(tokens: unknown, kernel: unknown, keepParty: boolean): Row[] {
  const party = partyIdsOf(kernel), names = new Map(actorsOf(kernel).map((a) => [a.id, a.name]))
  return rows(tokens).flatMap((t) => {
    const flags = tokenFlags(t)
    if (!flags.personId) return [t]
    if (!keepParty && party.has(flags.personId)) return []
    const name = flags.named ? undefined : names.get(flags.personId)
    // 带出去以后读不到这个人的头像了：没单独设过图的，把头像写进棋子，脸不丢
    const texture = (t.texture ?? {}) as { src?: string }, face = texture.src ? '' : usableImage(actorsOf(kernel).find((a) => a.id === flags.personId)?.doc?.img)
    return [{ ...withTokenFlags(t as TokenDoc, { personId: undefined, named: undefined }), ...(name ? { name } : {}), ...(face ? { texture: { ...texture, src: face } } : {}) }]
  })
}
/** 整个地图段带出去之前过一遍。keepParty(图编号) = 这张图带着运行记录。 */
export function portableMap<T extends Row>(map: T, kernel: unknown, keepParty: (scene: string) => boolean): T {
  const scenes = rows(map.scenes).map((s) => (Array.isArray(s.tokens) ? { ...s, tokens: portableTokens(s.tokens, kernel, keepParty(String(s._id))) } : s))
  const positions = rows(map.positions).map((p) => (Array.isArray(p.folded) ? { ...p, folded: portableTokens(p.folded, kernel, keepParty(String(p.scene))) } : p))
  return { ...map, ...(map.scenes ? { scenes } : {}), ...(map.positions ? { positions } : {}) }
}

/** 覆盖导入：新图的棋子之外，原来图上的队员棋子留在原位；那一层没了就落到第一层。 */
export function keepPartyTokens(old: Row, fresh: Row, party: ReadonlySet<string>): Row {
  const staying = rows(old.tokens).filter((t) => party.has(tokenFlags(t).personId ?? ''))
  if (!staying.length) return fresh
  const levels = rows(fresh.levels).map((l) => String(l._id)), first = levels[0]
  const taken = new Set(staying.map((t) => tokenFlags(t).personId))
  return {
    ...fresh,
    tokens: [
      ...rows(fresh.tokens).filter((t) => !taken.has(tokenFlags(t).personId ?? '\0')),
      ...staying.map((t) => (typeof t.level === 'string' && first && !levels.includes(t.level) ? { ...t, level: first } : t)),
    ],
  }
}
