// 生物类型表（素材分类等「不依赖当前战役」的地方用）：读某套作者资料的种族格式表（和人物特征页同一份，中文名由格式表给）。
//   规则体系只提供「种族类别叫什么」（kernel/card-types.ts 的 addProp），资料集（cn / en）由调用方选；没有种族类别、格式表读不出 = 空表（不编）。
import { choices, firstList, type Choice, type Shape } from '../library/format-choices'
import { addProp } from './kernel/card-types'

export interface FieldsReader { fields: (codeSet: string, prop: string) => Promise<{ fields: Array<{ name: string; shape?: unknown }> } | null> }

export async function creatureTypesOf(reader: FieldsReader, codeSet: string, ruleId: string): Promise<Choice[]> {
  const raceProp = addProp(ruleId, 'races')
  if (!raceProp) return []
  const race = await reader.fields(codeSet, raceProp)
  const shape = race?.fields.find((f) => f.name === 'creatureTypes')?.shape as Shape | undefined
  return choices(firstList(shape))
}
