// (本场景只取前半：空白人物选德鲁伊 2 级) P6-R 职业流程（驾驶员 11-25 评测：主职业、目标等级、子职业、兼职是同一次人物变更，照作者自己的升级）：
//   空白人物 → 选德鲁伊 → 先选目标等级 2 → 同一流程里只列德鲁伊的子职业，选月亮结社 → 作者问答（不再问等级）→ 一次确认
//   → 德鲁伊 2 级 + 月亮结社紧贴在下；等级下拉升到 3 级（不再问子职业、不问等级）；兼职只列别的职业、从 1 级加、不问等级；
//   再加一个战士 2 级前不到门槛不问子职业。另起一个空白人物：德鲁伊 2 级「稍后再选」→ 职业下面留「选子职业」→ 补选只问作者的题，职业仍 2 级。
// 截图 work/p6-ui/shots-primary-<内核>/。
// 兼职升级不改主职 + 最大生命组成与引擎一致（2026-12-05）：德鲁伊 2 级先加，再兼职魔契师升到 3 级，主职仍是德鲁伊，各职业生命合计加起来 = 最大生命。
import { rm, mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-primary-${engineName}`
await rm(shots, { recursive: true, force: true }); await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-primary'), { ...options, viewport: { width: 1280, height: 860 } })
const page = await ctx.newPage()
page.setDefaultTimeout(90_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 300)}`) })
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const dlg = () => page.getByTestId('origins-dialog')
const openOrigins = async () => { if (!await dlg().isVisible()) { await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400) } }
const classes = () => S(`s.items.filter((i) => i.type === 'class').map((i) => i.system.identifier + ':' + i.system.levels).sort().join(',')`)
const subs = () => S(`s.items.filter((i) => i.type === 'subclass').map((i) => i.system.identifier).join(',')`)
/** 问答里每道题的题目（检查有没有再问等级）。 */
const titles = []
/** 答完、确认后等人物读数换成新的（记下从确认到画面换好的毫秒）。 */
const shown = []
const answer = async (tag, opts = {}) => {
  // opts.onReady：确认前看一眼清单
  const sig = `JSON.stringify(s.items.map((i) => i.id + (i.system?.levels ?? '')))`
  const before = await S(sig)
  const steps = await answerImport(page, { ...opts, onStep: async (n, title) => { titles.push(title); return shot(`${tag}-q${n}`) } })
  const t0 = Date.now()
  await page.waitForFunction(`(() => { const s = ${pinia}._s.get('person').sheet; return ${sig} !== ${JSON.stringify(before)} })()`, null, { timeout: 30000 }).catch(() => {})
  shown.push(`${tag} ${steps.at(-1)?.ms ?? '?'}+${Date.now() - t0}ms`)
  await settle(page, 300)
  return steps
}
const newBlank = async (name) => {
  if (await page.getByTestId('ps-head').isVisible()) { await page.getByTestId('ps-back').click(); await settle(page, 600) }
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill(name); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
}
const pickRow = async (query, row) => {
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill(query); await settle(page, 500)
  await page.getByTestId('ip-row').filter({ hasText: row }).first().click(); await settle(page, 500)
}
/** PHB 职业行：排除同名 XPHB 复刻（两者都含「PHB」字样，不能只按 PHB 搜索）。 */
const pickClassRow = async (query, name) => {
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill(query); await settle(page, 500)
  await page.getByTestId('ip-row').filter({ hasText: name }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
}
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '职业流程', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)

  // ① 空白人物选德鲁伊：先问目标等级，选 2 级 → 同一流程选子职业（只列德鲁伊的）→ 作者问答不再问等级 → 一次确认
  await newBlank('林语')
  await openOrigins(); await dlg().getByTestId('ps-build-add-class').click()
  await pickClassRow('德鲁伊', '德鲁伊')
  await page.getByTestId('ip-add').click()
  await page.getByTestId('class-prep-level').waitFor(); await shot('01-target-level')
  check('① 选了职业先问目标等级（写明几级选子职业）', /2 级会接着选子职业/.test(await page.getByTestId('class-prep-level').innerText()))
  await page.getByTestId('prep-level-2').click(); await page.getByTestId('prep-level-next').click()
  await page.getByTestId('ip-title').waitFor(); await settle(page, 800); await shot('02-pick-circle')
  const circleRows = await page.getByTestId('ip-row').allInnerTexts()
  check('① 到 2 级接着选子职业：只列德鲁伊的子职业', circleRows.length >= 2 && circleRows.every((t) => /结社/.test(t)), circleRows.join(' | ').slice(0, 300))
  check('① 子职业页有「稍后再选」', await page.getByTestId('ip-later').isVisible())
  await pickRow('月', /月/)
  await page.getByTestId('ip-add').click()
  await page.getByTestId('import-ask').waitFor()
  check('① 已答一栏列出目标等级和子职业', /2 级/.test(await page.locator('.ask-done').innerText()) && /月/.test(await page.locator('.ask-done').innerText()))
  titles.length = 0
  let ready1 = ''
  const s1 = await answer('03-druid', { onReady: async () => { ready1 = await page.getByTestId('ask-added').innerText(); await shot('03-druid-ready') } })
  check('① 确认前的清单列出人物本身的变化（生命上限、技能熟练等）和物品', /生命上限/.test(ready1) && /技能/.test(ready1), ready1.replace(/\s+/g, ' ').slice(0, 300))
  check('① 作者问答里不再问等级', !titles.some((t) => /等级/.test(t) && /职业/.test(t)), titles.join(' / '))
  check('① 写进人物：德鲁伊 2 级 + 月亮结社', (await classes()) === 'druid:2' && /moon/.test(await subs()), `${await classes()} ${await subs()} ${JSON.stringify(s1.at(-1))}`)
  await openOrigins(); await shot('04-druid-built')
  check('① 子职业紧贴在德鲁伊下面', (await dlg().locator('[data-testid=ps-build-class] + [data-testid=ps-build-subclass]').count()) === 1)
  check('① 显示人物总等级', /总等级 2/.test(await dlg().getByTestId('ps-build-total').innerText()))
  await dlg().getByTestId('ps-build-subclass').first().click(); await dlg().getByTestId('origins-overview-facts').waitFor(); await settle(page, 400); await shot('04b-subclass-overview')
  const subFacts = await dlg().getByTestId('origins-overview-facts').innerText()
  check('① 子职业概览只显示所属职业 / 所属等级 / 自身施法', /所属职业/.test(subFacts) && /所属等级/.test(subFacts) && !/来源/.test(subFacts) && !/已获得/.test(subFacts) && !/施法/.test(subFacts), subFacts.replace(/\s+/g, ' '))
  check('① 职业详情不再有子职业 tab', (await dlg().getByTestId('origins-tab-subclass').count()) === 0)
  check('① 职业行标出主职 / 兼职', /主职/.test(await dlg().getByTestId('ps-build').innerText()))
  await dlg().getByTestId('ps-build-class').first().click(); await settle(page, 300)
  const moonFeats = await S(`s.items.filter((i) => i.type === 'feat' && /wild shape|combat wild|circle forms|战斗野性|结社形态/i.test(i.name + ' ' + (i.flags?.plutonium?.hash ?? ''))).length`)
  check('① 月亮结社 2 级特性进了人物', moonFeats >= 1, String(moonFeats))


  // ---- 德鲁伊 2 级先加，再兼职魔契师，把魔契师升到 3 级 ----
  const original = () => S('s.system.details.originalClass')
  const druidId = await S(`s.items.find((i) => i.type === 'class' && i.system.identifier === 'druid').id`)
  check('德鲁伊是原始职业（先加的）', (await original()) === druidId)
  await openOrigins(); await dlg().getByTestId('ps-build-multiclass').click()
  await pickClassRow('魔契师', '魔契师')
  await page.getByTestId('ip-add').click(); await settle(page, 900)
  if (await page.getByTestId('ip-later').isVisible()) { await page.getByTestId('ip-add').click(); await settle(page, 900) }
  await page.getByTestId('import-ask').waitFor(); await answer('06-warlock')
  check('兼职魔契师 1 级：主职仍是德鲁伊', (await original()) === druidId && (await classes()) === 'druid:2,warlock:1', `${await classes()}`)
  await openOrigins(); await dlg().getByTestId('ps-build-class').filter({ hasText: '魔契师' }).getByTestId('ps-build-level').click(); await page.getByRole('menuitem', { name: /^3 级/ }).click()
  await page.getByTestId('import-ask').waitFor(); await answer('07-warlock3')
  check('升级兼职（魔契师到 3 级）：主职还是德鲁伊，不会偷偷变成魔契师', (await classes()) === 'druid:2,warlock:3' && (await original()) === druidId, `${await classes()} 主职=${await original()}`)
  await openOrigins()
  const rows = await dlg().getByTestId('ps-build-class').allInnerTexts()
  const rowOf = (name) => rows.find((r) => r.includes(name)) ?? ''
  check('职业行：德鲁伊主职、魔契师兼职（和后端原始职业一致）', /主职/.test(rowOf('德鲁伊')) && /兼职/.test(rowOf('魔契师')), rows.join(' | ').replace(/\s+/g, ' '))
  await page.locator('.trpg-modal__close').last().click(); await settle(page, 400)
  const bk = await S('s.breakdown.hp')
  const max = await S('s.system.attributes.hp.max')
  check('两个职业每一级都记了生命', bk.classes.length === 2 && bk.classes.every((c) => c.recorded === c.levels), JSON.stringify(bk.classes))
  check('各职业生命合计加起来 = 最大生命（引擎的算法）', bk.classes.reduce((n, c) => n + c.adjusted, 0) === max && max === bk.max, `${bk.classes.map((c) => c.adjusted)} / ${max}`)
  await page.getByTestId('ps-hp-edit').click(); await page.getByTestId('field-editor').waitFor(); await settle(page, 900); await shot('08-maxhp')
  const parts = await page.getByTestId('pf-hp-parts').innerText()
  check('最大生命弹窗：每个职业一行，写明记了几级生命', /德鲁伊/.test(parts) && /魔契师/.test(parts) && /2\s*\/\s*2/.test(parts) && /3\s*\/\s*3/.test(parts), parts.replace(/\s+/g, ' '))
  const relevant = errors.filter((e) => !/gendata-nav-adventure-book-index|Failed to load resource/.test(e))
  check('没有页面报错', relevant.length === 0, relevant.join(' | '))
} finally { await ctx.close(); server.close(); clearTimeout(killer) }
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 兼职升级不改主职；最大生命组成与引擎一致')
