// npm run gen:dnd5e-notes：从官方 dnd5e 的中英文语言文件和作者（5etools）的名单，生成笔记里用的技能、属性、工具、伤害类型对照（src/rules/dnd5e-notes.generated.ts）。不手抄。
//   技能：作者标签用英文名（Perception），骰盘用三个字母的编号（prc），界面显示官方中文（察觉）。属性、伤害类型只取作者也有的那几种。
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { choose, loadTerms } from './lib/terms.mjs'

const root = fileURLToPath(new URL('../', import.meta.url)), lang = async (f) => JSON.parse(await readFile(`${root}vendor/foundry/systems/dnd5e/lang/${f}.json`, 'utf8'))
const get = (o, path) => o[path] ?? path.split('.').reduce((v, k) => v?.[k], o)
const [en, zh, parser] = [await lang('en'), await lang('zh'), await readFile(`${root}vendor/en/js/parser.js`, 'utf8')]
const list = (name) => JSON.parse(parser.match(new RegExp(`Parser\\.${name} = (\\[[^\\]]*\\])`))[1])
const five = en.DND5E ?? en, names = (prefix) => Object.keys(five).filter((k) => new RegExp(`^${prefix}[A-Z][a-z]{2}$`).test(k.replace(/^DND5E\./, ''))).map((k) => k.replace(/^DND5E\./, ''))
const t = (o, k) => get(o, `DND5E.${k}`)
const skills = names('Skill').map((k) => ({ tag: t(en, k), check: k.slice(5).toLowerCase(), label: t(zh, k) }))
const abilities = list('ABIL_ABVS').map((a) => ({ tag: a, label: t(zh, `Ability${a[0].toUpperCase()}${a.slice(1)}`) }))
const damageTypes = list('DMG_TYPES').map((d) => ({ tag: d, label: t(zh, `DAMAGE.Type.${d[0].toUpperCase()}${d.slice(1)}`) }))
// 工具：骰盘要的编号在官方 dnd5e 的 DND5E.tools 里（每样指着一件官方物品），英文名是那件物品的名字，中文名照作者大译名表（和字段中文名同一处取舍）。
const system = await readFile(`${root}vendor/foundry/systems/dnd5e/dnd5e.js`, 'utf8'), from = system.indexOf('DND5E.tools = {'), body = system.slice(from, system.indexOf('\n  };', from))
const { candidates } = await loadTerms(), packs = new Map()
const nameOf = async (uuid) => { const [, , pack, , id] = uuid.split('.'); if (!packs.has(pack)) packs.set(pack, new Map(JSON.parse(await readFile(`${root}vendor/foundry/packs/dnd5e.${pack}.json`, 'utf8')).map((x) => [x._id, x.name]))); return packs.get(pack).get(id) }
const tools = []
for (const [, tag, id] of body.matchAll(/(\w+): \{\s*ability: "\w+",\s*id: "([^"]+)"/g)) { const name = await nameOf(id); tools.push({ tag, label: name && choose(candidates.get(name.toLowerCase()) ?? [])?.label }) }
if (!tools.length) throw new Error('官方 dnd5e 里没找到工具名单（DND5E.tools）')
for (const [what, l] of Object.entries({ skills, abilities, tools, damageTypes })) for (const x of l) for (const [k, v] of Object.entries(x)) if (typeof v !== 'string' || !v) throw new Error(`${what} 里有一项缺 ${k}：${JSON.stringify(x)}`)
// 规则词条：Foundry 写 &Reference[prone]，作者写 {@condition 倒地}。英文名和中文名都从作者的中文资料里取；同名的 2014 版在前（和正文里直接写 {@condition …} 一样）。
const DATA = process.env.TAVERN_CN_DATA || '/Users/xxx/tavern-trpg-data-next/_upstream/wikiparser/input/5e-cn/data', refs = new Map()
for (const [file, prop, plain] of [['conditionsdiseases', 'condition', 'PHB'], ['conditionsdiseases', 'status', 'PHB'], ['senses', 'sense', 'PHB'], ['skills', 'skill', 'PHB'], ['variantrules', 'variantrule', 'DMG']]) {
  const all = JSON.parse(await readFile(`${DATA}/${file}.json`, 'utf8'))[prop].filter((x) => x.source === 'PHB' || x.source === 'XPHB')
  for (const x of all.sort((a, b) => (a.source === 'PHB' ? 0 : 1) - (b.source === 'PHB' ? 0 : 1))) { const tag = x.ENG_name.toLowerCase().replace(/[^a-z0-9]/g, ''); if (!refs.has(tag)) refs.set(tag, { tag, raw: `{@${prop} ${x.name}${x.source === plain ? '' : `|${x.source}`}}` }) }
}
const row = (x) => `  { ${Object.entries(x).map(([k, v]) => `${k}: '${v.replace(/'/g, "\\'")}'`).join(', ')} },`
const out = `// 自动生成：npm run gen:dnd5e-notes（tools/build-dnd5e-notes.mjs）；不要手改。\n${Object.entries({ SKILLS: skills, ABILITIES: abilities, TOOLS: tools, DAMAGE_TYPES: damageTypes, REFERENCES: [...refs.values()] }).map(([n, l]) => `export const ${n} = [\n${l.map(row).join('\n')}\n] as const`).join('\n')}\n`
await writeFile(`${root}src/rules/dnd5e-notes.generated.ts`, out)
console.log(`技能 ${skills.length}，属性 ${abilities.length}，工具 ${tools.length}，伤害类型 ${damageTypes.length}，规则词条 ${refs.size}`)
