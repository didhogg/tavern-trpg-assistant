// P6-R 已学法术等勾选题按战役范围筛（驾驶员 12-07 真机）：战役屏蔽了 2024 版（XPHB）后，职业流程里「任选一件（简易武器）」的候选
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
const shots = `${process.cwd()}/work/p6-ui/shots-spell-scope-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-spell-scope'), { ...options, viewport: { width: 1280, height: 900 } })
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
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill('法术范围'); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
  const dlg = page.getByTestId('origins-dialog')
  await page.getByTestId('ps-origins-edit').click(); await dlg.waitFor(); await settle(page, 400)
  await dlg.getByTestId('ps-build-add-class').click()
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill('魔契师'); await settle(page, 600)
  await page.getByTestId('ip-row').filter({ hasText: '魔契师' }).first().click(); await settle(page, 500)
  await page.getByTestId('ip-add').click()
  await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId('prep-level-1').click(); await page.getByTestId('prep-level-next').click(); await settle(page, 1200)
  // 魔契师 1 级就要选宗主：选「邪魔宗主」（扩展法术表里有 Burning Hands、Command）
  if (await page.getByTestId('class-prep-subclass').count()) {
    await page.getByTestId('ip-search').fill('邪魔'); await settle(page, 600)
    await page.getByTestId('ip-row').filter({ hasText: '邪魔宗主' }).first().click(); await settle(page, 400)
    await page.getByTestId('ip-add').click(); await settle(page, 1200)
  }
  const ask = page.getByTestId('import-ask')
  await ask.waitFor()
  // 每一步把勾选题里「画出来的」和「藏起来的」选项文字都读出来（之后照常答，让流程走完）
  const shown = []; const hidden = []; const titles = []
  const log = await answerImport(page, {
    level: '1',
    onStep: async () => {
      titles.push((await page.getByTestId('ask-title').innerText()).trim())
      const chips = page.locator('.ask-chips .ask-chip')
      for (let i = 0; i < await chips.count(); i++) {
        const text = (await chips.nth(i).innerText()).trim()
        if (await chips.nth(i).isVisible()) shown.push(text); else hidden.push(text)
      }
      if (titles.length === 1 || /已学法术/.test(titles.at(-1))) await page.screenshot({ path: `${shots}/${String(titles.length).padStart(2, '0')}-${titles.at(-1).slice(0, 6)}.png` })
    },
  })
  console.log('题目', JSON.stringify(titles)); console.log('每步耗时(ms)', JSON.stringify(log.map((l) => [String(l.title ?? l.done).slice(0, 8), l.ms])))
  check('读到了勾选题的选项', shown.length > 5, `${shown.length} 个画出来，${hidden.length} 个藏起来`)
  check('魔契师 1 级的问答里有「选择已学法术」', titles.some((t) => /已学法术/.test(t)), JSON.stringify(titles))
  const latin = shown.filter(hasLatin)
  check('画出来的选项全是中文名，没有英文名混进来（2024 版被战役屏蔽）', latin.length === 0, JSON.stringify(latin.slice(0, 12)))
  console.log('藏起来的（被屏蔽的 2024 版）', JSON.stringify(hidden.slice(0, 12)))
  check('藏起来的都是看不见的英文名（说明筛选确实起了作用）', hidden.length === 0 || hidden.every(hasLatin), JSON.stringify(hidden.filter((x) => !hasLatin(x)).slice(0, 8)))
  const dup = shown.filter((x, i, a) => a.indexOf(x) !== i)
  check('同一题里画出来的选项没有重复的同名项', dup.length === 0, JSON.stringify(dup.slice(0, 12)))
  const relevant = errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e))
  check('没有页面报错', relevant.length === 0, relevant.join(' | '))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 勾选题选项按战役范围筛')
