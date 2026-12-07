// P6-R 起始装备下拉按战役范围筛（驾驶员 12-07 真机）：战役屏蔽了 2024 版（XPHB）后，职业流程里「任选一件（简易武器）」的候选
// 只能有本战役看得见的物品；2024 版同名武器（手斧 / 标枪 / 轻弩 / 轻锤…）不能再以英文名混进来。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { answerImport } from './ask-helper.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-equip-scope-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-equip-scope'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage(); page.setDefaultTimeout(60_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const hasLatin = (s) => /[A-Za-z]{3,}/.test(s)
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  const closed = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '屏蔽2024', codeSet: 'cn' }))
    // 和驾驶员真机一样：本战役屏蔽 2024 版玩家手册 / 怪物图鉴 / 地城主指南
    const be = ps._s.get('app').svc().backend; const owner = camp.owner.ownerKey
    const lib = await be.kernelSave.libraryOf(owner)
    await be.kernelSave.setLibrary(owner, { ...lib, exclude: [...new Set([...lib.exclude, 'src:xphb', 'src:xmm', 'src:xdmg'])] })
    return (await be.kernelSave.libraryOf(owner)).exclude
  }, pinia)
  check('造数据：本战役屏蔽了 2024 版', closed.includes('src:xphb'), JSON.stringify(closed))
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill('装备范围'); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
  const dlg = page.getByTestId('origins-dialog')
  await page.getByTestId('ps-origins-edit').click(); await dlg.waitFor(); await settle(page, 400)
  await dlg.getByTestId('ps-build-add-class').click()
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill('德鲁伊'); await settle(page, 600)
  await page.getByTestId('ip-row').filter({ hasText: '德鲁伊' }).first().click(); await settle(page, 500)
  await page.getByTestId('ip-add').click()
  await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId('prep-level-1').click(); await page.getByTestId('prep-level-next').click(); await settle(page, 1200)
  const ask = page.getByTestId('import-ask')
  await ask.waitFor()
  // 答到起始装备那一题时，把每个方案里每个「任选一件」下拉的候选都读出来（之后照常答，让流程走完）
  const found = []
  const pages = []
  const log = await answerImport(page, {
    level: '1',
    onStep: async () => {
      pages.push((await page.getByTestId('import-ask').innerText()).replace(/\s+/g, ' '))
      if (!(await page.locator('.ask-equip').count())) return
      const groups = page.locator('.ask-equip .ask-group')
      for (let g = 0; g < await groups.count(); g++) {
        const choices = groups.nth(g).locator('.ask-equip-choice')
        for (let c = 0; c < await choices.count(); c++) {
          const radio = choices.nth(c).locator('input[type=radio]')
          if (await radio.count()) await radio.check()
          await settle(page, 300)
          const combos = choices.nth(c).locator('button[role=combobox]')
          for (let i = 0; i < await combos.count(); i++) {
            const label = (await combos.nth(i).innerText()).trim()
            await combos.nth(i).click(); await settle(page, 300)
            found.push({ label, options: await page.locator('.trpg-select-content [role=option]').allInnerTexts() })
            if (found.length === 1) await page.screenshot({ path: `${shots}/01-下拉.png` })
            await page.keyboard.press('Escape'); await settle(page, 200)
          }
        }
        const first = choices.first().locator('input[type=radio]'); if (await first.count()) await first.check()
      }
    },
  })
  console.log('每步耗时(ms)', JSON.stringify(log.map((l) => [String(l.title ?? l.done).slice(0, 8), l.ms])))
  const options_ = found.flatMap((f) => f.options)
  check('读到了起始装备「任选一件」的候选', found.length > 0 && options_.length > 5, JSON.stringify(found.map((f) => [f.label, f.options.length])))
  const latin = (options_ ?? []).filter(hasLatin)
  check('候选全是中文名，没有英文名混进来（2024 版被战役屏蔽）', latin.length === 0, JSON.stringify(latin.slice(0, 12)))
  const dup = found.flatMap((f) => f.options.filter((x, i, a) => a.indexOf(x) !== i))
  check('同一个下拉里没有重复的同名项', dup.length === 0, JSON.stringify(dup.slice(0, 12)))
  const englishLines = pages.flatMap((p) => p.split(/[：:，,、 ]/).filter((w) => /[A-Za-z]{3,}/.test(w)))
  check('战役屏蔽 2024 版后，德鲁伊 1 级整条问答里没有英文词', englishLines.length === 0, JSON.stringify([...new Set(englishLines)].slice(0, 20)))
  const relevant = errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e))
  check('没有页面报错', relevant.length === 0, relevant.join(' | '))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 起始装备候选按战役范围筛')
