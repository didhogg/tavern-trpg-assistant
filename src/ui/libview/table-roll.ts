// 随机表掷骰的界面这一侧（后端 tableRoll 在作者小窗里掷；这里只管传话）。
import type { Services } from '../../core/services'
import type { InlineRoll, TableRollColumn, TableRollOptions, TableRollResult } from '../../library/runtime/frame/table-roll-commands'

export type { TableRollResult, TableRollOptions, TableRollColumn, InlineRoll }

export { plainOf, tableName } from '../../library/table-roll-text'

/** 交给小窗的对象要能结构化克隆：界面里的响应式代理不行，先转成纯 JSON。 */
const plainJson = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T

export const frameOf = async (s: Services, codeSet: string) => s.backend.library.service.frameOf(codeSet)

/** 这张表能不能掷（作者判定）。 */
export async function isRollable(s: Services, codeSet: string, table: unknown): Promise<boolean> {
  try { return (await (await frameOf(s, codeSet)).call('tableRow', plainJson(table), 1)).rollable } catch (e) { console.error('[trpg-assistant] 判断表能不能掷失败', e); return false }
}

export async function rollTable(s: Services, codeSet: string, table: unknown, opts: TableRollOptions = {}): Promise<TableRollResult> {
  return (await frameOf(s, codeSet)).call('tableRoll', plainJson(table), plainJson(opts))
}
