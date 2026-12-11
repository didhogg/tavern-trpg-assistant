// 小窗里：给 AI 的文字发送前按记号掷骰（P7-12 ④，src/ai/roll-marks.ts）。骰子走 dice-commands 的 aiDiceRoll，骰表走 tableRoll；
// 都是作者骰子程序，和骰盘 / 资料页掷表同一套。
import { unb64 } from '../../../ai/roll-marks'
import { aiDiceRoll, type AiDiceRoll, type DiceEntry } from './dice-commands'
import { tableRoll, type TableRollResult } from './table-roll-commands'

/** dice 与传进来的骰子一一对应（同一颗出现几次就掷几次）；tables 按记号键。 */
export interface AiRollsOut { dice: AiDiceRoll[]; tables: Record<string, TableRollResult> }

export async function aiRolls(diceKeys: string[], tableKeys: string[]): Promise<AiRollsOut> {
  const out: AiRollsOut = { dice: [], tables: {} }
  for (const k of diceKeys) {
    try { out.dice.push(await aiDiceRoll(unb64<DiceEntry>(k))) } catch (e) { console.warn('[trpg-assistant] 给 AI 的骰子没掷成', e); out.dice.push(null) }
  }
  for (const k of tableKeys) {
    try { out.tables[k] = await tableRoll(unb64(k)) } catch (e) { out.tables[k] = { status: 'error', error: e instanceof Error ? e.message : String(e) } }
  }
  return out
}
