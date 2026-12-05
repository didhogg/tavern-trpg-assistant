// P6 豁免栏目 / 属性窗口（驾驶员 12-06）：属性组 · 检定组 · 豁免组 · 攻击组 分栏（栏间淡色细线）· 「…调整值」改名 + 步进框 ·
// 专注「默认」写明默认属性 · 窗口标题栏右侧 用回自动 / 撤销 / 重做 · 各栏标题旁各自的用回自动；页头属性卡「高级选项」共用同一个窗口。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-abilities-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-abilities'), { ...options, viewport: { width: 1480, height: 1040 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (error) => errors.push(String(error.message ?? error).slice(0, 300)))
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children]
  .map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const text = async (locator) => (await locator.innerText()).replace(/\s+/g, ' ')

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  const made = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '豁免窗口', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'cleric')
    await be.kernel.enter(owner)
    const built = await camp.backendWrite((k) => be.people.build(k, { name: '豁免全测', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
    return { built: built.built?.status }
  }, pinia)
  check('造数据：牧师', made.built === 'complete', JSON.stringify(made))
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.waitForSelector('[data-testid=pp-row]')
  await page.getByTestId('pp-row').first().click(); await page.getByTestId('ps-head').waitFor(); await settle(page, 1200)
  await page.getByTestId('ps-tab-attr').click(); await settle(page, 1200)
  const saves = page.getByTestId('ps-attr-saves')
  const dex = () => S('s.system.abilities.dex')
  const dlg = () => page.getByTestId('field-editor')
  const closeAll = async () => { for (let i = 0; i < 4 && (await page.locator('.trpg-modal').count()); i++) { await page.keyboard.press('Escape'); await settle(page, 400) } }
  const openSave = async () => { await closeAll(); await saves.getByLabel('敏捷设置').click(); await dlg().waitFor(); await settle(page, 1000) }
  // 完整的四组窗口 = 页头属性卡的齿轮 → 高级选项；豁免卡的小齿轮只摆「豁免组」。
  const openDex = async () => { await closeAll(); await page.getByTestId('ps-ability-gear-dex').click(); await page.getByTestId('ability-dialog').waitFor(); await settle(page, 900); await page.getByTestId('ability-advanced').click(); await dlg().waitFor(); await settle(page, 1000) }
  const labelsOf = (i) => dlg().locator(`.pf-sec[data-sec="${i}"] .pf-label`).allInnerTexts().then((a) => a.map((x) => x.trim()))
  const closeDlg = async () => { await page.getByRole('button', { name: '取消' }).last().click(); await settle(page, 500) }

  // ---- 豁免卡小齿轮：只摆「豁免组」，数据和完整窗口是同一批官方字段 ----
  await openSave()
  const st = (await dlg().locator('.pf-sec-title').allInnerTexts()).map((x) => x.trim())
  check('豁免卡小齿轮：只有「豁免组」一栏，没有属性组 / 检定组 / 攻击组', JSON.stringify(st) === JSON.stringify(['豁免组']), JSON.stringify(st))
  check('豁免组里的字段：豁免熟练等级 + 豁免调整值 + 掷骰最小 / 最大 / 优势', JSON.stringify(await labelsOf(0)) === JSON.stringify(['豁免熟练等级', '豁免调整值', '豁免掷骰最小值', '豁免掷骰最大值', '豁免优势模式']), JSON.stringify(await labelsOf(0)))
  const stext = await text(dlg())
  check('窗口里没有检定 / 攻击 / 属性值的字样', !/检定调整值|攻击调整值|最大属性值/.test(stext), stext.slice(0, 200))
  await shot('00-豁免小齿轮')
  const sv = dlg().locator('#pf-system-abilities-dex-save-roll-bonus')
  await sv.locator('xpath=following-sibling::span//button').first().click(); await settle(page, 200)
  await page.getByRole('button', { name: '保存' }).last().click(); await settle(page, 2200)
  check('在小齿轮窗口改「豁免调整值」保存：写进官方数据（与完整窗口同一字段）', (await dex()).save.roll.bonus === '1', JSON.stringify((await dex()).save.roll))
  await openSave()
  check('改过后小齿轮窗口的标题栏出现「用回自动」，点了回到自动', (await page.getByTestId('fields-revert-all').count()) === 1)
  await page.getByTestId('fields-revert-all').click(); await settle(page, 2200)
  check('用回自动：豁免调整值回空', !(await dex()).save.roll.bonus && (await page.getByTestId('fields-revert-all').count()) === 0)
  await closeDlg()

  // ---- 分栏、改名（完整窗口） ----
  await openDex()
  const titles = await dlg().locator('.pf-sec-title').allInnerTexts()
  check('四个组按顺序：属性组 · 检定组 · 豁免组 · 攻击组', JSON.stringify(titles.map((x) => x.trim())) === JSON.stringify(['属性组', '检定组', '豁免组', '攻击组']), JSON.stringify(titles))
  check('属性组：最大属性值（属性值由原始值负责）', JSON.stringify(await labelsOf(0)) === JSON.stringify(['最大属性值']), JSON.stringify(await labelsOf(0)))
  check('检定组：检定调整值 + 掷骰最小 / 最大 / 优势', JSON.stringify(await labelsOf(1)) === JSON.stringify(['检定调整值', '检定掷骰最小值', '检定掷骰最大值', '检定优势模式']), JSON.stringify(await labelsOf(1)))
  check('豁免组：豁免熟练等级 + 豁免调整值 + 掷骰最小 / 最大 / 优势', JSON.stringify(await labelsOf(2)) === JSON.stringify(['豁免熟练等级', '豁免调整值', '豁免掷骰最小值', '豁免掷骰最大值', '豁免优势模式']), JSON.stringify(await labelsOf(2)))
  check('攻击组：攻击调整值 + 掷骰最小 / 最大 / 优势', JSON.stringify(await labelsOf(3)) === JSON.stringify(['攻击调整值', '攻击掷骰最小值', '攻击掷骰最大值', '攻击优势模式']), JSON.stringify(await labelsOf(3)))
  const dtext = await text(dlg().locator('.pf-sections'))
  check('没有旧叫法「…加值」，也没有「底值」大框', !/(检定|豁免|攻击)加值/.test(dtext) && !/底值/.test(dtext), dtext.slice(0, 200))
  const border = await dlg().locator('.pf-sec + .pf-sec').first().evaluate((e) => getComputedStyle(e).borderTopWidth)
  check('组与组之间有淡色细线', parseFloat(border) > 0, border)
  const ph = await dlg().locator('.pf-adjust-in').evaluateAll((els) => els.map((e) => e.placeholder))
  check('三个调整值都是「不填」步进框', ph.length === 3 && ph.every((x) => x === '不填'), JSON.stringify(ph))
  const hdr = page.getByTestId('fields-header')
  check('标题栏右侧有 撤销 / 重做；没改过时没有「用回自动」', (await hdr.getByTestId('fields-undo').count()) === 1 && (await hdr.getByTestId('fields-redo').count()) === 1 && (await hdr.getByTestId('fields-revert-all').count()) === 0)
  check('没改过：各组都没有 ↺', (await dlg().locator('[data-testid^=pf-sec-revert-]').count()) === 0)
  await shot('01-属性窗口')

  // ---- 改三组，保存 ----
  const atk = dlg().locator('#pf-system-abilities-dex-attack-roll-bonus')
  await atk.locator('xpath=following-sibling::span//button').first().click(); await settle(page, 200)
  check('攻击调整值：点上箭头 空 → 1', (await atk.inputValue()) === '1')
  await atk.locator('xpath=following-sibling::span//button').first().click(); await settle(page, 200)
  check('再点 1 → 2', (await atk.inputValue()) === '2')
  await dlg().locator('#pf-system-abilities-dex-check-roll-bonus').fill('1')
  await dlg().locator('.pf-sec[data-sec="2"] [data-path$=".proficient"]').getByRole('button', { name: '熟练', exact: true }).click(); await settle(page, 300)
  await dlg().getByTestId('pf-save').click(); await dlg().waitFor({ state: 'detached' }); await settle(page, 2000)
  const d1 = await dex()
  check('保存：攻击调整值 2、检定调整值 1、豁免熟练 1 写进官方数据', d1.attack.roll.bonus === '2' && d1.check.roll.bonus === '1' && d1.proficient === 1, JSON.stringify({ a: d1.attack.roll.bonus, c: d1.check.roll.bonus, p: d1.proficient }))

  // ---- 各组 ↺ 和标题栏 ↺ ----
  await openDex()
  check('改过之后：标题栏出现「用回自动」，检定 / 豁免 / 攻击三个组各有 ↺，属性组没有', (await hdr.getByTestId('fields-revert-all').count()) === 1 && (await dlg().locator('[data-testid^=pf-sec-revert-]').count()) === 3 && (await dlg().getByTestId('pf-sec-revert-0').count()) === 0)
  await shot('02-改过的属性窗口')
  await dlg().getByTestId('pf-sec-revert-3').click(); await settle(page, 2200)
  const d2 = await dex()
  check('点攻击组的 ↺：只有攻击组回去，检定、豁免还是改过的', !d2.attack.roll.bonus && d2.check.roll.bonus === '1' && d2.proficient === 1)
  check('窗口跟着刷新：攻击调整值框空了，攻击组的 ↺ 没了，另两组还在', (await atk.inputValue()) === '' && (await dlg().locator('[data-testid^=pf-sec-revert-]').count()) === 2)
  await hdr.getByTestId('fields-revert-all').click(); await settle(page, 2200)
  const d3 = await dex()
  check('点标题栏「用回自动」：全部回去（豁免熟练回 0、检定调整值回空）', d3.proficient === 0 && !d3.check.roll.bonus && (await hdr.getByTestId('fields-revert-all').count()) === 0 && (await dlg().locator('[data-testid^=pf-sec-revert-]').count()) === 0, JSON.stringify({ p: d3.proficient, c: d3.check.roll.bonus }))
  await hdr.getByTestId('fields-undo').click(); await settle(page, 2200)
  check('标题栏「撤销」：全部用回自动被撤销，检定组、豁免组又是改过的', (await dex()).proficient === 1 && (await dlg().locator('[data-testid^=pf-sec-revert-]').count()) === 2)
  await hdr.getByTestId('fields-redo').click(); await settle(page, 2200)
  check('标题栏「重做」：又回到自动', (await dex()).proficient === 0 && (await hdr.getByTestId('fields-revert-all').count()) === 0)
  await closeDlg()

  // ---- 页头属性卡的齿轮 → 高级选项：同一个窗口 ----
  await openDex()
  const t2 = (await dlg().locator('.pf-sec-title').allInnerTexts()).map((x) => x.trim())
  check('页头属性卡的「打开官方字段」也是分组窗口（属性值不在这里，由原始值负责）', JSON.stringify(t2) === JSON.stringify(['属性组', '检定组', '豁免组', '攻击组']) && JSON.stringify(await labelsOf(0)) === JSON.stringify(['最大属性值']), JSON.stringify(t2))
  check('同样有标题栏撤销 / 重做', (await page.getByTestId('fields-undo').count()) === 1)
  await closeAll()

  // ---- 专注 ----
  await saves.getByLabel('专注设置').click(); await dlg().waitFor(); await settle(page, 1000)
  const sel = dlg().locator('.pf-row[data-path$=".concentration.ability"] .trpg-select-trigger')
  check('专注：属性选择显示「默认（体质）」', /默认（体质）/.test(await text(sel)), await text(sel))
  check('专注不分组（没有分栏标题）', (await dlg().locator('.pf-sec-title').count()) === 0)
  check('专注窗口标题栏也有 撤销 / 重做，没改过时没有「用回自动」', (await page.getByTestId('fields-undo').count()) === 1 && (await page.getByTestId('fields-revert-all').count()) === 0)
  await sel.click(); await page.getByRole('option', { name: '感知', exact: true }).click(); await settle(page, 300)
  await dlg().getByTestId('pf-save').click(); await dlg().waitFor({ state: 'detached' }); await settle(page, 2000)
  check('保存：专注改用感知', (await S('s.system.attributes.concentration.ability')) === 'wis')
  await saves.getByLabel('专注设置').click(); await dlg().waitFor(); await settle(page, 1000)
  check('改过后标题栏出现「用回自动」；专注里没有各组的 ↺', (await page.getByTestId('fields-revert-all').count()) === 1 && (await dlg().locator('[data-testid^=pf-sec-revert-]').count()) === 0)
  await shot('03-专注窗口')
  await page.getByTestId('fields-revert-all').click(); await settle(page, 2200)
  check('点「用回自动」：专注回到默认', !(await S('s.system.attributes.concentration.ability')) && /默认（体质）/.test(await text(sel)), String(await S('s.system.attributes.concentration.ability')))
  await closeDlg()

  console.log(`errors: ${JSON.stringify(errors)}`)
  check('没有页面报错', errors.filter((e) => !/gendata-nav/.test(e)).length === 0, JSON.stringify(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 属性窗口与豁免栏目')
