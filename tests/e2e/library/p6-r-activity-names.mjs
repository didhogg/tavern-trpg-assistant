// P6-R 物品动作名按条目取中文（驾驶员 12-06：译文挂在条目编号上取，不是按英文句子查表）：
//   2024 版物品（魔豆之袋 XDMG、刺客之血 XDMG）的动作名在人物身上是英文（Count Beans、Use Poison），
//   中文数据包的补充文件（foundry-items.json）里同一条物品同一个位置已经写了中文 → 显示出口按条目取（sheet-view.ts markActivity）。
//   对照：2014 版魔豆之袋的动作名本来就是中文；毒药工具的 Use Tools 补充文件里没有 → 仍是英文（交接文档里的剩余清单），这里不断言它。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-actnames-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-activity-names'), { ...options, viewport: { width: 1480, height: 1040 } })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const J = (x) => JSON.stringify(x)
const hasLatin = (s) => /[A-Za-z]{3,}/.test(s)

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '动作名', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill('动作名'); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
  await page.getByTestId('ps-tab-bag').click(); await page.getByTestId('ps-bag').waitFor(); await settle(page, 1200)
  for (const [q, src] of [['魔豆之袋', 'XDMG'], ['刺客之血', 'XDMG'], ['魔豆之袋', 'DMG'], ['镣铐', 'PHB']]) {
    await page.getByTestId('ps-bag-add').click(); await page.getByTestId('item-pick').waitFor()
    await page.getByTestId('ip-search').fill(q); await settle(page, 900)
    await page.getByTestId('ip-row').filter({ hasText: src }).filter({ hasNotText: src === 'DMG' ? 'XDMG' : src === 'PHB' ? 'XPHB' : '' }).first().click(); await settle(page, 1200)
    await page.getByTestId('ip-add').click()
    await page.getByTestId('item-pick').waitFor({ state: 'detached', timeout: 120_000 }); await settle(page, 2000)
  }
  const rows = await page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; const ic = s.view?.base?.itemContext ?? {}; return s.items.map((i) => ({ item: i.name, raw: Object.values(i.system?.activities ?? {}).map((a) => a.name), shown: (ic[i.id]?.activities ?? []).map((a) => a.name) })).filter((x) => x.raw.length) })()`)
  const by = (name, n = 0) => rows.filter((r) => r.item === name)[n]
  const beans24 = rows.find((r) => r.raw.includes('Count Beans'))
  const blood = by("Assassin's Blood")
  check('2024 版魔豆之袋：人物身上存的动作名是英文（Count Beans…），界面显示的是中文', !!beans24 && beans24.shown.join() === '数豆子,豆子倾泻,种植豆子', J(rows))
  const cuffs = rows.find((r) => r.raw.includes('Attempt to Pick'))
  check('镣铐（驾驶员 12-07 批准的动作名译文）：Attempt to Pick / Attempt to Break 显示成中文', !!cuffs && cuffs.shown.includes('尝试撬锁') && cuffs.shown.includes('尝试破坏'), J(cuffs))
  check('刺客之血：Use Poison 显示成中文「使用毒药」', blood?.shown?.[0] === '使用毒药', J(blood))
  const beans14 = rows.find((r) => r.item === 'Bag of Beans' && !r.raw.includes('Count Beans'))
  check('2014 版魔豆之袋：动作名本来就是中文，没被改坏', !!beans14 && beans14.shown.every((n) => !hasLatin(n)), J(beans14))
  // 背包展开里看得到（界面真实文字）
  await page.getByTestId('ps-bag-expand').click(); await settle(page, 1000)
  const acts = await page.getByTestId('ps-bag-table').locator('.dt-activities li b').allInnerTexts()
  check('背包展开里列出的动作名有「使用毒药」「数豆子」', acts.includes('使用毒药') && acts.includes('数豆子'), J(acts))
  await page.screenshot({ path: `${shots}/bag-activities.png` })
  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 动作名按条目取中文')
