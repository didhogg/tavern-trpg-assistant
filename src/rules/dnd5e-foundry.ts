// 官方 dnd5e（Foundry 系统）日志里的括号写法 → 作者标签：&Reference[…]、[[/check …]]、[[/save …]]、[[/damage …]]、[[/attack …]]。
//   怎么拆照官方 dnd5e 6.1 的 module/enrichers.mjs（parseConfig：空格隔开，key=value 或者单写一个值）。认不全的（几样一起、要用角色数据算的）交回 null，正文里留它的字。
import type { SystemNotesSpec } from './system-modules'
import { parseFreeFormula } from './dice'
import { writePill, type PillModel } from '../core/map/note-pill-edit'
import { REFERENCES } from './dnd5e-notes.generated'

const slug = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const RULES: ReadonlyMap<string, string> = new Map(REFERENCES.map((r) => [r.tag, r.raw]))
function config(s: string): { values: string[]; of: Record<string, string> } {
  const values: string[] = [], of: Record<string, string> = {}
  for (const part of s.match(/(?:[^\s"]+|"[^"]*")+/g) ?? []) { const [k, v] = part.split('='); if (v === undefined) values.push(k!.replace(/^"|"$/g, '')); else of[k!.toLowerCase()] = v.replace(/^"|"$/g, '') }
  return { values, of }
}
const FULL: Record<string, string> = { strength: 'str', dexterity: 'dex', constitution: 'con', intelligence: 'int', wisdom: 'wis', charisma: 'cha' }

export const foundryCode = (spec: SystemNotesSpec) => (code: string): string | null => {
  const make = (m: PillModel): string | null => { const r = writePill(m, spec, (f) => { const p = parseFreeFormula(f); return p.ok ? null : '认不出' }); return 'raw' in r ? r.raw : null }
  const ref = /^&Reference\[([^\]]+)\]/i.exec(code)
  if (ref) { const c = config(ref[1]!), word = Object.entries(c.of).find(([k]) => k !== 'apply' && k !== 'rules')?.[1] ?? c.values.join(''); return RULES.get(slug(word)) ?? null }
  const cmd = /^\[\[\/([a-z]+)\s*([\s\S]*?)\]\]/i.exec(code)
  if (!cmd) return null
  const type = cmd[1]!.toLowerCase(), c = config(cmd[2]!)
  const ability = (s: string): string | null => { const k = FULL[s.toLowerCase()] ?? s.toLowerCase(); return spec.abilities.some((a) => a.tag === k) ? k : null }
  const skill = (s: string): string | null => spec.skills.find((x) => x.check === s.toLowerCase() || slug(x.tag) === slug(s))?.tag ?? null
  const dcIn = c.of.dc ?? c.values.find((v) => /^\d+$/.test(v)), dc = dcIn && /^\d+$/.test(dcIn) ? Number(dcIn) : null
  if (type === 'check' || type === 'skill' || type === 'tool') {
    const words = [c.of.skill, c.of.tool, ...c.values.filter((v) => !/^\d+$/.test(v))].filter((x): x is string => !!x)
    if (words.some((w) => /[/|]/.test(w))) return null
    for (const w of words) { const k = skill(w); if (k) return make({ kind: 'check', dc, what: `skill:${k}`, label: '' }) }
    for (const w of words) { const k = spec.tools.find((x) => slug(x.tag) === slug(w)); if (k) return make({ kind: 'check', dc, what: `tool:${k.tag}`, label: '' }) }
    const a = [c.of.ability, ...words].map((w) => (w ? ability(w) : null)).find(Boolean)
    return a ? make({ kind: 'check', dc, what: `ability:${a}`, label: '' }) : null
  }
  if (type === 'save' || type === 'concentration') {
    const l = [c.of.ability, ...c.values].map((w) => (w ? ability(w) : null)).filter(Boolean), a = l[0] ?? (type === 'concentration' ? 'con' : null)
    return a && l.length < 2 && !/[/|]/.test(c.of.ability ?? '') ? make({ kind: 'check', dc, what: `save:${a}`, label: '' }) : null
  }
  if (type === 'damage' || type === 'heal' || type === 'healing') {
    if (/&/.test(cmd[2]!)) return null
    const kind = [c.of.type, ...c.values].find((w) => spec.damageTypes.some((d) => d.tag === w?.toLowerCase()))?.toLowerCase(), formula = c.of.formula ?? c.values.filter((v) => /\d/.test(v)).join('')
    return formula ? make({ kind: 'dice', formula, damage: type === 'damage' ? kind ?? '' : null, label: '' }) : null
  }
  if (type === 'attack') { const v = c.of.formula ?? c.values[0] ?? ''; return /^[+-]?\d+$/.test(v) ? make({ kind: 'hit', value: Number(v), label: '' }) : null }
  return null
}
