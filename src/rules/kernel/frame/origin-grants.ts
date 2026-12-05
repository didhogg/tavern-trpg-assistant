// 种族 / 背景概览。按官方已应用的记录分组，资料正文仍走库资料页。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方人物及物品文档没有类型声明。 */
import type { KernelRefFlags } from '../../../core/saves/split'
import { asData, fromEntry, plugin, type EntryAt, type FrameText } from '../shown'
import { flagsKey, sameGrantTarget, type OffRow } from './off'
import { tableNames } from './registry-keys'
import { sheetLevels, type LevelRow } from './sheet-levels'
import { itemText } from './sheet-texts'
import { keyChain } from './system-text'

export type GrantGroup = 'abilities' | 'proficiencies' | 'equipment' | 'features' | 'spells' | 'other'
export interface OriginGrant {
  id: string
  group: GrantGroup
  type: string
  level: number
  label: FrameText
  title?: FrameText
  summary?: FrameText
  author?: KernelRefFlags
  linkToOrigin?: boolean
  target?: OffRow
  takenDown?: boolean
}
export type OriginGrants = Record<string, OriginGrant[]>

const ITEM_GROUP: Partial<Record<string, GrantGroup>> = {
  weapon: 'equipment', equipment: 'equipment', tool: 'equipment',
  consumable: 'equipment', container: 'equipment', loot: 'equipment',
  feat: 'features', spell: 'spells',
}
const KEY_GROUP: Partial<Record<string, GrantGroup>> = { skills: 'proficiencies', languages: 'proficiencies' }
const GRANT_TYPES = new Set(['ItemGrant', 'ItemChoice'])
const origin = (type: string): boolean => type === 'race' || type === 'background'
const sizeTitle = keyChain(['DND5E.ADVANCEMENT.Size.Title'], '体型')!
const hpTitle = keyChain(['DND5E.HitPoints'], '生命值')!
const creatureTitle = keyChain(['DND5E.CreatureType'], '生物类型')!
const traitFields = [
  { data: 'movement', values: 'speeds', names: 'movementTypes', units: 'movementUnits', title: keyChain(['DND5E.Speed'], '速度')! },
  { data: 'senses', values: 'ranges', names: 'senses', units: 'movementUnits', title: keyChain(['DND5E.Senses'], '感官')! },
] as const

export function groupForItem(item: any): GrantGroup | null {
  const kind = ITEM_GROUP[item.type] ?? 'other'
  // 作者把种族正文各节也建成了人物 feat。计算或行动有实际载体的保留。
  if (kind === 'features' && item.system?.type?.value === 'race' && item.flags?.plutonium?.page === 'raceFeature') {
    const activities = item.system.activities
    if (!(activities?.size ?? Object.keys(activities ?? {}).length) && !item.effects?.size && !Object.keys(item.advancement?.byId ?? {}).length) return null
  }
  return kind
}

function visitBody(node: unknown, at: EntryAt, visit: (text: string, at: EntryAt) => void): void {
  if (typeof node === 'string') visit(node, at)
  else if (Array.isArray(node)) {
    node.forEach((child, i) => visitBody(child, { ...at, path: [...at.path, i] }, visit))
  } else if (node && typeof node === 'object' && 'entries' in node) {
    visitBody(node.entries, { ...at, path: [...at.path, 'entries'] }, visit)
  }
}

const authorGlobals = globalThis as any
function featureSummary(item: any, name: FrameText, entries: unknown[]): FrameText | undefined {
  const html = item.system?.description?.value
  if (typeof html !== 'string' || !html.trim()) return undefined
  const template = document.createElement('template')
  template.innerHTML = html
  const body = template.content
  body.querySelectorAll('script, style, .ve-rd__h').forEach((node) => node.remove())
  const clean = (text: string) => String(authorGlobals.Renderer?.stripTags(text) ?? text).replace(/\s+/g, ' ').trim()
  const rendered = body.querySelectorAll('.ve-rd__b p, .ve-rd__b li')
  const blocks = rendered.length ? [...rendered] : [...body.querySelectorAll('p, li')]
  const paragraphs = blocks.map((p) => clean(p.textContent ?? '')).filter(Boolean)
  // 作者正文可先有一行很短的导语。摘要优先显示后面的实际规则段。
  const details = paragraphs.filter((text) => text.length >= 44)
  const candidates = details.length ? details : paragraphs
  const plain = candidates[0] ?? clean(body.textContent ?? '')
  if (!plain) return undefined

  // 有明确的作者位置才取译文。编辑过的正文以人物文档中的正文为准。
  const flags = item.flags?.plutonium
  const hashOf = authorGlobals.UrlUtil?.URL_TO_HASH_BUILDER?.[flags?.propDroppable]
  const roots = name.$t === 'entry' && name.at
    ? [{ entry: name.at.entry, path: name.at.path.slice(0, -1) }]
    : entries.flatMap((entry: any, i) =>
      hashOf && entry?.name && (!entry.__prop || entry.__prop === flags.propDroppable) && hashOf(entry) === flags.hash ? [{ entry: i, path: [] }] : [])
  const positions = new Map<string, EntryAt[]>(candidates.map((text) => [text, []]))
  for (const root of roots) {
    const node = root.path.reduce<unknown>((v, key) =>
      v && typeof v === 'object' ? (v as Record<string | number, unknown>)[key] : undefined, entries[root.entry])
    visitBody(node, root, (text, at) => { positions.get(clean(text))?.push(at) })
  }
  // 有些段落由作者从数值字段生成，库正文没有对应位置。优先显示正文中能定位的规则段。
  for (const [text, matches] of positions) if (matches.length === 1) return fromEntry(text, asData(text), matches[0])
  return fromEntry(plain, asData(plain))
}

function rowsOf(a: any, levels: LevelRow[], entries: unknown[]): OriginGrants {
  const out: OriginGrants = {}
  const append = (itemId: string, row: OriginGrant): void => {
    const rows = out[itemId] ??= []
    if (rows.some((r) => r.id === row.id)) return
    if (row.group === 'other') row.title ??= plugin('成长项目')
    rows.push(row)
  }
  for (const row of levels) {
    if (!row.gained || !origin(row.itemType)) continue
    const { ref, advancement, level, type, itemId } = row
    const id = `${advancement}:${level}`
    const target = (part?: string): OffRow => ({ ref, advancement, level, ...(part ? { part } : {}) })
    if (GRANT_TYPES.has(type)) {
      for (const { id: grantedId, part } of row.items) {
        const item = a.items.get(grantedId)
        if (!item) continue
        const group = groupForItem(item)
        if (!group) continue
        const named = itemText(item, entries)
        append(itemId, {
          id: `item:${grantedId}`, group, type, level, label: named.name,
          ...(group === 'other' ? { title: row.title ?? plugin('授予条目') } : {}),
          ...(named.author ? { author: named.author } : {}),
          ...(group === 'features' ? { summary: featureSummary(item, named.name, entries) } : {}),
          ...(group === 'features' && !named.author && named.name.$t === 'entry' && named.name.at ? { linkToOrigin: true } : {}),
          ...(part ? { target: target(part) } : {}),
        })
      }
      continue
    }
    for (const key of row.keys) {
      const group = type === 'AbilityScoreImprovement' ? 'abilities'
        : type === 'Trait' ? KEY_GROUP[key.key.split(':', 1)[0]] ?? 'other' : 'other'
      const label = key.label ?? asData(key.key)
      append(itemId, {
        id: `${id}:${key.key}`, group, type, level,
        ...(group === 'other' && row.title ? { title: row.title } : {}),
        label: key.value === undefined ? label : plugin('{0} {1}', label, asData(`${key.value > 0 ? '+' : ''}${key.value}`)),
        ...(key.author ? { author: key.author } : {}), target: target(key.key),
      })
    }
    if (row.hp) append(itemId, { id, group: 'other', type, level, title: row.title ?? hpTitle, label: asData(`${row.hp.value > 0 ? '+' : ''}${row.hp.value}`) })
    else if (row.scale.length) {
      for (const [index, scale] of row.scale.entries()) {
        append(itemId, {
          id: `${id}:${index}`, group: 'other', type, level,
          title: scale.label ?? row.title ?? undefined, label: asData(String(scale.to)),
        })
      }
    } else if (!row.keys.length && row.complete !== 'unconfigured' && row.summary) {
      append(itemId, {
        id, group: 'other', type, level, label: row.summary,
        title: type === 'Size' ? sizeTitle : row.title ?? undefined,
        ...(type === 'Size' ? { target: target() } : {}),
      })
    }
  }
  for (const item of a.items) {
    if (item.type !== 'race') continue
    const ref = flagsKey(item)
    const config = authorGlobals.CONFIG.DND5E
    const creatureType = item.system?.type?.value
    if (creatureType) {
      append(item.id, {
        id: 'creatureType', group: 'other', type: 'CreatureType', level: 0,
        title: creatureTitle,
        label: tableNames('creatureTypes', config.creatureTypes)[creatureType] ?? asData(creatureType),
      })
    }
    for (const field of traitFields) {
      const data = item.system?.[field.data]
      const names = tableNames(field.names, config[field.names])
      const units = data?.units || a.system.attributes?.[field.data]?.units || ''
      const unit = tableNames(field.units, config[field.units])[units] ?? asData(units)
      // 官方的数据模型把速度与感官成员放在 getter 上，键从同一份官方登记表取。
      for (const key of Object.keys(config[field.names])) {
        const value: unknown = data?.[field.values]?.[key]
        // 种族速度也能存为作者的公式字符串（例如 "30"），按记录显示。
        if ((typeof value !== 'number' && typeof value !== 'string') || !String(value).trim() || Number(value) <= 0) continue
        const part = `system.${field.data}.${field.values}.${key}`
        // 登记表把步行默认写成「速度」。概览已有「速度」标题，内容用同语言包的「步行」。
        const name = field.data === 'movement' && key === 'walk' ? keyChain(['DND5E.MOVEMENT.Type.Walk'], '步行')! : names[key] ?? asData(key)
        append(item.id, {
          id: part, group: 'other', type: field.data, level: 0,
          title: field.title,
          label: plugin('{0} {1} {2}', name, asData(String(value)), unit),
          ...(ref && item.system.schema?.getField?.(part.slice(7)) ? { target: { ref, part } } : {}),
        })
      }
    }
  }
  return out
}

/** 只从完整基准补回明确取下的行，其余内容照现行人物。无需猜已取下条目的原分组。 */
export async function originGrants(a: any, levels: LevelRow[], entries: unknown[], off: OffRow[] = [], base?: Record<string, unknown>): Promise<OriginGrants> {
  const out = rowsOf(a, levels, entries)
  const affected = new Set([...a.items].filter((item) => origin(item.type)).map(flagsKey))
  const removed = off.filter((o) => affected.has(o.ref) && (o.advancement || o.part))
  if (base && removed.length) {
    // 仅在内存中读取完整基准，沿用官方文档的成长读取。没有写入或恢复现场人物。
    const original = new a.constructor(structuredClone(base))
    const originalRows = await sheetLevels(original, (row) => origin(row.item.type))
    for (const [itemId, rows] of Object.entries(rowsOf(original, originalRows, entries))) {
      const current = new Map((out[itemId] ?? []).map((row) => [row.id, row]))
      const ordered = rows.flatMap((row) => {
        const live = current.get(row.id)
        current.delete(row.id)
        const target = row.target
        if (target && removed.some((o) => sameGrantTarget(o, target))) return [row]
        return live ? [live] : []
      })
      out[itemId] = [...ordered, ...current.values()]
    }
  }
  for (const rows of Object.values(out)) {
    for (const row of rows) {
      const target = row.target
      if (target && removed.some((o) => sameGrantTarget(o, target))) row.takenDown = true
    }
  }
  return out
}
