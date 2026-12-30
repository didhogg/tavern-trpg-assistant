// 自动认字（稿 §5.4.3，开发指令 §1.4、§2.4）：一张「认什么 → 变成什么」的表。打字、粘贴、⋯ 里的「认出正文里的骰式和检定」都调 findPills，不各写一份。
//   通用的（骰式、几率）写在这里；检定、豁免、伤害这些从规则体系的登记里生成，没登记的战役里打出来就是普通的字。
//   变完读起来和打的一样：显示的字写进标签的显示字那一格。只认写全了的（"DC 15 察觉"、"25% 几率"），只写"25%"、单写"察觉"不变。
import type { SystemNotesSpec } from '../../rules/system-modules'

export interface Found { from: number; to: number; raw: string; /** 这条规矩认到的整句从哪到哪（长写法里一句两颗，要变一起变）。 */ span?: { from: number; to: number } }
interface Rule { id: string; find: RegExp; /** m = 整个匹配；at(n) = 第 n 组在原文里的位置。交回这一处变成的一颗或几颗。 */ make: (m: RegExpMatchArray, at: (n: number) => { from: number; to: number }) => Array<Omit<Found, 'span'>> }

const DICE = String.raw`\d{0,3}[dD]\d{1,4}(?:k[hl]?\d{1,2})?(?:\s?[+\-*]\s?(?:\d{1,3}[dD]\d{1,4}|\d{1,4}))*`
/** 前后不能挨着字母数字（abc2d6、2d6x 不算）。 */
const L = String.raw`(?<![A-Za-z0-9.])`, R = String.raw`(?![A-Za-z0-9])`
const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const anyOf = (l: readonly { label: string }[]): string => [...l].sort((a, b) => b.label.length - a.label.length).map((x) => esc(x.label)).join('|')
const whole = (m: RegExpMatchArray, raw: string): Array<Omit<Found, 'span'>> => [{ from: m.index!, to: m.index! + m[0].length, raw }]
/** 显示字和标签自己会显示的一样就不另写。 */
const shown = (tag: string, value: string, text: string): string => `{@${tag} ${value}|${text}}`

const COMMON: readonly Rule[] = [
  { id: 'chance', find: new RegExp(`${L}(\\d{1,3})\\s?[%％]\\s?的?(?:几率|概率|机率)`, 'gd'), make: (m) => (Number(m[1]) <= 100 ? whole(m, shown('chance', m[1]!, m[0])) : []) },
  { id: 'dice', find: new RegExp(`${L}${DICE}${R}`, 'gd'), make: (m) => whole(m, `{@dice ${m[0]}}`) },
]

const cache = new WeakMap<SystemNotesSpec, readonly Rule[]>()
/** 体系登记 → 规矩。先认长的（检定、伤害），再认短的（只有难度、骰式）。 */
function rulesOf(spec: SystemNotesSpec | null): readonly Rule[] {
  if (!spec) return COMMON
  const hit = cache.get(spec)
  if (hit) return hit
  const has = new Set(spec.pills.map((p) => p.id)), out: Rule[] = []
  const skill = new Map(spec.skills.map((s) => [s.label, s])), ability = new Map(spec.abilities.map((a) => [a.label, a])), damage = new Map(spec.damageTypes.map((d) => [d.label, d]))
  const dc = String.raw`${L}(DC\s?(\d{1,2}))`, near = String.raw`\s?`, far = `的?(?:${anyOf(spec.abilities)})?[（(]?`
  /** 紧挨着的并成一颗；书上的长写法中间隔着别的字，数和技能各自一颗，中间的字留着。 */
  const two = (tail: (word: string) => string) => (m: RegExpMatchArray, at: (n: number) => { from: number; to: number }): Array<Omit<Found, 'span'>> => {
    const a = at(1), b = at(4)
    return m[3]!.trim() ? [{ ...a, raw: `{@dc ${m[2]}}` }, { ...b, raw: tail(m[4]!) }] : [{ from: a.from, to: b.to, raw: `{@dc ${m[2]}} ${tail(m[4]!)}` }]
  }
  if (has.has('save')) out.push({ id: 'save', find: new RegExp(`${dc}(${near}的?)((?:${anyOf(spec.abilities)})豁免)`, 'gdi'), make: two((w) => `{@actSave ${ability.get(w.slice(0, -2))!.tag}}`) })
  if (has.has('check')) out.push({ id: 'check', find: new RegExp(`${dc}(${near}${far})(${anyOf(spec.skills)})`, 'gdi'), make: two((w) => `{@skill ${skill.get(w)!.tag}||${w}}`) })
  // 属性检定、工具检定是单独一颗：第二格是显示字（作者读出来是「DC 15 力量检定」），第三格记查的是什么（骰盘要的编号）
  const plain = new Map([...spec.abilities.map((a) => [a.label, `ability:${a.tag}`] as const), ...spec.tools.map((t) => [t.label, `tool:${t.tag}`] as const)])
  if (has.has('check')) out.push({ id: 'plain', find: new RegExp(`${L}DC\\s?((\\d{1,2})\\s?的?(${anyOf([...spec.abilities, ...spec.tools])})检定)`, 'gdi'), make: (m) => whole(m, `{@dc ${m[2]}|${m[1]}|${plain.get(m[3]!)}}`) })
  if (has.has('damage')) out.push({ id: 'damage', find: new RegExp(`${L}(${DICE})\\s?(?:点)?(${anyOf(spec.damageTypes)})?伤害`, 'gd'), make: (m) => whole(m, `${shown('damage', m[1]!, m[0]).slice(0, -1)}${m[2] ? `|${damage.get(m[2])!.tag}` : ''}}`) })
  if (has.has('hit')) out.push({ id: 'hit', find: /命中\s?([+-]\d{1,2})(?!\d)/gd, make: (m) => whole(m, shown('hit', String(Number(m[1])), m[0])) })
  if (has.has('initiative')) out.push({ id: 'initiative', find: /先攻\s?([+-]\d{1,2})(?!\d)/gd, make: (m) => whole(m, shown('initiative', String(Number(m[1])), m[0])) })
  if (has.has('recharge')) out.push({ id: 'recharge', find: /(?:充能\s?(\d)(?:\s?[-–~～]\s?6)?|(?:(\d)\s?[-–~～]\s?6|6)\s?恢复)(?!\d)/gd, make: (m) => { const v = m[1] ?? m[2] ?? '6'; return ((/[-–~～]/.test(m[0]) ? Number(v) < 6 : v === '6') ? whole(m, `{@recharge ${v}}`) : []) } })
  if (has.has('dc')) out.push({ id: 'dc', find: new RegExp(`${dc}(?!\\d)`, 'gdi'), make: (m, at) => [{ ...at(1), raw: `{@dc ${m[2]}}` }] })
  const all = [...out, ...COMMON]
  cache.set(spec, all)
  return all
}

/** 一段字里能变成药丸的几处（按先后，不重叠）。 */
export function findPills(text: string, spec: SystemNotesSpec | null): Found[] {
  const taken: Found[] = []
  for (const r of rulesOf(spec)) {
    for (const m of text.matchAll(r.find)) {
      const from = m.index, to = from + m[0].length
      if (taken.some((t) => from < t.to && to > t.from)) continue
      const spans = (m as RegExpMatchArray & { indices?: Array<[number, number] | undefined> }).indices
      taken.push(...r.make(m, (n) => ({ from: spans![n]![0], to: spans![n]![1] })).map((f) => ({ ...f, span: { from, to } })))
    }
  }
  return taken.sort((a, b) => a.from - b.from)
}
