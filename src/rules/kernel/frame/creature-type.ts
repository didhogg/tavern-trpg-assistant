// 取回角色种族或模板的原值。旧存档如果没有模板原值记录，就从同编号的作者条目读。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者数据和官方文档对象没有类型声明。 */
import { plutoniumBuild } from './plutonium-build'

const g = globalThis as any
export const CREATURE_TYPE_SOURCE = 'creatureTypeSource'
export interface CreatureTypeValues { value: string; subtype: string; custom: string; swarm?: string }

export function creatureTypeValues(type: any): CreatureTypeValues {
  return {
    value: String(type?.value ?? ''), subtype: String(type?.subtype ?? ''), custom: String(type?.custom ?? ''),
    ...(type && typeof type === 'object' && 'swarm' in type ? { swarm: String(type.swarm ?? '') } : {}),
  }
}

export function originalCreatureType(doc: any, entries: unknown[], race: boolean): CreatureTypeValues | null {
  const saved = doc.flags?.['tavern-trpg']?.[CREATURE_TYPE_SOURCE]
  if (saved && typeof saved.value === 'string') return creatureTypeValues(saved)
  const ref = doc.flags?.plutonium
  if (!ref?.hash || !ref.source) return null
  const page = race ? g.UrlUtil.PG_RACES : g.UrlUtil.PG_BESTIARY
  const hashOf = g.UrlUtil.URL_TO_HASH_BUILDER[page]
  const entry = entries.find((e: any) => e?.name && e.source === ref.source && hashOf?.(e) === ref.hash) as any
  if (!entry) return null
  if (race) {
    const type = plutoniumBuild?.DataConverterRace?._getRaceType(entry, {})
    return type ? creatureTypeValues(type) : null
  }
  if (entry.type == null) return null
  // 用和旧版导入相同的作者解析器读取正常类型、标签、集群体型与自定义文本。
  const parsed = g.Parser.monTypeToFullObj(entry.type)
  const value = parsed.types[0]
  return parsed.types.length === 1 && value in g.CONFIG.DND5E.creatureTypes
    ? creatureTypeValues({ value, subtype: parsed.tags.join(', ').toTitleCase(), swarm: plutoniumBuild?.VET_SIZE_TO_ABV?.[parsed.swarmSize] })
    : creatureTypeValues({ value: '', custom: parsed.asText, swarm: '' })
}
