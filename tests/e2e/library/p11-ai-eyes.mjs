// P11-1 T6 原位眼睛（执行文档 §6.2–§6.4）：空白人物一个，总开关打开，逐处真点并读回 AI 开关表：
// ① 人物列表：三种视图每行都有眼睛（⋯ 左边）、分组表头一颗；单击 = 点亮（默认提到才送）/ 再点不送；第一次点出提示条且只出一次；
// ② 人物页：整人、页头（核心数值）、当前分页右上角；「属性」页一颗管属性 + 技能 + 特质三块；和整人不同的分页标签上有只读小标记；
// ③ 详细设置：⌘/Ctrl + 点击、右键都打开浮窗；改送法；提到才送时加 / 删触发词；Esc 关、焦点回眼睛；点外面关；同时最多一个浮层；
//    半自动下手改过有「恢复自动」；本机偏好改成「单击直接弹详细设置」后单击就开浮窗；
// ④ 触屏长按 400ms：从底部滑出，松手后不会顺带开关；
// ⑤ 库：搜索结果行尾的眼睛（没设时淡出、悬停出现），点亮后行常亮；条目页的眼睛同一状态；AI 中心「开着的库」里出现这一条。
// 宽 / 窄截图逐张自看。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { bodyPointerEvents, check, clearToasts, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p11-ai/eyes-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p11-ai-eyes'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const ai = (expr) => page.evaluate(`(() => { const s = ${pinia}._s.get('ai'); return ${expr} })()`)
/** 下拉选一项（和 p11-ai-center 同一个写法）：点开、点选项、确认关掉。 */
async function pick(trigger, option, label, wait = 150) {
  await trigger.click(); await settle(page, wait)
  await page.getByRole('option', { name: option, exact: true }).click(); await settle(page, 300)
  check(`${label}：下拉关闭、body 恢复可点`, (await page.getByRole('listbox').count()) === 0 && (await bodyPointerEvents(page)) === '', await bodyPointerEvents(page))
}
const recalc = async () => { await page.evaluate(`(${pinia})._s.get('ai').delivery.refreshNow()`); await settle(page, 300) }
const panel = () => page.getByTestId('ai-eye-panel')
const MOD = process.platform === 'darwin' ? 'Meta' : 'Control'
const focusedTest = () => page.evaluate(() => { const a = document.getElementById('trpg-assistant-root').shadowRoot.activeElement; return a ? `${a.getAttribute('data-testid')}|${a.getAttribute('aria-label') ?? ''}` : 'none' })

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '眼睛', codeSet: 'cn' }))
  }, pinia)
  await page.evaluate(`localStorage.removeItem('trpg-assistant.ai-prefs')`)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 1000)
  const actorId = await page.evaluate(`(${pinia})._s.get('person').id`)
  await page.waitForFunction(`(${pinia})._s.get('ai').view.at !== null`, null, { timeout: 60_000 })
  check('总开关关着：人物页上不显示眼睛（本机偏好默认隐藏）', (await page.getByTestId('ai-eye').count()) === 0)
  await ai('s.toggle(true)'); await recalc()
  const actor = `actor/${actorId}`
  const mode = (id) => ai(`s.settings.overrides['${id}']?.mode ?? null`)

  // ② 人物页
  const barEye = page.getByTestId('ps-bar').getByTestId('ai-eye')
  check('② 人物页：整人一颗（标题栏）', (await barEye.count()) === 1)
  check('② 页头一颗（核心数值）', (await page.getByTestId('ps-head-ai').getByTestId('ai-eye').count()) === 1)
  await page.getByTestId('ps-tab-attr').click(); await settle(page, 600)
  const tabEye = page.getByTestId('ps-tab-ai').getByTestId('ai-eye')
  check('② 当前分页右上角一颗', (await tabEye.count()) === 1)
  await clearToasts(page)
  await tabEye.click(); await settle(page, 500)
  const zones = ['abilities', 'skills', 'traits']
  check('② 「属性」页一颗管三块：点一下三块都点亮成提到才送', JSON.stringify(await Promise.all(zones.map((z) => mode(`${actor}/${z}`)))) === JSON.stringify(['mention', 'mention', 'mention']))
  check('② 只有这三块被改，别的分区没动', (await mode(`${actor}/spells`)) === null)
  check('① 第一次点眼睛：出「⌘+点击…」提示条', (await page.locator('.trpg-toast').filter({ hasText: '详细送法' }).count()) === 1)
  await recalc()
  check('② 和整人不同的「属性」分页标签上有只读小标记', (await page.getByTestId('ps-tab-attr').getByTestId('ai-tabmark').count()) === 1)
  check('② 其它分页标签上没有', (await page.getByTestId('ps-tab-spell').getByTestId('ai-tabmark').count()) === 0)
  await page.screenshot({ path: `${shots}/1-person-wide.png` })

  // ③ 详细设置：⌘/Ctrl + 点击
  const headEye = page.getByTestId('ps-head-ai').getByTestId('ai-eye')
  await headEye.click({ modifiers: [MOD] }); await panel().waitFor(); await settle(page, 300)
  check('③ ⌘/Ctrl + 点击：打开详细设置浮窗', (await panel().count()) === 1)
  check('③ 浮窗打开后开关没被顺带改', (await mode(`${actor}/core`)) === null)
  await panel().getByRole('button', { name: '提到才送', exact: true }).click(); await recalc()
  check('③ 浮窗里点「提到才送」：写进开关表', (await mode(`${actor}/core`)) === 'mention')
  await panel().getByTestId('ai-eye-keys').waitFor({ timeout: 30_000 })
  await panel().getByTestId('ai-eye-key-input').fill('小盖'); await page.keyboard.press('Enter'); await settle(page, 400)
  const keys = await ai(`s.settings.overrides['${actor}/core']?.keys ?? []`)
  check('③ 加触发词「小盖」：写成手改触发词（原来的自动词也保留）', keys.includes('小盖') && keys.length >= 2, JSON.stringify(keys))
  await recalc()
  await panel().getByRole('button', { name: '去掉触发词「小盖」' }).click(); await settle(page, 400)
  check('③ 去掉「小盖」', !(await ai(`s.settings.overrides['${actor}/core']?.keys ?? []`)).includes('小盖'))
  await page.screenshot({ path: `${shots}/2-panel-wide.png` })
  await page.keyboard.press('Escape'); await settle(page, 300)
  check('③ Esc 关浮窗', (await panel().count()) === 0)
  check('③ 焦点回到眼睛', (await focusedTest()).startsWith('ai-eye|'), await focusedTest())
  await headEye.click({ button: 'right' }); await panel().waitFor(); await settle(page, 300)
  check('③ 右键也打开浮窗', (await panel().count()) === 1)
  await tabEye.click({ modifiers: [MOD], force: true }); await settle(page, 300)
  check('③ 同时最多一个浮层（点外面先关掉，不另开第二个）', (await panel().count()) <= 1)
  if (await panel().count()) { await page.mouse.click(10, 10); await settle(page, 300) }
  check('③ 点外面关浮窗、body 可点', (await panel().count()) === 0 && (await bodyPointerEvents(page)) === '')
  // 半自动：手改过的有「恢复自动」
  await ai(`s.setMode('semi')`); await recalc()
  await headEye.click({ modifiers: [MOD] }); await panel().waitFor(); await settle(page, 300)
  check('③ 半自动下手改过：有「恢复自动」', (await panel().getByTestId('ai-eye-reset').count()) === 1)
  await panel().getByTestId('ai-eye-reset').click(); await settle(page, 400)
  check('③ 恢复自动：手改送法清掉', (await mode(`${actor}/core`)) === null)
  await page.keyboard.press('Escape'); await settle(page, 300)
  // 偏好：单击直接弹详细设置（AI 中心 · 通道与偏好）
  const pref = async (label) => {
    await page.getByTestId('ai-pill-gear').click(); await page.getByTestId('ai-center').waitFor(); await settle(page, 300)
    await page.getByTestId('ai-tab-channel').click(); await settle(page, 300)
    await page.getByTestId('ai-panel-channel').getByRole('button', { name: label, exact: true }).click(); await settle(page, 200)
    await page.keyboard.press('Escape'); await settle(page, 400)
  }
  await pref('直接弹详细设置')
  const beforeDetail = await mode(actor)
  await barEye.click(); await settle(page, 400)
  check('③ 偏好改成「直接弹详细设置」：单击就开浮窗、不开关', (await panel().count()) === 1 && (await mode(actor)) === beforeDetail)
  await page.keyboard.press('Escape'); await settle(page, 300)
  await pref('快速开关（推荐）')

  // ④ 触屏长按
  const before = await mode(actor)
  await barEye.evaluate((el) => el.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, isPrimary: true })))
  await settle(page, 600)
  check('④ 长按 400ms：从底部滑出设置', (await panel().getAttribute('data-sheet')) === 'true')
  await barEye.evaluate((el) => { el.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', bubbles: true })); el.click() })
  await settle(page, 300)
  check('④ 松手后不会顺带开关', (await mode(actor)) === before)
  await page.screenshot({ path: `${shots}/3-sheet.png` })
  await page.keyboard.press('Escape'); await settle(page, 300)

  // ① 人物列表
  await page.getByTestId('ps-back').click(); await page.getByTestId('pp-list').waitFor(); await settle(page, 500)
  for (const d of ['compact', 'normal', 'detailed']) {
    await page.getByTestId(`pp-density-${d}`).click(); await settle(page, 300)
    check(`① 人物列表「${d}」：每行一颗眼睛 + 分组一颗`, (await page.locator('.pp-row [data-testid=ai-eye]').count()) === 1 && (await page.locator('.pp-strip [data-testid=ai-eye]').count()) === 1)
  }
  await page.getByTestId('pp-density-normal').click(); await settle(page, 300)
  await clearToasts(page)
  const rowEye = page.locator('.pp-row [data-testid=ai-eye]')
  const was = await rowEye.getAttribute('aria-pressed')
  await rowEye.click(); await settle(page, 500)
  check('① 点行尾眼睛：整人开 / 不送切换', (await rowEye.getAttribute('aria-pressed')) !== was && (await page.getByTestId('person-page').count()) === 0)
  check('① 提示条只出一次', (await page.locator('.trpg-toast').filter({ hasText: '详细送法' }).count()) === 0)
  await page.screenshot({ path: `${shots}/4-list-wide.png` })

  // ⑤ 库
  await page.locator('.trpg-window nav').getByRole('button', { name: '库', exact: true }).first().click(); await settle(page, 600)
  await page.getByTestId('open-search').click()
  await page.locator('[data-testid=search-results] .lib-list__row').first().waitFor({ timeout: 60_000 })
  await page.locator('[data-testid=search-page] input[type=search]').fill('火球术'); await settle(page, 1200)
  const row = page.locator('[data-testid=search-results] .lib-list__row').filter({ hasText: '火球术' }).first()
  const slot = row.locator('.lib-list__ai')
  check('⑤ 搜索结果：没设的行，眼睛先淡出', Number(await slot.evaluate((e) => getComputedStyle(e).opacity)) < 0.5)
  await row.hover(); await settle(page, 300)
  check('⑤ 鼠标停在这行：眼睛出现', Number(await slot.evaluate((e) => getComputedStyle(e).opacity)) > 0.9)
  await slot.getByTestId('ai-eye').click(); await settle(page, 500)
  const lit = await ai(`Object.entries(s.settings.overrides).filter(([k, v]) => k.startsWith('ref:') && v.mode === 'mention').map(([k]) => k)`)
  check('⑤ 点亮：这一条写成手改（提到才送）', lit.length === 1, JSON.stringify(lit))
  await page.mouse.move(5, 5); await settle(page, 300)
  check('⑤ 点亮后行尾眼睛常亮', (await row.getAttribute('data-ai-on')) === 'true')
  check('⑤ 点眼睛没有打开条目', (await page.getByTestId('search-page').count()) === 1)
  await page.screenshot({ path: `${shots}/5-search.png` })
  await row.locator('.lib-list__open').click(); await settle(page, 1200)
  const entryEye = page.locator('.lib-dtools [data-testid=ai-eye]')
  check('⑤ 条目页有眼睛、和搜索结果同一状态（亮）', (await entryEye.count()) === 1 && (await entryEye.getAttribute('aria-pressed')) === 'true')
  await page.screenshot({ path: `${shots}/6-entry.png` })
  await recalc()
  check('⑤ AI 中心「开着的库」那组里有这一条', await ai(`s.view.nodes.some((n) => n.id === '${lit[0]}' && n.parent?.startsWith('entry/library/'))`))

  // ⑥ 资料按作者分块（P11-2 ④）：职业条目点亮后，眼睛浮窗里有「条目里的 N 块」，改一块的送法写进手改
  await page.keyboard.press('Escape'); await settle(page, 400)
  if (!(await page.getByTestId('search-page').count())) { await page.getByTestId('open-search').click(); await settle(page, 600) }
  await page.locator('[data-testid=search-page] input[type=search]').fill('圣武士'); await settle(page, 1500)
  const clsRow = page.locator('[data-testid=search-results] .lib-list__row').filter({ hasText: /圣武士\s*职业\s*XPHB/ }).first()
  await clsRow.hover(); await clsRow.locator('[data-testid=ai-eye]').click(); await settle(page, 500)
  await recalc()
  const clsId = await ai(`Object.keys(s.settings.overrides).find((k) => k.startsWith('ref:') && k.includes('|class|'))`)
  await page.waitForFunction(`(${pinia})._s.get('ai').view.blocks.find((b) => b.id === ${JSON.stringify(clsId ?? '')})?.parts?.length > 0`, null, { timeout: 60_000 }).catch(() => undefined)
  const nParts = await ai(`s.view.blocks.find((b) => b.id === ${JSON.stringify(clsId ?? '')})?.parts?.length ?? 0`)
  check('⑥ 职业条目有按作者分的块（各级特性 + 描述）', nParts > 1, `${clsId} ${nParts}`)
  await clsRow.locator('[data-testid=ai-eye]').click({ button: 'right' }); await panel().waitFor(); await settle(page, 400)
  await panel().getByTestId('ai-parts-toggle').click(); await settle(page, 300)
  check('⑥ 浮窗里展开分块：每块一行', (await panel().locator('.ai-parts__row').count()) === nParts)
  const firstRow = panel().locator('.ai-parts__row').first()
  const key = await firstRow.getAttribute('data-key')
  // 半自动下库里的职业没有持有者：各级特性默认只给名字（P11-2 §0：省 token 的默认只在自动 / 半自动）；改成跟条目
  check('⑥ 半自动：没有持有者的职业，带等级的块默认只给名字', await ai(`s.view.blocks.find((b) => b.id === ${JSON.stringify(clsId ?? '')})?.parts?.[0]?.mode === 'names'`))
  await pick(firstRow.locator('.trpg-select-trigger'), '跟条目', '⑥ 第一块的送法')
  check('⑥ 改一块的送法：写进这条的手改', await ai(`s.settings.overrides[${JSON.stringify(clsId ?? '')}]?.parts?.[${JSON.stringify(key ?? '')}] === 'with'`), String(key))
  await recalc()
  check('⑥ 送出的文字里列出了这一块的名字', await ai(`(s.view.blocks.find((b) => b.id === ${JSON.stringify(clsId ?? '')})?.text ?? '').includes('（另有：')`))
  await page.screenshot({ path: `${shots}/6b-parts.png` })
  await page.keyboard.press('Escape'); await settle(page, 300)

  // 窄屏
  await page.keyboard.press('Escape'); await settle(page, 300); await page.keyboard.press('Escape'); await settle(page, 300)
  await page.setViewportSize({ width: 390, height: 780 }); await settle(page, 800)
  await page.locator('.trpg-tabs').getByRole('button', { name: '人物' }).click(); await settle(page, 600)
  check('窄屏：人物列表行尾也有眼睛', (await page.locator('.pp-row [data-testid=ai-eye]').count()) === 1)
  const ov = await page.evaluate(() => { const w = document.getElementById('trpg-assistant-root').shadowRoot.querySelector('.trpg-content'); return w ? w.scrollWidth - w.clientWidth : -1 })
  check('窄屏：人物列表不横向溢出', ov <= 1, String(ov))
  await page.screenshot({ path: `${shots}/7-list-narrow.png` })
  await page.locator('.pp-row').first().click(); await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.screenshot({ path: `${shots}/8-person-narrow.png` })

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
