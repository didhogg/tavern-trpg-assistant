// P6 属性值面板：页头齿轮 / 单项弹窗 / 逐值取下恢复 / 撤销重做 / 整体固定列 / 列头全部取下 / 属性生成。
// 真实插件界面 + 真实库 + 真实结算小窗；每步读回人物数据。
import { rm, mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-attributes-${engineName}`
await rm(shots, { recursive: true, force: true }); await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-attributes'), { ...options, viewport: { width: 1440, height: 1000 } })
const page = await ctx.newPage()
page.setDefaultTimeout(90_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 300)}`) })
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const A = (js) => page.evaluate(`(() => { const p = ${pinia}._s.get('person'); return (${js}) })()`)
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '属性面板', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'cleric')
    await be.kernel.enter(owner)
    await camp.backendWrite((k) => be.people.build(k, { name: '属性面板', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.waitForSelector('[data-testid=pp-row]'); await settle(page, 500)
  await page.getByTestId('pp-row').filter({ hasText: '属性面板' }).first().click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 1200)

  // 页头：卡片主体不是按钮、数字不是输入；只有齿轮可点
  check('页头：属性卡里没有输入框', (await page.getByTestId('ps-ability-str').locator('input').count()) === 0)
  check('页头：卡片主体不是按钮（留给骰盘）', (await page.getByTestId('ps-ability-str').locator('.ps-ability-cfg').evaluate((e) => e.tagName)) === 'DIV')
  check('页头：力量齿轮在', await page.getByTestId('ps-ability-gear-str').isVisible())
  await shot('01-head')

  // 单项弹窗：原始 10 + 龙裔 2 = 12
  await page.getByTestId('ps-ability-gear-str').click(); await page.getByTestId('ability-dialog').waitFor(); await settle(page, 700)
  check('单项弹窗：原始值是 10', (await page.getByTestId('ability-original').inputValue()) === '10')
  check('单项弹窗：文案用固有调整', /固有调整/.test(await page.getByTestId('ability-dialog').innerText()) && !/固定进阶|固定加成/.test(await page.getByTestId('ability-dialog').innerText()))
  check('单项弹窗：固有调整有龙裔 +2', /龙裔/.test(await page.getByTestId('ability-fixed-race').innerText()) && /\+2/.test(await page.getByTestId('ability-fixed-race').innerText()))
  await shot('02-dialog')
  await page.getByTestId('ability-advanced').click(); await page.getByTestId('field-editor').waitFor(); await settle(page, 600)
  await shot('02b-advanced')
  const pfSummary = await page.getByTestId('pf-summary').innerText()
  check('高级选项：显示后端调整值 / 豁免 / 熟练', /调整值/.test(pfSummary) && /豁免/.test(pfSummary) && /熟练/.test(pfSummary), pfSummary)
  await page.locator('.trpg-modal__back').click(); await page.getByTestId('ability-dialog').waitFor(); await settle(page, 300)

  // 逐值取下力量（不连带魅力）
  await page.getByTestId('ability-fixed-race').locator('.ad-chip-btn').first().click(); await settle(page, 2600)
  check('取下龙裔力量 +2：力量回 10、魅力仍 11', (await S('s.system.abilities.str.value')) === 10 && (await S('s.system.abilities.cha.value')) === 11)
  check('取下记录只有力量一条', (await S('s.off.length')) === 1 && (await S("s.off[0].part")) === 'str')
  check('取下的 ↺ 有原生提示', (await page.getByTestId('ability-fixed-race').locator('.ad-chip--gone .ad-chip-btn').getAttribute('title')) === '恢复自动数值')
  await shot('03-taken')
  await page.getByTestId('ability-fixed-race').locator('.ad-chip--gone .ad-chip-btn').click(); await settle(page, 2600)
  check('恢复自动：力量回 12、魅力 11', (await S('s.system.abilities.str.value')) === 12 && (await S('s.system.abilities.cha.value')) === 11)

  // 撤销 / 重做（弹窗右上角）
  await page.getByTestId('ability-fixed-race').locator('.ad-chip-btn').first().click(); await settle(page, 2600)
  await page.getByTestId('attribute-undo').click(); await settle(page, 2600)
  check('撤销：力量回 12', (await S('s.system.abilities.str.value')) === 12)
  check('撤销后重做可用', await page.getByTestId('attribute-redo').isEnabled())
  await page.getByTestId('attribute-redo').click(); await settle(page, 2600)
  check('重做：力量回 10', (await S('s.system.abilities.str.value')) === 10)
  await page.getByTestId('ability-fixed-race').locator('.ad-chip--gone .ad-chip-btn').click(); await settle(page, 2600)

  // 多属性效果：只取其中一个 change，另一个属性不受影响（驾驶员 12-04 批准的可选 change）
  await page.evaluate(async (P) => {
    const p = eval(P)._s.get('person'); const raceId = p.sheet.items.find((i) => i.type === 'race').id
    await p.edit('加双属性测试', [{ kind: 'effectCreate', itemId: raceId, data: { name: '双属性测试', system: { changes: [{ key: 'system.abilities.str.value', type: 'add', value: 1 }, { key: 'system.abilities.con.value', type: 'add', value: 1 }] }, flags: { 'tavern-trpg': { manual: false } } } }])
    await p.loadAttributePanel()
  }, pinia); await settle(page, 2200)
  check('多属性效果：力量 13、体质 11', (await S('s.system.abilities.str.value')) === 13 && (await S('s.system.abilities.con.value')) === 11)
  await page.getByTestId('ability-fixed-race').locator('.ad-chip').nth(1).locator('.ad-chip-btn').click(); await settle(page, 2600)
  check('多属性效果只取下力量 change：力量 12、体质仍 11', (await S('s.system.abilities.str.value')) === 12 && (await S('s.system.abilities.con.value')) === 11)
  check('多属性效果取下记录带 change', (await S("s.off[0].change")) === 0 && (await S("s.off[0].part")) === 'str')
  await page.getByTestId('attribute-undo').click(); await settle(page, 2600)
  await page.evaluate(async (P) => {
    const p = eval(P)._s.get('person'); const a = p.attrPanel?.abilities.find((x) => x.key === 'str')?.columns.race.find((x) => x.effectName === '双属性测试')
    if (a?.effectId) await p.edit('删双属性测试', [{ kind: 'effectDelete', effectId: a.effectId, itemId: a.sourceItemId ?? undefined }]);
    await p.loadAttributePanel()
  }, pinia); await settle(page, 2200)
  check('删多属性效果：力量 12、体质 10', (await S('s.system.abilities.str.value')) === 12 && (await S('s.system.abilities.con.value')) === 10)

  // 手动加成 / 覆盖：手动项可编辑、覆盖锁最终值、清除后手动加成恢复
  await page.getByTestId('ability-manual-add').click(); await settle(page, 200)
  const addRow = page.locator('.ad-manual-row').last()
  await addRow.locator('input').nth(0).fill('主持人奖励'); await addRow.locator('input').nth(1).fill('1')
  await addRow.getByRole('button', { name: '加上' }).click(); await settle(page, 2600)
  check('手动加成：最终 13，手动列有 1 条', (await S('s.system.abilities.str.value')) === 13 && (await A("p.attrPanel?.abilities.find((a) => a.key === 'str')?.columns.manual.length")) === 1)
  await page.getByTestId('ability-manual-manage').click(); await page.getByTestId('manual-adjust-dialog').waitFor(); await settle(page, 400)
  check('手动调整项目：看到 1 条手动加成', (await page.getByTestId('manual-adjust-dialog').innerText()).includes('主持人奖励'))
  await shot('06-manual')
  await page.getByRole('button', { name: '全部停用' }).click(); await settle(page, 2600)
  check('手动调整项目：全部停用后最终 12', (await S('s.system.abilities.str.value')) === 12)
  await page.getByRole('button', { name: '全部启用' }).click(); await settle(page, 2600)
  check('手动调整项目：全部启用后最终 13', (await S('s.system.abilities.str.value')) === 13)
  await page.locator('.trpg-modal__back').click(); await page.getByTestId('ability-dialog').waitFor(); await settle(page, 300)
  await page.getByTestId('ability-override').fill('15'); await page.getByRole('button', { name: '设置覆盖' }).click(); await settle(page, 2600)
  check('手动覆盖：最终锁成 15', (await S('s.system.abilities.str.value')) === 15)
  await page.getByRole('button', { name: '清除覆盖' }).click(); await settle(page, 2600)
  check('清除覆盖：手动加成恢复，最终 13', (await S('s.system.abilities.str.value')) === 13)
  await page.locator('.trpg-modal__close').click(); await settle(page, 500)

  // 整体面板：固定列全部存在；列头齿轮全部取下 / 恢复自动
  await page.getByTestId('ps-abilities-edit').click(); await page.getByTestId('attributes-panel').waitFor(); await settle(page, 700)
  for (const col of ['race', 'background', 'class', 'growth', 'feat', 'item', 'other', 'manual', 'override']) {
    check(`整体面板：固定列 ${col} 存在`, await page.getByTestId(`attribute-col-${col}`).isVisible())
  }
  check('回到整体面板：手动加成仍是 13', (await S('s.system.abilities.str.value')) === 13)
  await page.getByTestId('attribute-column-manual').click(); await settle(page, 200)
  await page.getByRole('menuitem', { name: '全部停用', exact: true }).click(); await settle(page, 2600)
  check('手动加成列头：全部停用 → 12', (await S('s.system.abilities.str.value')) === 12)
  await page.getByTestId('attribute-column-manual').click(); await settle(page, 200)
  await page.getByRole('menuitem', { name: '全部启用', exact: true }).click(); await settle(page, 2600)
  check('手动加成列头：全部启用 → 13', (await S('s.system.abilities.str.value')) === 13)
  await page.getByTestId('attribute-ledger').getByRole('button', { name: '管理力量的手动加成' }).click(); await page.getByTestId('manual-adjust-dialog').waitFor(); await settle(page, 300)
  await page.getByRole('button', { name: '删手动加成' }).click(); await settle(page, 2600)
  check('行内铅笔进手动调整项目：删掉后 12', (await S('s.system.abilities.str.value')) === 12)
  await page.locator('.trpg-modal__back').click(); await page.getByTestId('attribute-ledger').waitFor(); await settle(page, 300)
  const inlineOverride = page.getByTestId('override-str')
  await inlineOverride.fill('15'); await inlineOverride.press('Enter'); await settle(page, 2600)
  check('整体面板：手动覆盖原地填写 → 最终 15', (await S('s.system.abilities.str.value')) === 15)
  await inlineOverride.fill(''); await inlineOverride.press('Enter'); await settle(page, 2600)
  check('整体面板：清空覆盖 → 最终回 12', (await S('s.system.abilities.str.value')) === 12)
  await page.getByTestId('attribute-column-race').click(); await settle(page, 200)
  await page.getByRole('menuitem', { name: '全部取下', exact: true }).click(); await settle(page, 3200)
  check('列头全部取下：力量 10、魅力 10', (await S('s.system.abilities.str.value')) === 10 && (await S('s.system.abilities.cha.value')) === 10)
  check('列头全部取下：两条逐值记录', (await S('s.off.length')) === 2 && (await S("s.off.map((o) => o.part).sort().join(',' )")) === 'cha,str')
  await page.getByTestId('attribute-column-race').click(); await settle(page, 200)
  await page.getByRole('menuitem', { name: '恢复自动', exact: true }).click(); await settle(page, 3200)
  check('列头恢复自动：力量 12、魅力 11', (await S('s.system.abilities.str.value')) === 12 && (await S('s.system.abilities.cha.value')) === 11)
  await shot('04-ledger')

  // 属性生成：标准数组只写原始值，龙裔固有 +2 仍叠加；应用后留在面板
  await page.getByTestId('attributes-tab-gen').click(); await settle(page, 300)
  await page.getByTestId('ability-method-standardArray').click(); await settle(page, 200)
  const arrSels = page.getByTestId('ability-generation').locator('select')
  await arrSels.nth(0).selectOption('15'); await settle(page, 200)
  check('标准数组：已分配的值变灰', (await page.getByTestId('ability-generation').locator('.ag-array-val.ag-used').count()) === 1)
  check('标准数组：其他属性不能再选 15', await arrSels.nth(1).locator('option[value="15"]').isDisabled())
  await arrSels.nth(0).selectOption(''); await settle(page, 200)
  check('标准数组：取下后 15 恢复可选', (await page.getByTestId('ability-generation').locator('.ag-array-val.ag-used').count()) === 0 && !(await arrSels.nth(1).locator('option[value="15"]').isDisabled()))
  await page.getByRole('button', { name: '按顺序填入' }).click(); await settle(page, 200)
  check('标准数组：填入后六个都变灰', (await page.getByTestId('ability-generation').locator('.ag-array-val.ag-used').count()) === 6)
  await shot('05-generation')
  await page.getByTestId('ability-generate-apply').click(); await settle(page, 3200)
  check('属性生成：面板仍打开，页头读到新值', (await page.getByTestId('attributes-panel').count()) === 1 && (await S('s.system.abilities.str.value')) === 17 && (await S('s.system.abilities.cha.value')) === 9)
  check('属性生成：原始值是数组、固有调整仍在', (await A("p.attrPanel?.abilities.find((a) => a.key === 'str')?.original")) === 15 && (await A("p.attrPanel?.abilities.find((a) => a.key === 'str')?.advancementTotal")) === 2)
  await shot('05-after-generate')

  // 4d6：六组 A–F 随机掷出，按组号分配；应用后原始值 = 各组总分，固有调整仍叠加
  await page.getByTestId('ability-method-rolled').click(); await settle(page, 300)
  await page.getByRole('button', { name: '掷 6 组' }).click(); await settle(page, 4000)
  const sels = page.getByTestId('ability-generation').locator('select')
  const totals = []
  for (let i = 0; i < 6; i++) {
    await sels.nth(i).selectOption(String.fromCharCode(65 + i))
    const label = await sels.nth(i).locator('option:checked').innerText()
    totals.push(Number(label.split('·').pop()?.trim()))
  }
  check('4d6：六组都分配了', totals.every((n) => n >= 3 && n <= 18), JSON.stringify(totals))
  await page.getByTestId('ability-generate-apply').click(); await settle(page, 3200)
  const rows = await A("p.attrPanel?.abilities.map((a) => ({ k: a.key, o: a.original, adv: a.advancementTotal, b: a.storedBase }))")
  check('4d6：原始值 = 各组总分、底值 = 原始 + 固有调整', rows?.every((r, i) => r.o === totals[i] && r.b === r.o + r.adv), JSON.stringify({ totals, rows }))
  await page.locator('.trpg-modal__close').click(); await settle(page, 500)

  // 窄屏：打开单项弹窗，控件仍在
  await page.setViewportSize({ width: 390, height: 844 }); await settle(page, 700)
  await shot('07-narrow-head')
  await page.getByTestId('ps-ability-gear-str').click(); await page.getByTestId('ability-dialog').waitFor(); await settle(page, 500)
  check('窄屏：单项弹窗能打开', await page.getByTestId('ability-original').isVisible())
  await shot('06-narrow-dialog')
} finally {
  const known = (e) => e.includes('gendata-nav-adventure-book-index.json') || e.includes('/vendor/foundry/api/plutonium') || e.includes('status of 404') || e.includes('KERNEL_NEEDS_INPUT') || e.includes('requires usable window dimensions')
  const unexplained = errors.filter((e) => !known(e))
  console.log(failures.length ? `FAIL ${failures.length}` : 'ALL PASS')
  if (failures.length) console.log(failures.join('\n'))
  if (unexplained.length) console.log('UNEXPLAINED', JSON.stringify(unexplained, null, 2))
  clearTimeout(killer)
  await ctx.close(); server.close()
}
