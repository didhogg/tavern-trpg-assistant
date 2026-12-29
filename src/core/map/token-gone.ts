// 人物没了，他的棋子变成独立的（P8-6A 返工 §5.1）。纯函数：谁没了、当时什么样由调用方给。
import { mapBlockOf } from './data'
import { applyParty, takeOut } from './party-effective'
import { independent, tokenFlags, type GonePerson, type TokenDoc } from './token-data'
import { gridOf } from './grid'
import { wearLook } from './token-wear'
export { independent, type GonePerson }

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])

/** gone(personId) 交回那个人（没了才交回）。没有要处理的 = changed false，地图原样。 */
export function settleLostPeople(map: Row, gone: (personId: string) => GonePerson | null): { map: Row; changed: boolean } {
  const block = mapBlockOf(map).block as unknown as Row
  const lost = (t: Row): boolean => { const id = tokenFlags(t).personId; return !!id && !!gone(id) }
  // 脱开人物之前先把他身上的样子整份写回棋子
  const free = (t: TokenDoc, scene: Row): TokenDoc => { const person = gone(tokenFlags(t).personId!)!; return independent(person.look ? wearLook(t, person.look, gridOf(scene)) : t, person) }
  const stowed = rows(block.positions).flatMap((p) => rows(p.folded)).filter(lost).map((t) => tokenFlags(t).personId!)
  if (!stowed.length && !rows(block.scenes).some((s) => rows(s.tokens).some(lost))) return { map, changed: false }
  let next: Row = map
  if (stowed.length) {
    // 收着的照原来的做法放到标记旁边
    const out = takeOut(map, stowed)
    next = applyParty(map, out.party)
    next = { ...next, scenes: rows(next.scenes).map((s) => { const put = out.tokens.filter((c) => c.scene === s._id && c.token).map((c) => c.token!); return put.length ? { ...s, tokens: [...rows(s.tokens), ...put] } : s }) }
  }
  return {
    changed: true,
    map: { ...next, scenes: rows(next.scenes).map((s) => (rows(s.tokens).some(lost) ? { ...s, tokens: rows(s.tokens).map((t) => (lost(t) ? free(t as TokenDoc, s) : t)) } : s)) },
  }
}
