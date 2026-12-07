// P6-R 职业流程：人物已经有子职业（巨灵宗主）时重选第 1 级，额外法术那一题的标题和方案名（Dao / Djinni…）也要是中文（驾驶员 12-07）。
// 原因：显示出口的条目清单要带人物身上已有的职业 / 子职业，否则取不到中文。

import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'
import { check, failures } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-english-scan'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const ask = () => page.getByTestId('import-ask')
const dlg = () => page.getByTestId('origins-dialog')
const englishLines = (text) => text.split('\n').map((l) => l.trim()).filter((l) => /[A-Za-z]{3,}/.test(l))
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '巨灵重选', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill('巨灵测试'); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
  await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400)
  await dlg().getByTestId('ps-build-add-class').click()
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill('魔契师'); await settle(page, 500)
  await page.getByTestId('ip-row').filter({ hasText: '魔契师' }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
  await page.getByTestId('ip-add').click()
  await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId('prep-level-1').click(); await page.getByTestId('prep-level-next').click(); await settle(page, 1200)
  await page.getByTestId('ip-row').filter({ hasText: '巨灵' }).first().click(); await settle(page, 400); await page.getByTestId('ip-add').click(); await settle(page, 900)
  await ask().waitFor()
  const first = []
  await answerImport(page, { onStep: async (n, title) => { first.push([title, await ask().innerText()]) } })
  await settle(page, 1500)
  const firstExtra = first.find(([t]) => /额外法术/.test(t))
  check('新加魔契师（选巨灵宗主）：额外法术题的标题是中文子职业名', !!firstExtra && /巨灵宗主/.test(firstExtra[0]) && !/Genie/.test(firstExtra[0]), JSON.stringify(first.map((x) => x[0])))
  // 人物已经有子职业了：重选第 1 级
  await page.getByTestId('ps-origins-edit').click().catch(() => {}); await dlg().waitFor().catch(() => {}); await settle(page, 600)
  await dlg().getByTestId('origins-tab-growth').click(); await dlg().getByTestId('level-group-1').waitFor()
  await dlg().getByTestId('level-group-1').getByTestId('origins-redo-level').click(); await page.getByTestId('import-ask').waitFor(); await settle(page, 800)
  const again = []
  await answerImport(page, { onStep: async (n, title) => { again.push([title, await ask().innerText()]) } })
  const extra = again.find(([t]) => /额外法术|Additional/.test(t))
  check('重选第 1 级：出了额外法术这一题', !!extra, JSON.stringify(again.map((x) => x[0])))
  check('重选第 1 级：额外法术题的标题是「（巨灵宗主）」，不是（The Genie）', !!extra && /巨灵宗主/.test(extra[0]) && !/Genie/.test(extra[0]), extra?.[0])
  check('重选第 1 级：四个方案名是中文（土巨灵 / 气巨灵 / 火巨灵 / 水巨灵），不是 Dao / Djinni / Efreeti / Marid', !!extra && /土巨灵/.test(extra[1]) && !/Dao|Djinni|Efreeti|Marid/.test(extra[1]), englishLines(extra?.[1] ?? '').join(' | ').slice(0, 200))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 巨灵宗主重选第 1 级')
