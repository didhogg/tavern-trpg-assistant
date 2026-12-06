// P6-R 职业流程里的英文（驾驶员 12-06）：套组里的「特殊」物品（学者套组的小袋沙子、祭司套组的法衣、盗贼套组的细绳……）
//   作者按套组条目里的文字造成杂项物品，库里没有它们自己的条目；显示出口要按套组条目的位置取本战役语言（sidecar.ts packPairsOf）。
//   逐个职业真点：法师（学者套组）、牧师 / 圣武士（祭司套组）、游荡者（盗贼套组）——确认清单与人物背包页都不能再出现英文名。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-packspecial-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-pack-special'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const J = (x) => JSON.stringify(x)
const dlg = () => page.getByTestId('origins-dialog')
const ask = () => page.getByTestId('import-ask')
const latin = (text) => [...new Set((text.match(/[A-Za-z][A-Za-z' -]{2,}/g) ?? []).map((x) => x.trim()).filter((x) => x.length > 3 && !/^(?:[a-z] ?)+$/i.test(x)))]
let readyText = ''

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '套组特殊物品', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)

  // [职业, 该套组里应该出现的中文名（作者中文数据同一位置）]
  const cases = [['法师', ['小袋沙子', '小刀']], ['牧师', ['祭袍', '募捐盒', '香块', '香炉']], ['游荡者', ['细绳']]]
  for (const [cls, expect] of cases) {
    if (await page.getByTestId('ps-head').isVisible()) { await page.locator('.trpg-modal__close').first().click({ timeout: 2000 }).catch(() => {}); await page.getByTestId('ps-back').click(); await settle(page, 600) }
    await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
    await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
    await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
    await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill(`套组${cls}`); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
    await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400)
    await dlg().getByTestId('ps-build-add-class').click()
    await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill(cls); await settle(page, 500)
    await page.getByTestId('ip-row').filter({ hasText: cls }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
    await page.getByTestId('ip-add').click()
    await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId('prep-level-1').click(); await page.getByTestId('prep-level-next').click(); await settle(page, 1200)
    if (await page.getByTestId('ip-title').count()) { await page.getByTestId('ip-row').first().click(); await settle(page, 400); await page.getByTestId('ip-add').click(); await settle(page, 900) }
    await ask().waitFor()
    await answerImport(page, { onReady: async () => { readyText = await ask().innerText() } })
    await settle(page, 1800)
    check(`${cls} 1 级：确认清单里套组的特殊物品是中文（${expect.join('、')}）`, expect.every((n) => readyText.includes(n)), readyText.slice(readyText.indexOf('战利品')))
    const bad = latin(readyText).filter((w) => !/^(Additional Spells|Arcana Domain)$/i.test(w))
    check(`${cls} 1 级：确认清单里没有英文物品名`, bad.length === 0, J(bad))
    // 人物背包页：同一套显示出口（人物身上存的名字是作者造的英文，页面显示按套组位置取中文）
    await page.locator('.trpg-modal__close').first().click({ timeout: 2000 }).catch(() => {}); await settle(page, 400)
    await page.getByTestId('ps-tab-bag').click(); await page.getByTestId('ps-bag').waitFor(); await settle(page, 1800)
    for (let n = 0; n < 10 && await page.locator('.dt-box[aria-expanded=false]').count(); n++) { await page.locator('.dt-box[aria-expanded=false]').first().click({ timeout: 2000 }).catch(() => {}); await settle(page, 200) } // 套组里的东西在背包 / 材料包 / 募捐盒这些容器里（容器里还有容器），一层层展开
    const bag = await page.getByTestId('ps-bag-table').innerText()
    check(`${cls} 1 级：背包页里套组的特殊物品也是中文`, expect.every((n) => bag.includes(n)) && latin(bag).filter((w) => /Sand|Knife|Vestment|Alms|Incense|Censer|String/i.test(w)).length === 0, J({ has: expect.map((n) => bag.includes(n)), latin: latin(bag), text: bag.replace(/\s+/g, ' ').slice(0, 600) }))
    await page.screenshot({ path: `${shots}/${cls}-bag.png` })
  }
  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 套组特殊物品中文')
