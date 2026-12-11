// P11-1 T5 界面外壳（执行文档 §6.1 / §6.5）：空白人物一个，逐项真点并读回 AI 开关表：
// ① 顶栏胶囊：关着是斜杠眼、没有数字；② ⚙ 打开 AI 中心，左栏三项，总开关打开后顶栏出数字；
// ③ 模式卡：自动 → 预设可点、提示条可撤销；回手动先出「保留当前清单」一行；
// ④ 区块树：勾选框写进开关表；送法下拉真点选项、弹层关闭后 body 恢复可点；
// ⑤ 明细：展开队伍、点眼睛 = 不送 / 再点恢复；首次提示关掉后记在本机；
// ⑥ 上下文：刷新 = 预演一次（不发送），有原文、可本轮跳过；⑦ 通道：下拉真点选项、步进、勾选；
// ⑧ Esc 关闭后焦点回到 ⚙；⑨ 中宽、窄屏：窄屏胶囊点开浮卡、AI 中心左栏变顶部横排胶囊。宽 / 中 / 窄截图逐张自看。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { bodyPointerEvents, check, clearToasts, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p11-ai/shots-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p11-ai-center'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const ai = (expr) => page.evaluate(`(() => { const s = ${pinia}._s.get('ai'); return ${expr} })()`)
const pill = () => page.getByTestId('ai-pill')
const center = () => page.getByTestId('ai-center')
/** 等重算完（view.at 变了）。 */
const recalc = async (before) => { await page.waitForFunction(`(${pinia})._s.get('ai').view.at !== ${before ?? 'null'}`, null, { timeout: 60_000 }); await settle(page, 300) }
/** 下拉：打开 → 等 → 点选项 → 等稳定 → 读回，弹层关了 body 恢复。 */
async function pick(trigger, option, label, wait = 150) {
  await trigger.click(); await settle(page, wait)
  await page.getByRole('option', { name: option, exact: true }).click(); await settle(page, 300)
  check(`${label}：下拉关闭、body 恢复可点`, (await page.getByRole('listbox').count()) === 0 && (await bodyPointerEvents(page)) === '', await bodyPointerEvents(page))
}

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'AI 中心', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 1000)
  await page.evaluate(`localStorage.removeItem('trpg-assistant.ai-prefs')`)

  // ① 顶栏胶囊：关着
  await pill().waitFor()
  check('① 顶栏有 AI 胶囊', await pill().isVisible())
  check('① 关着：总开关 aria-checked=false、没有数字', (await page.getByTestId('ai-master').locator('button').getAttribute('aria-checked')) === 'false' && (await page.getByTestId('ai-pill-num').count()) === 0)
  await page.locator('.trpg-head').screenshot({ path: `${shots}/1-pill-off.png` })

  // ② ⚙ 打开 AI 中心
  await page.getByTestId('ai-pill-gear').click(); await center().waitFor(); await settle(page, 400)
  check('② AI 中心打开，只有一个弹窗', (await page.locator('.trpg-modal').count()) === 1)
  const tabs = await center().locator('.ai-center__tab').allInnerTexts()
  check('② 左栏三项：模式与可见性 / 上下文内容 / 通道与偏好', tabs.length === 3 && tabs[0].includes('模式与可见性') && tabs[1].includes('上下文内容') && tabs[2].includes('通道与偏好'), JSON.stringify(tabs))
  check('② 默认在「模式与可见性」', (await page.getByTestId('ai-tab-visibility').getAttribute('aria-current')) === 'page')
  await page.waitForFunction(`(${pinia})._s.get('ai').view.at !== null`, null, { timeout: 60_000 })
  check('② 关着也有区块树（人物）', (await page.getByTestId('ai-rule-people').count()) === 1)
  const at0 = await ai('s.view.at')
  await page.getByTestId('ai-center-master').locator('button').click(); await recalc(at0)
  check('② 打开总开关：开关表 enabled=true', await ai('s.settings.enabled') === true)
  check('② 顶栏圆钮跟着开（aria-checked=true）', (await page.getByTestId('ai-master').locator('button').getAttribute('aria-checked')) === 'true')
  check('② 顶栏出数字', (await page.getByTestId('ai-pill-num').count()) === 1)

  // ③ 模式卡
  await clearToasts(page)
  await page.getByTestId('ai-mode-auto').click(); await recalc(await ai('s.view.at'))
  check('③ 切自动：开关表 mode=auto，有默认预设', await ai('s.settings.mode') === 'auto' && !!(await ai('s.settings.preset')))
  check('③ 切模式弹「撤销」提示条', (await page.locator('.trpg-toast').count()) >= 1)
  await page.getByTestId('ai-preset-lean').click(); await settle(page, 400)
  check('③ 点预设「极致省 Token」：选中且写进开关表', (await page.getByTestId('ai-preset-lean').getAttribute('aria-checked')) === 'true' && await ai('s.settings.preset') === 'lean')
  await page.screenshot({ path: `${shots}/2-center-wide-auto.png` })
  await page.getByTestId('ai-mode-manual').click(); await settle(page, 300)
  check('③ 回手动：先出「保留当前清单」一行，没马上切', (await page.getByTestId('ai-keep').count()) === 1 && await ai('s.settings.mode') === 'auto')
  await page.getByTestId('ai-keep').getByRole('button', { name: '保留当前清单' }).click(); await recalc(await ai('s.view.at'))
  check('③ 保留当前清单：mode=manual，生效的块写成白名单', await ai('s.settings.mode') === 'manual' && await ai("Object.values(s.settings.overrides).some((o) => o.mode && o.mode !== 'off')"))

  // ④ 区块树
  const actor = await ai("s.view.nodes.find((n) => n.kind === 'item' && n.parent === 'people/party')?.id")
  check('④ 树上有这个空白人物', !!actor, String(actor))
  const bio = page.getByTestId('ai-rule-people/party/bio').locator('.trpg-check').first()
  const bioBefore = await ai(`s.view.nodes.find((n) => n.id === 'people/party/bio')?.check`)
  await bio.click(); await settle(page, 400)
  const bioAfter = await ai(`s.view.nodes.find((n) => n.id === 'people/party/bio')?.check`)
  check('④ 点「背景」胶囊的勾选框：勾选状态变了', bioBefore !== bioAfter, `${bioBefore} → ${bioAfter}`)
  for (const wait of [0, 150, 800]) {
    await pick(page.getByTestId('ai-rule-people').locator('.trpg-select-trigger').first(), wait === 150 ? '常驻' : '提到才送', `④ 人物送法（等 ${wait}ms 再点）`, wait)
  }
  check('④ 人物送法选「提到才送」：人物下各块都是提到才送', await ai(`s.view.blocks.filter((b) => b.id.startsWith('actor/')).every((b) => b.mode === 'mention')`))

  // ⑤ 明细
  check('⑤ 首次提示在', (await page.getByTestId('ai-first-tip').count()) === 1)
  await page.getByTestId('ai-first-tip').getByRole('button').click(); await settle(page, 300)
  check('⑤ 关掉首次提示：不再显示、记在本机', (await page.getByTestId('ai-first-tip').count()) === 0 && (await page.evaluate(`JSON.parse(localStorage.getItem('trpg-assistant.ai-prefs') || '{}').tipSeen`)) === true, `${await page.getByTestId('ai-first-tip').count()} ${await page.evaluate(`localStorage.getItem('trpg-assistant.ai-prefs')`)}`)
  await page.getByTestId('ai-group-people/party').locator('.ai-detail__head button').first().click(); await settle(page, 300)
  const row = page.getByTestId(`ai-row-${actor}`)
  check('⑤ 展开队伍：有这个人的一行和一排小眼睛', (await row.count()) === 1 && (await row.locator('.ai-eyechip').count()) > 0)
  const eye = row.locator('.ai-detail__line [data-testid="ai-eye"]')
  await eye.click(); await settle(page, 400)
  check('⑤ 点人的眼睛：整人不送', (await eye.getAttribute('aria-pressed')) === 'false' && await ai(`s.view.blocks.filter((b) => b.parent === '${actor}').every((b) => b.mode === 'off')`))
  await eye.click(); await settle(page, 400)
  check('⑤ 再点：恢复成提到才送', (await eye.getAttribute('aria-pressed')) === 'true' && await ai(`s.settings.overrides['${actor}']?.mode === 'mention'`))
  await page.getByTestId('ai-filter-overridden').click(); await settle(page, 300)
  check('⑤ 筛选「手改」：药丸选中', (await page.getByTestId('ai-filter-overridden').getAttribute('aria-checked')) === 'true')
  await page.getByTestId('ai-filter-all').click(); await settle(page, 200)
  await page.screenshot({ path: `${shots}/3-center-wide-detail.png` })

  // ⑥ 上下文
  await page.getByTestId('ai-tab-context').click(); await page.getByTestId('ai-panel-context').waitFor(); await settle(page, 300)
  await ai(`s.set('people/party/core', { mode: 'constant' })`); await recalc(await ai('s.view.at'))
  await page.getByTestId('ai-refresh').click()
  await page.waitForFunction(`(${pinia})._s.get('ai').view.run?.dryRun === true`, null, { timeout: 60_000 }); await settle(page, 400)
  check('⑥ 刷新 = 预演一次（run.dryRun=true），聊天没多消息', await page.evaluate('window.SillyTavern.getContext().chat.length') === 0)
  const items = page.locator('.ai-ctx__item')
  check('⑥ 有本插件送的块', (await items.count()) > 0)
  const constItem = page.locator('.ai-ctx__item[data-status="constant"]').first()
  if (await constItem.count()) {
    await constItem.locator('.ai-ctx__line button').first().click(); await settle(page, 300)
    check('⑥ 展开常驻块：有原文', ((await constItem.locator('.ai-ctx__text').innerText()) || '').length > 0)
    await constItem.getByTestId('ai-skip').click(); await settle(page, 300)
    check('⑥ 本轮临时跳过：记进跳过表', (await ai('s.view.blocks.filter((b) => b.status === "skipped").length')) >= 1)
  } else check('⑥ 有常驻块（名单）可展开', false, '没有常驻块')
  await page.screenshot({ path: `${shots}/4-center-wide-context.png` })

  // ⑦ 通道
  await page.getByTestId('ai-tab-channel').click(); await page.getByTestId('ai-panel-channel').waitFor(); await settle(page, 300)
  await pick(page.getByTestId('ai-ch-position'), '提示词前', '⑦ 注入位置')
  check('⑦ 注入位置 = 提示词前（position=2）', await ai('s.settings.channel.position') === 2)
  await pick(page.getByTestId('ai-ch-position'), '聊天里（按深度）', '⑦ 注入位置改回')
  await page.getByRole('button', { name: '深度加 1' }).click(); await settle(page, 200)
  check('⑦ 深度 +1', await ai('s.settings.channel.depth') === 2)
  check('⑦ 连锁：没单独设时显示跟模式', (await page.getByTestId('ai-ch-recursion').innerText()).includes('跟模式'))
  await pick(page.getByTestId('ai-ch-recursion'), '只一层：人物能带出身上的东西，资料不再往下带', '⑦ 连锁')
  check('⑦ 连锁 = 只一层', await ai('s.settings.channel.recursion') === 'one')
  await pick(page.getByTestId('ai-ch-compact'), '原样', '⑦ 排版符号')
  check('⑦ 排版符号 = 原样（compact=false）', await ai('s.settings.channel.compact') === false)
  const ban = page.getByTestId('ai-ch-ban-input')
  await ban.fill('贵族、人类'); await ban.press('Enter'); await settle(page, 300)
  check('⑦ 不当触发词：一次加两个', JSON.stringify(await ai('s.settings.bannedKeys')) === '["贵族","人类"]')
  await page.getByTestId('ai-ch-banned').getByRole('button', { name: '从名单拿掉「人类」' }).click(); await settle(page, 300)
  check('⑦ 不当触发词：拿掉一个', JSON.stringify(await ai('s.settings.bannedKeys')) === '["贵族"]')
  await page.screenshot({ path: `${shots}/5-center-wide-channel.png` })

  // ⑧ Esc 关闭，焦点回 ⚙
  await page.keyboard.press('Escape'); await settle(page, 500)
  check('⑧ Esc 关闭 AI 中心', (await center().count()) === 0)
  const focused = await page.evaluate(() => { const a = document.getElementById('trpg-assistant-root').shadowRoot.activeElement; return a ? `${a.tagName}.${a.className}|${a.getAttribute('data-testid') ?? a.getAttribute('aria-label') ?? ''}` : 'none' })
  check('⑧ 焦点回到 ⚙', focused.endsWith('|ai-pill-gear'), focused)

  // ⑨ 中宽 / 窄屏
  await page.setViewportSize({ width: 640, height: 820 }); await settle(page, 600)
  await page.getByTestId('ai-pill-gear').click(); await center().waitFor(); await settle(page, 500)
  await page.screenshot({ path: `${shots}/6-center-mid.png` })
  await page.keyboard.press('Escape'); await settle(page, 400)
  await page.setViewportSize({ width: 390, height: 780 }); await settle(page, 800)
  check('⑨ 窄屏：胶囊收成一颗', (await page.locator('.ai-pill--narrow').count()) === 1)
  await pill().click(); await page.getByTestId('ai-card').waitFor(); await settle(page, 300)
  check('⑨ 窄屏点胶囊：出浮卡（总开关 + 模式 + 两个按钮）', (await page.getByTestId('ai-card-master').count()) === 1 && (await page.getByTestId('ai-card').getByRole('button', { name: '进入 AI 中心' }).count()) === 1)
  await page.screenshot({ path: `${shots}/7-narrow-card.png` })
  await page.getByTestId('ai-card').getByRole('button', { name: '进入 AI 中心' }).click(); await center().waitFor(); await settle(page, 500)
  check('⑨ 浮卡关了、AI 中心开了、body 可点', (await page.getByTestId('ai-card').count()) === 0 && (await bodyPointerEvents(page)) === '')
  const navDir = await center().locator('.ai-center__nav').evaluate((el) => getComputedStyle(el).flexDirection)
  check('⑨ 窄屏 AI 中心：左栏变横排', navDir === 'row', navDir)
  const overflow = await page.evaluate(() => { const w = document.getElementById('trpg-assistant-root').shadowRoot.querySelector('.trpg-modal__card'); return w ? w.scrollWidth - w.clientWidth : -1 })
  check('⑨ 窄屏 AI 中心不横向滚动', overflow <= 1, String(overflow))
  await page.screenshot({ path: `${shots}/8-center-narrow.png` })
  const workOverflow = () => page.evaluate(() => { const w = document.getElementById('trpg-assistant-root').shadowRoot.querySelector('.ai-center__work'); return w ? w.scrollWidth - w.clientWidth : -1 })
  for (const tab of ['visibility', 'context', 'channel']) {
    await page.getByTestId(`ai-tab-${tab}`).click(); await settle(page, 400)
    const wide = await page.evaluate(() => { const w = document.getElementById('trpg-assistant-root').shadowRoot.querySelector('.ai-center__work'); const r = w.getBoundingClientRect().right; return [...w.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > r + 1).slice(0, 4).map((e) => `${e.tagName}.${e.className}`).join(' ; ') })
    check(`⑨ 窄屏「${tab}」面板：工作区不横向溢出`, (await workOverflow()) <= 1, `${await workOverflow()} ${wide}`)
    if (tab === 'context') await page.screenshot({ path: `${shots}/9-center-narrow-context.png` })
  }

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
