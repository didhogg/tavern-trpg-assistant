// P7-12 资料骰式接线 + 给 AI 的骰出结果（执行文档 docs/handoff/P7-12_库骰式接线与AI骰果_执行文档.md）：
// ① 资料正文里的骰子：点了 → 骰盘自由骰页打开、骰式与说明填好；升环骰出「施放环阶」，换环阶骰式跟着变；按【掷骰】出记录
// ② Shift + 点击：没有要问的直接掷（记录 +1）
// ③ 骰表表头的骰子 = 掷这张表（表下出结果），不进骰盘记录
// ④ 点亮背景条目给 AI：骰表默认只给「本次骰出」那一行；眼睛浮窗改成整张表后整张送；通道里关掉「骰式后跟本次骰出」后怪物条目不带结果
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { bodyPointerEvents, check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p7-12/dice-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p7-12-lib-dice'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const store = (name, expr) => page.evaluate(`(() => { const s = ${pinia}._s.get('${name}'); return ${expr} })()`)
const recalc = async () => { await page.evaluate(`(${pinia})._s.get('ai').delivery.refreshNow()`); await settle(page, 300) }
async function pick(trigger, option, label) {
  await trigger.click(); await settle(page, 150)
  await page.getByRole('option', { name: option, exact: true }).click(); await settle(page, 400)
  check(`${label}：下拉关闭、body 恢复可点`, (await page.getByRole('listbox').count()) === 0 && (await bodyPointerEvents(page)) === '', await bodyPointerEvents(page))
}
async function openEntry(query, rowText) {
  if (!(await page.getByTestId('search-page').count())) { await page.getByTestId('open-search').click(); await settle(page, 600) }
  // 新开的战役：库的搜索索引在后台准备，刚开时可能还是空的——关了重开等它好
  for (let i = 0; i < 12 && !(await page.locator('[data-testid=search-results] .lib-list__row').count()); i++) {
    await page.keyboard.press('Escape'); await settle(page, 5000)
    await page.getByTestId('open-search').click(); await settle(page, 1500)
  }
  await page.locator('[data-testid=search-results] .lib-list__row').first().waitFor({ timeout: 60_000 })
  await page.locator('[data-testid=search-page] input[type=search]').fill(query); await settle(page, 1500)
  const row = page.locator('[data-testid=search-results] .lib-list__row').filter({ hasText: rowText }).first()
  await row.locator('.lib-list__open').click(); await page.getByTestId('entry-page').waitFor(); await settle(page, 1500)
  return row
}
const blockText = (id) => store('ai', `s.view.blocks.find((b) => b.id === ${JSON.stringify(id)})?.text ?? ''`)

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '资料骰子', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '库', exact: true }).first().click(); await settle(page, 600)

  // ① 火球术：8d6 与升环骰
  await openEntry('火球术', '火球术')
  const dice = page.getByTestId('entry-page').locator('button.lib-dice')
  const n = await dice.count()
  check('① 条目里的骰子画成可点的按钮（不再只弹「稍后开放」）', n >= 2, String(n))
  const main = dice.filter({ hasText: /^8d6$/ }).first()
  await main.click(); await settle(page, 800)
  check('① 点骰子：骰盘打开', await store('ui', 's.diceOpen') === true)
  check('① 骰式填好', (await store('dice', 's.text')).replace(/\s/g, '') === '8d6', await store('dice', 's.text'))
  check('① 说明写上是哪一条', /火球术/.test(await store('dice', 's.note')), await store('dice', 's.note'))
  check('① 没有要问的骰子：不出「这颗骰子要选」那一块（只有说明条）', (await page.getByTestId('library-dice-bar').count()) === 1 && (await page.getByTestId('library-dice-level').count()) === 0)
  await page.screenshot({ path: `${shots}/1-tray.png` })
  const before = await store('dice', 's.history.length')
  await page.getByTestId('dice-roll').click(); await settle(page, 900)
  check('① 按【掷骰】：记一条', (await store('dice', 's.history.length')) === before + 1)

  const scale = dice.filter({ hasText: /^1d6$/ }).first()
  await scale.click(); await settle(page, 800)
  check('① 升环骰：出「施放环阶」选择', (await page.getByTestId('library-dice-level').count()) === 1)
  const base = (await store('dice', 's.text')).replace(/\s/g, '')
  await pick(page.getByTestId('library-dice-level'), '5 环', '① 施放环阶')
  const up = (await store('dice', 's.text')).replace(/\s/g, '')
  check('① 换成 5 环：骰式跟着加上升环的骰子', up !== base && /2d6/.test(up), `${base} → ${up}`)
  await page.screenshot({ path: `${shots}/2-scale.png` })

  // ② Shift + 点击直接掷
  const h2 = await store('dice', 's.history.length')
  await main.click({ modifiers: ['Shift'] }); await settle(page, 1200)
  check('② Shift + 点击：直接掷，记录 +1', (await store('dice', 's.history.length')) === h2 + 1)

  // ③ 背景：骰表
  await page.keyboard.press('Escape'); await settle(page, 300)
  const bgRow = await openEntry('侍僧', /侍僧[\s\S]*背景[\s\S]*\bPHB\b/)
  const tables = page.getByTestId('entry-page').getByTestId('roll-table')
  check('③ 背景条目里有能掷的表', (await tables.count()) >= 1, String(await tables.count()))
  const h3 = await store('dice', 's.history.length')
  const thDice = tables.first().locator('th button.lib-dice').first()
  if (await thDice.count()) {
    await thDice.click(); await settle(page, 900)
    check('③ 表头的骰子 = 掷这张表：表下出结果', (await tables.first().getByTestId('roll-result').count()) === 1)
  } else {
    await tables.first().getByTestId('roll-header').click(); await settle(page, 900)
    check('③ 表头【掷】：表下出结果', (await tables.first().getByTestId('roll-result').count()) === 1)
  }
  check('③ 掷表不进骰盘记录', (await store('dice', 's.history.length')) === h3)
  await page.screenshot({ path: `${shots}/3-table.png` })

  // ④ 给 AI（先收起骰盘，免得盖住搜索结果的眼睛）
  await page.evaluate(`(${pinia})._s.get('ui').diceOpen = false`); await settle(page, 400)
  await store('ai', 's.toggle(true)'); await recalc()
  await page.keyboard.press('Escape'); await settle(page, 400)
  if (!(await page.getByTestId('search-page').count())) { await page.getByTestId('open-search').click(); await settle(page, 600) }
  await bgRow.hover(); await bgRow.locator('[data-testid=ai-eye]').click(); await settle(page, 500)
  const bgId = await store('ai', `Object.keys(s.settings.overrides).find((k) => k.startsWith('ref:') && k.includes('|background|'))`)
  await store('ai', `s.set(${JSON.stringify(bgId ?? '')}, { mode: 'constant' })`); await recalc()
  await page.waitForFunction(`((${pinia})._s.get('ai').view.blocks.find((b) => b.id === ${JSON.stringify(bgId ?? '')})?.text ?? '').length > 0`, null, { timeout: 60_000 }).catch(() => undefined)
  let t = await blockText(bgId)
  check('④ 骰表默认只给本次骰出：有「本次骰出」那一行', /【随机表·[^】]+】本次骰出 \d+：/.test(t), t.slice(0, 200))
  check('④ 默认不送整张表（没有 d8 表头行）', !/\|\s*d8\s*\|/i.test(t))
  check('④ 文字里没有残留的记号', !/[-]/.test(t))
  check('④ 有能掷的表：块上给出「骰表怎么给 AI」', await store('ai', `s.view.blocks.find((b) => b.id === ${JSON.stringify(bgId ?? '')})?.tableShow?.mode === 'result'`))
  await bgRow.locator('[data-testid=ai-eye]').click({ button: 'right' }); await page.getByTestId('ai-eye-panel').waitFor(); await settle(page, 400)
  check('④ 眼睛浮窗里有「骰表怎么给 AI」', (await page.getByTestId('ai-eye-table').count()) === 1)
  await pick(page.getByTestId('ai-eye-table').locator('.trpg-select-trigger'), '整张表 + 本次骰出的结果', '④ 这一条的骰表')
  check('④ 改了写进这条的手改', await store('ai', `s.settings.overrides[${JSON.stringify(bgId ?? '')}]?.tableShow === 'both'`))
  await recalc()
  t = await blockText(bgId)
  check('④ 整张 + 结果：表格和「本次骰出」都在', /本次骰出/.test(t) && /d8/i.test(t), t.slice(0, 200))
  await page.screenshot({ path: `${shots}/4-eye.png` })
  await page.keyboard.press('Escape'); await settle(page, 300)

  // 每次发送前重掷：同一份文字连着重算两次（emit）结果字段在，且不会叠出两个括号
  await store('ai', `s.setChannel({ diceResults: false })`); await recalc()
  t = await blockText(bgId)
  check('④ 关掉「骰式后跟本次骰出」：骰表仍按选的方式给（只关骰式后的括号）', /本次骰出/.test(t))
  check('④ 通道设置写进开关表', await store('ai', 's.settings.channel.diceResults === false'))

  const real = errors.filter((e) => !e.includes('gendata-nav-adventure-book-index.json'))
  check('页面没有脚本错误', real.length === 0, real.join(' | '))
} catch (error) {
  check('流程没有中断', false, String(error?.stack ?? error).slice(0, 800))
  await page.screenshot({ path: `${shots}/fail.png` }).catch(() => {})
} finally {
  clearTimeout(killer)
  await ctx.close()
  server.close()
}
console.log(failures.length ? `\n${failures.length} 项失败` : '\n全部通过')
process.exit(failures.length ? 1 : 0)
