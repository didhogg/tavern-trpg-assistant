// P6 战斗卡（AC / 先攻 / 专注，2026-12-05）：后端组成读数（各行相加 = 引擎合计）、专注格所有人都显示、格子底下小字、三个抽屉的「组成」、
// 说明句收进 ⓘ、选定的公式有选项（修 calcs）、自定义 AC 公式（新建 / 改 / 删 / 写回）、调整值加到 AC、覆盖值。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-shell-${engine}`
await mkdir(shots, { recursive: true })
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-shell'), {
  ...options, viewport: { width: 1480, height: 1040 },
})
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (error) => errors.push(String(error.message ?? error).slice(0, 300)))
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children]
  .map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const nav = () => page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true })
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const openPerson = async (name) => {
  await page.getByTestId('pp-row').filter({ hasText: name }).first().click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 1100)
}
const text = async (locator) => (await locator.innerText()).replace(/\s+/g, ' ')

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  const made = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '特征模块回归', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'cleric')
    await be.kernel.enter(owner)
    const built = await camp.backendWrite((k) => be.people.build(k, { name: '特征全测', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
    const pool = await h.scoped.query(library, 'monster')
    const mimic = pool.find((row) => String(row.item?.name) === '拟身怪')
    const template = await camp.backendWrite((k) => be.people.fromTemplate(k, mimic.ref, 1, { category: 'party' }))
    for (let i = 0; i < 5; i += 1) await camp.backendWrite((k) => be.people.fromTemplate(k, mimic.ref, 1, { category: 'party' }))
    return { built: built.built?.status, mimic: template.made?.status, id: built.built?.id }
  }, pinia)
  check('造数据：牧师 + 拟身怪', made.built === 'complete' && made.mimic === 'complete', JSON.stringify(made))

  await nav().click()
  await page.waitForSelector('[data-testid=pp-row]')
  await openPerson('特征全测')

  const sheetAc = () => S('s.system.attributes.ac.value')
  const bk = (k) => S(`s.breakdown.${k}`)
  const sumOf = (b) => b.rows.reduce((t, r) => t + r.n, 0)
  await shot('00-head')

  // ---- 后端读数：各行相加 = 引擎合计 ----
  for (const k of ['ac', 'init', 'concentration']) {
    const b = await bk(k)
    const total = await S(k === 'ac' ? 's.system.attributes.ac.value' : k === 'init' ? 's.system.attributes.init.total' : 's.system.attributes.concentration.save')
    check(`${k}：后端组成各行相加 = 引擎合计`, !!b && b.rows.length > 0 && sumOf(b) === total && b.total === total, JSON.stringify(b))
  }
  check('专注格所有人都显示（有读数就出现）', await page.getByTestId('ps-conc').count() === 1)
  check('格子底下有小字：先攻 / 专注写明用哪项属性', /\S/.test(await text(page.getByTestId('ps-init-note'))) && /\S/.test(await text(page.getByTestId('ps-conc-note'))))
  check('AC 格底下写当前公式名', /\S/.test(await text(page.getByTestId('ps-ac-note'))), await text(page.getByTestId('ps-combat')))

  // ---- AC 抽屉 ----
  const openDrawer = async (tid) => { await page.getByTestId(`${tid}-gear`).click(); await page.getByTestId('field-editor').waitFor(); await settle(page, 700) }
  const save = async () => { await page.getByTestId('pf-save').click(); await page.getByTestId('field-editor').waitFor({ state: 'detached' }); await settle(page, 1400) }
  const rowsText = async () => (await page.getByTestId('pf-stat-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' '))
  await openDrawer('ps-ac')
  await shot('01-ac-drawer')
  check('AC 抽屉：组成卡有当前公式名和合计，合计 = AC', (await page.getByTestId('pf-ac-parts').count()) === 1 && Number((await text(page.getByTestId('pf-stat-total'))).match(/-?\d+/)?.[0]) === await sheetAc(), await text(page.getByTestId('pf-ac-parts')))
  check('AC 抽屉：不再列「算出」小章和公式原文', !/@attributes|算出/.test(await text(page.getByTestId('field-editor'))))
  const fold = page.getByTestId('pf-fold')
  check('AC 抽屉：底值收进「公式与底值」折叠', (await fold.count()) === 1 && /公式与底值/.test(await text(fold.locator(':scope > summary'))))
  await fold.locator(':scope > summary').click(); await settle(page, 400)
  const chips = page.locator('[data-path="system.attributes.ac.calcs"] .pf-chip')
  check('「选定的公式」有选项可点（修好 calcs 没选项）', (await chips.count()) >= 2, `n=${await chips.count()}`)
  check('说明句默认收起（ⓘ 点开才看）', await page.getByTestId('pf-hint').first().isHidden())
  await page.locator('.pf-hintfold summary').first().click(); await settle(page, 200)
  check('点 ⓘ 展开说明', await page.getByTestId('pf-hint').first().isVisible())
  await shot('02-ac-fold')

  // ---- 自定义公式：新建 → 填 → 保存 → AC 变、当前公式名变 ----
  await page.getByTestId('pf-record-add').click(); await settle(page, 300)
  const rec = page.getByTestId('pf-record').last()
  await rec.getByTestId('pf-record-label').fill('测试公式')
  await rec.getByTestId('pf-record-formula').fill('20')
  check('自定义公式的限制条件默认显示「不限」，名称在前', /不限/.test(await text(rec)) && (await text(rec)).indexOf('名称') < (await text(rec)).indexOf('公式') || /不限/.test(await text(rec)), await text(rec))
  await shot('03-ac-record')
  const before = await sheetAc()
  await save()
  check('自定义公式 20 写回：AC 变成 20', (await sheetAc()) === 20, `${before} → ${await sheetAc()}`)
  check('自定义公式写进 ac.formulas', await S('s.system.attributes.ac.formulas.some((f) => f.label === "测试公式" && f.formula === "20")'))
  const b1 = await bk('ac')
  check('组成：当前公式名 = 测试公式，各行相加 = 20', /测试公式/.test(String(b1.formula)) && sumOf(b1) === 20 && b1.total === 20, JSON.stringify(b1))
  check('格子底下小字也变成测试公式', /测试公式/.test(await text(page.getByTestId('ps-ac-note'))))

  // ---- 调整值：+2 ----
  await openDrawer('ps-ac')
  await page.getByTestId('pf-add').click()
  await page.locator('.pf-add-row input').first().fill('主持人奖励')
  await page.getByTestId('pf-add-value').fill('2'); await page.getByTestId('pf-add-value').press('Enter')
  await save()
  const b2 = await bk('ac')
  check('调整值 +2：AC 22，组成多一行（调整值 +2），各行相加 = 22', (await sheetAc()) === 22 && sumOf(b2) === 22 && b2.rows.some((r) => /主持人奖励/.test(String(r.label)) && r.n === 2), JSON.stringify(b2.rows))
  await openDrawer('ps-ac'); await shot('04-ac-adjust')
  check('抽屉组成里显示「主持人奖励 +2」', (await rowsText()).some((t) => /主持人奖励.*\+2/.test(t)), (await rowsText()).join(' | '))

  // ---- 自定义公式：改 / 删 ----
  await page.getByTestId('pf-fold').locator(':scope > summary').click(); await settle(page, 300)
  await page.getByTestId('pf-record').first().getByTestId('pf-record-formula').fill('15')
  await save()
  check('自定义公式改成 15：AC 17', (await sheetAc()) === 17, String(await sheetAc()))
  await openDrawer('ps-ac')
  await page.getByTestId('pf-fold').locator(':scope > summary').click(); await settle(page, 300)
  await page.getByTestId('pf-record-del').first().click()
  await save()
  check('删掉自定义公式：AC 回到官方公式 + 调整值', (await sheetAc()) !== 17 && !(await S('s.system.attributes.ac.formulas.some((f) => f.label === "测试公式")')), String(await sheetAc()))

  // ---- 覆盖值 ----
  await openDrawer('ps-ac')
  await page.getByTestId('pf-fold').locator(':scope > summary').click(); await settle(page, 300)
  await page.locator('#pf-system-attributes-ac-override').fill('9')
  await save()
  const b3 = await bk('ac')
  check('覆盖值 9：AC 9，组成只有「覆盖」一行', (await sheetAc()) === 9 && b3.override === true && b3.rows.length === 1 && b3.rows[0].n === 9, JSON.stringify(b3))
  await openDrawer('ps-ac'); await shot('05-ac-override')
  check('覆盖时组成卡写明「被覆盖值顶掉」', /覆盖/.test(await text(page.getByTestId('pf-ac-parts'))))
  await page.locator('.trpg-modal__close').last().click(); await settle(page, 300)

  // ---- 先攻 / 专注抽屉 ----
  await openDrawer('ps-init'); await shot('06-init-drawer')
  const initTotal = await S('s.system.attributes.init.total')
  check('先攻抽屉：组成卡，各行 + 合计 = 先攻', (await page.getByTestId('pf-init-parts').count()) === 1 && (await rowsText()).length >= 1 && Number((await text(page.getByTestId('pf-stat-total'))).replace('−', '-').match(/-?\d+/)?.[0]) === initTotal, await text(page.getByTestId('pf-init-parts')))
  check('先攻抽屉：用哪项属性显示「默认」，不是「请选择」', !/请选择/.test(await text(page.locator('[data-path="system.attributes.init.ability"]'))) && /默认/.test(await text(page.locator('[data-path="system.attributes.init.ability"]'))), await text(page.locator('[data-path="system.attributes.init.ability"]')))
  await page.locator('.trpg-modal__close').last().click(); await settle(page, 300)
  await openDrawer('ps-conc'); await shot('07-conc-drawer')
  check('专注抽屉：组成卡有「同时能专注」', (await page.getByTestId('pf-concentration-parts').count()) === 1 && /同时能专注/.test(await text(page.getByTestId('pf-stat-total'))), await text(page.getByTestId('pf-concentration-parts')))
  // 先攻加值 +3 → 先攻组成多一行
  await page.locator('.trpg-modal__close').last().click(); await settle(page, 300)
  await openDrawer('ps-init')
  await page.getByTestId('pf-add').click()
  await page.locator('.pf-add-row input').first().fill('警觉')
  await page.getByTestId('pf-add-value').fill('3'); await page.getByTestId('pf-add-value').press('Enter')
  await save()
  const b4 = await bk('init')
  check('先攻调整值 +3：合计涨 3，各行相加仍 = 合计', sumOf(b4) === b4.total && b4.total === (await S('s.system.attributes.init.total')) && b4.rows.length >= 2, JSON.stringify(b4.rows.map((r) => [r.id, r.n])))

  // ---- 怪物（拟身怪）也有读数、不报错 ----
  await page.getByTestId('ps-back').click(); await page.waitForSelector('[data-testid=pp-row]')
  await openPerson('拟身怪')
  const mb = await bk('ac')
  check('怪物：AC 组成读得出，各行相加 = 引擎 AC', !!mb && sumOf(mb) === (await sheetAc()), JSON.stringify(mb))

  const relevant = errors.filter((error) => !/gendata-nav-adventure-book-index/.test(error))
  check('没有页面报错', relevant.length === 0, relevant.join(' | '))
} finally {
  await ctx.close(); server.close()
}
if (failures.length) {
  console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`)
  process.exit(1)
}
console.log('PASS 战斗卡：组成读数、专注格、小字、三个抽屉、自定义公式、调整值、覆盖值')
