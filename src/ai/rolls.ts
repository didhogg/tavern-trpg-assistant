import type { AiRollsOut } from '../library/runtime/frame/ai-roll-commands'
import { plainOf, tableName } from '../library/table-roll-text'
import { collectMarks, unb64, type RollResults } from './roll-marks'

/**
 * 发送前按记号掷一轮（P7-12 ④）：同一份数据只掷一次；按记号里记的中 / 英作者小窗各掷各的。
 * 骰子 → 「17」「31，失败」；骰表 → 「【随机表·名】本次骰出 5：结果」（名字生成器每列一段）。掷不了的不放进结果，文字原样留着。
 */
export type AiRollFrame = (codeSet: string, diceKeys: string[], tableKeys: string[]) => Promise<AiRollsOut>

export async function rollMarks(texts: Iterable<string>, frame: AiRollFrame): Promise<RollResults> {
  const wants = collectMarks(texts)
  const out: RollResults = { dice: new Map(), tables: new Map() }
  const sets = new Set([...wants.dice.keys(), ...wants.tables.keys()])
  for (const set of sets) {
    const got = await frame(set, wants.dice.get(set) ?? [], wants.tables.get(set) ?? [])
    ;(wants.dice.get(set) ?? []).forEach((k, i) => {
      const r = got.dice[i]
      if (r) out.dice.set(k, [...(out.dice.get(k) ?? []), r.outcome ? `${r.total}，${r.outcome}` : String(r.total)])
    })
    for (const [k, r] of Object.entries(got.tables)) {
      if (r.status !== 'complete') continue
      const table = unb64<Record<string, unknown>>(k)
      // 表名：作者的标题；没有标题的（例：背景的个性特点表）用表头除骰子那一列以外的列名
      const name = tableName(table) || (Array.isArray(table.colLabels) ? plainOf(table.colLabels.slice(1)) : '')
      const cols = r.rolls.map((c) => `${c.label ? `${c.label}：` : ''}${c.rowIndex === null ? '（没有对应的行）' : plainOf(c.cells) || '（空）'}`)
      const head = r.rolls.length === 1 ? `本次骰出 ${r.rolls[0].total}` : '本次骰出'
      const inline = r.inline.map((i) => `${i.text} = ${i.total}`)
      out.tables.set(k, `【随机表${name ? `·${name}` : ''}】${head}：${cols.join('；')}${inline.length ? `（${inline.join('，')}）` : ''}`)
    }
  }
  return out
}
