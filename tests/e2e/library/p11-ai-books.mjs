// P11-1 T7 书（执行文档 §6.7）+ 完整提示词：真实中文资料《玩家手册》，总开关打开，逐处真点并读回 AI 开关表：
// ① 阅读器：页头整本一颗、正文章标题一颗、每个小节标题一颗；点小节 = 提到才送，左边出森绿色条，页头「AI N 节」；
//    目录每章每节带眼睛，没开的平时看不见（悬停出现），开了的常亮；「只看 AI 已开」只剩开着的；
// ② 整章常驻超阈值：轻确认气泡（改为各小节提到才送 / 整章常驻 / 取消 / Esc）；
// ③ AI 中心：书籍组「按章」进管理器（同一弹窗换页）：已选摘要、点一节看纯文字与 token、勾选框、每章「批」菜单、清空本书可撤销；
//    「选择书籍…」列本战役开着的书，点一本进它的管理器；
// ④ 上下文内容 →「完整提示词」：酒馆拼好的整份消息，含本插件内容的标出来，可只看这些；
// ⑤ 窄屏：管理器分步（先目录、点一节后右栏、「‹ 目录」回去），不横向溢出。宽 / 窄截图逐张自看。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { bodyPointerEvents, check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p11-ai/books-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p11-ai-books'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const ai = (expr) => page.evaluate(`(() => { const s = ${pinia}._s.get('ai'); return ${expr} })()`)
const recalc = async () => { await page.evaluate(`(${pinia})._s.get('ai').delivery.refreshNow()`); await settle(page, 300) }
const mode = (id) => ai(`s.settings.overrides[${JSON.stringify(id)}]?.mode ?? null`)
const MOD = process.platform === 'darwin' ? 'Meta' : 'Control'
const overflow = () => page.evaluate(() => { const r = document.getElementById('trpg-assistant-root').shadowRoot; const els = [...r.querySelectorAll('.trpg-modal__page:not(.is-under), .ai-book__toc, .ai-book__detail')]; return Math.max(0, ...els.map((e) => e.scrollWidth - e.clientWidth)) })

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '书', codeSet: 'cn' }))
  }, pinia)
  await page.evaluate(`localStorage.removeItem('trpg-assistant.ai-prefs')`)
  await page.waitForFunction(`(${pinia})._s.get('ai').view.at !== null`, null, { timeout: 60_000 })
  await ai('s.toggle(true)'); await recalc()

  // ① 阅读器
  await page.getByTestId('nav-library').click(); await settle(page, 800)
  await page.locator('.trpg-shelf__row .lib-name', { hasText: '玩家手册' }).first().click()
  await page.waitForSelector('[data-testid="pack-page"] .lib-pills')
  await page.locator('.lib-pills .trpg-pill', { hasText: /^书/ }).first().click()
  await page.getByTestId('book-row').first().click()
  await page.waitForSelector('[data-testid="reader-body"] .lib-dbody', { timeout: 120_000 }); await settle(page, 1500)
  // 换到一个有小节的章（第 1 章）
  await page.getByRole('button', { name: '下一章' }).click(); await settle(page, 1200)
  check('① 页头有整本的眼睛', (await page.locator('.lib-rbar [data-testid=ai-eye]').count()) === 1)
  check('① 正文章标题有整章的眼睛', (await page.getByTestId('ai-reader-chapter-eye').count()) === 1)
  const secEyes = page.locator('.ai-rlayer [data-testid^="ai-reader-eye-"]')
  const nSec = await secEyes.count()
  check('① 正文每个小节标题都有眼睛（和后端拆出的小节一一对上）', nSec > 1 && nSec === await page.evaluate(`(() => { const r = document.getElementById('trpg-assistant-root').shadowRoot; return r.querySelectorAll('[data-testid=reader-body] [data-reader-heading]').length - 1 })()`), String(nSec))
  const firstSec = secEyes.nth(1)
  const secId = (await firstSec.getAttribute('data-testid')).slice('ai-reader-eye-'.length)
  const chId = secId.replace(/\/[^/]+$/, '')
  const bookId = chId.replace(/\/\d+$/, '')
  // 眼睛与标题同高、在正文右侧
  const geo = await firstSec.evaluate((el) => { const e = el.getBoundingClientRect(); const body = el.closest('.lib-dbody').getBoundingClientRect(); return { right: body.right - e.right } })
  check('① 小节眼睛贴着正文右边', geo.right >= 0 && geo.right < 40, JSON.stringify(geo))
  await firstSec.locator('[data-testid=ai-eye]').click(); await settle(page, 400)
  check('① 点小节眼睛 = 提到才送（默认），只改这一节', (await mode(secId)) === 'mention' && (await mode(chId)) === null)
  await recalc()
  check('① 已开小节左边出森绿色条', (await page.locator('.ai-rbar[data-mode="mention"]').count()) >= 1)
  check('① 页头写「AI 1 节」', (await page.getByTestId('reader-ai-count').innerText()).trim() === 'AI 1 节')
  check('① 重算后这本书进了开关树', await ai(`s.view.nodes.some((n) => n.id === ${JSON.stringify(bookId)})`))
  // ⌘ 点击：详细设置里有触发词（默认 = 小节标题）
  await firstSec.locator('[data-testid=ai-eye]').click({ modifiers: [MOD] }); await page.getByTestId('ai-eye-panel').waitFor(); await settle(page, 300)
  check('① ⌘/Ctrl+点击小节：浮窗里有触发词（默认小节标题）', (await page.getByTestId('ai-eye-panel').getByTestId('ai-eye-keys').count()) === 1)
  await page.keyboard.press('Escape'); await settle(page, 300)
  check('① Esc 关浮窗，阅读器还在', (await page.getByTestId('ai-eye-panel').count()) === 0 && (await page.getByTestId('reader-page').count()) === 1)
  await page.screenshot({ path: `${shots}/1-reader.png` })

  // 目录
  await page.getByTestId('reader-toc').click(); await settle(page, 600)
  const toc = page.getByTestId('reader-toc-list')
  const litRow = toc.locator('.lib-toc__row[data-ai-on="true"]')
  check('① 目录里开了的那节常亮', (await litRow.count()) >= 1)
  const offRow = toc.locator('.lib-toc__sections .lib-toc__row[data-ai-on="false"]').first()
  const opacity = () => offRow.locator('.lib-toc__ai').evaluate((el) => Number(getComputedStyle(el).opacity))
  await page.mouse.move(5, 5); await settle(page, 300)
  check('① 目录里没开的节平时看不见眼睛', (await opacity()) === 0)
  await offRow.hover(); await settle(page, 300)
  check('① 悬停那一行眼睛出现', (await opacity()) === 1)
  await page.screenshot({ path: `${shots}/2-reader-toc.png` })
  await page.getByTestId('reader-ai-only').check(); await settle(page, 400)
  check('① 「只看 AI 已开」：目录只剩开着的那一章那一节', (await toc.locator('.lib-toc__section').count()) === 1 && (await toc.locator('.lib-toc__chapter').count()) === 1)
  await page.getByTestId('reader-ai-only').uncheck(); await settle(page, 300)

  // ② 整章常驻超阈值确认
  await ai('s.setChannel({ chapterLimit: 500 })'); await settle(page, 300)
  const chEye = page.getByTestId('ai-reader-chapter-eye').locator('[data-testid=ai-eye]')
  await chEye.click({ modifiers: [MOD] }); await page.getByTestId('ai-eye-panel').waitFor(); await settle(page, 200)
  await page.getByTestId('ai-eye-panel').getByRole('button', { name: '常驻', exact: true }).click()
  await page.getByTestId('ai-book-confirm').waitFor({ timeout: 60_000 }); await settle(page, 300)
  const q = await page.getByTestId('ai-book-confirm').innerText()
  check('② 整章常驻超阈值：弹轻确认，写着本章约多少 token', /本章约 [\d,]+ token，确定整章常驻？/.test(q), q.split('\n')[0])
  check('② 确认前开关表没变', (await mode(chId)) === null)
  await page.screenshot({ path: `${shots}/3-confirm.png` })
  await page.getByTestId('ai-book-confirm-mention').click(); await settle(page, 400)
  check('② 「改为各小节提到才送」= 整章提到才送', (await mode(chId)) === 'mention' && (await page.getByTestId('ai-book-confirm').count()) === 0)
  await chEye.click({ modifiers: [MOD] }); await page.getByTestId('ai-eye-panel').waitFor()
  await page.getByTestId('ai-eye-panel').getByRole('button', { name: '常驻', exact: true }).click()
  await page.getByTestId('ai-book-confirm').waitFor(); await settle(page, 200)
  await page.keyboard.press('Escape'); await settle(page, 300)
  check('② Esc = 取消，送法不变', (await mode(chId)) === 'mention' && (await page.getByTestId('ai-book-confirm').count()) === 0)
  await chEye.click({ modifiers: [MOD] }); await page.getByTestId('ai-eye-panel').waitFor()
  await page.getByTestId('ai-eye-panel').getByRole('button', { name: '常驻', exact: true }).click()
  await page.getByTestId('ai-book-confirm-constant').click(); await settle(page, 400)
  check('② 「整章常驻」= 写成常驻', (await mode(chId)) === 'constant')
  check('② 关掉后页面可点', (await bodyPointerEvents(page)) !== 'none')
  await ai(`s.set(${JSON.stringify(chId)}, { mode: 'mention' })`); await recalc()

  // ③ AI 中心：按章 → 管理器
  await page.keyboard.press('Escape'); await settle(page, 300); await page.keyboard.press('Escape'); await settle(page, 300)
  await page.getByTestId('ai-pill-gear').click()
  await page.getByTestId('ai-center').waitFor(); await settle(page, 500)
  const bookGroup = page.getByTestId('ai-group-book')
  check('③ 明细里有「书籍与冒险」组和「选择书籍…」', (await bookGroup.count()) === 1 && (await bookGroup.getByTestId('ai-pick-book').count()) === 1)
  await bookGroup.locator('.trpg-icon-btn').first().click(); await settle(page, 300)
  await page.getByTestId(`ai-manage-${bookId}`).click()
  await page.getByTestId('ai-book-manager').waitFor(); await settle(page, 1500)
  check('③ 「按章」在同一弹窗换页进管理器（有返回）', (await page.locator('.trpg-modal__back').count()) >= 1)
  const sum = await page.locator('.ai-book__sum').innerText()
  check('③ 页头写已选几节', /^已选：提到才送 \d+ 节/.test(sum.trim()), sum)
  await page.getByTestId(`ai-book-sec-${secId}`).click(); await settle(page, 300)
  await page.getByTestId('ai-book-text').waitFor({ timeout: 60_000 })
  check('③ 点一节：右栏出送给 AI 的纯文字（标题行 + 正文）', (await page.getByTestId('ai-book-text').innerText()).startsWith('【书·《'))
  check('③ 右栏写约多少 token', /约 [\d,]+ token/.test(await page.getByTestId('ai-book-detail').innerText()))
  await page.getByTestId('ai-book-detail').getByRole('button', { name: '常驻', exact: true }).click(); await settle(page, 400)
  check('③ 右栏改「常驻」（单节不用确认）', (await mode(secId)) === 'constant')
  // 勾选框：第二章里的一节
  await page.getByTestId('ai-book-ch-2').locator('.trpg-icon-btn').first().click(); await settle(page, 300)
  const ch2Box = page.getByTestId('ai-book-ch-2').locator('.ai-book__sections .trpg-check').first()
  await ch2Box.click(); await settle(page, 400)
  const ch2First = await page.getByTestId('ai-book-ch-2').locator('.ai-book__sections .ai-book__row').first().getAttribute('data-row')
  check('③ 勾上一节 = 点亮（默认提到才送）', (await mode(ch2First)) === 'mention')
  // 批量菜单
  await page.getByTestId('ai-book-batch-2').click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '整章只给目录' }).click(); await settle(page, 400)
  check('③ 「批 → 整章只给目录」', (await mode(ch2First.replace(/\/[^/]+$/, ''))) === 'names' && (await mode(ch2First)) === null)
  await recalc()
  await page.screenshot({ path: `${shots}/4-manager.png` })
  // 清空本书（可撤销）
  await page.getByTestId('ai-book-clear').click(); await settle(page, 400)
  check('③ 清空本书：这本书的设置全没了', await ai(`!Object.keys(s.settings.overrides).some((id) => id.startsWith(${JSON.stringify(bookId)}))`))
  await page.locator('.trpg-toast').filter({ hasText: '清空' }).getByRole('button', { name: '撤销' }).click(); await settle(page, 400)
  check('③ 撤销后回来', (await mode(secId)) === 'constant')

  // 选择书籍
  await page.locator('.trpg-modal__back').first().click(); await settle(page, 500)
  await page.getByTestId('ai-pick-book').first().click()
  await page.getByTestId('ai-book-picker').waitFor(); await page.locator('.ai-book-pick__row').first().waitFor({ timeout: 60_000 }); await settle(page, 300)
  const nBooks = await page.locator('.ai-book-pick__row').count()
  check('③ 选择书籍：列出本战役开着的书与冒险', nBooks >= 1, String(nBooks))
  check('③ 已开的书写「已开 N 节」', (await page.getByTestId(`ai-book-pick-${bookId}`).innerText()).includes('已开'))
  await page.screenshot({ path: `${shots}/5-picker.png` })
  const other = page.locator(`.ai-book-pick__row:not([data-testid="ai-book-pick-${bookId}"])`).first()
  if (await other.count()) {
    await other.click(); await page.getByTestId('ai-book-manager').waitFor(); await settle(page, 1200)
    check('③ 点另一本：进它的管理器（还没给 AI 的书也能列章节）', (await page.locator('.ai-book__chapter').count()) >= 1 || (await page.locator('.ai-book .trpg-empty').count()) >= 1)
    await page.locator('.trpg-modal__back').first().click(); await settle(page, 500)
    check('③ 返回直接回 AI 中心（选书页被换掉）', (await page.getByTestId('ai-center').isVisible()))
  }

  // ④ 完整提示词
  await page.getByTestId('ai-tab-context').click(); await settle(page, 400)
  await page.getByTestId('ai-open-prompt').click()
  await page.getByTestId('ai-prompt-page').waitFor(); await page.locator('.ai-prompt__msg').first().waitFor({ timeout: 60_000 }); await settle(page, 400)
  const nMsg = await page.locator('.ai-prompt__msg').count()
  const nOurs = await page.locator('.ai-prompt__msg[data-ours="true"]').count()
  check('④ 完整提示词：列出酒馆拼好的每段消息', nMsg >= 1, String(nMsg))
  check('④ 含本插件内容的标出来（这本书有一节常驻）', nOurs >= 1, String(nOurs))
  await page.locator('.ai-prompt__msg[data-ours="true"] .ai-prompt__head').first().click(); await settle(page, 200)
  check('④ 展开看原文', (await page.locator('.ai-prompt__text').first().innerText()).includes('【书·《'))
  await page.getByTestId('ai-prompt-only-ours').check(); await settle(page, 200)
  check('④ 只看含本插件内容的', (await page.locator('.ai-prompt__msg').count()) === nOurs)
  await page.screenshot({ path: `${shots}/6-prompt.png` })
  check('④ 预演不写聊天记录', (await page.evaluate(() => window.SillyTavern.getContext().chat.length)) === 0)
  await page.locator('.trpg-modal__back').first().click(); await settle(page, 400)

  // ⑤ 窄屏：管理器分步
  await page.setViewportSize({ width: 390, height: 780 }); await settle(page, 800)
  await page.getByTestId('ai-tab-visibility').click(); await settle(page, 400)
  await page.getByTestId(`ai-manage-${bookId}`).click().catch(async () => { await page.getByTestId('ai-group-book').locator('.trpg-icon-btn').first().click(); await page.getByTestId(`ai-manage-${bookId}`).click() })
  await page.getByTestId('ai-book-manager').waitFor(); await settle(page, 1000)
  check('⑤ 窄屏：先只显示目录', (await page.locator('.ai-book__toc').isVisible()) && !(await page.locator('.ai-book__detail').isVisible()))
  check('⑤ 窄屏目录不横向溢出', (await overflow()) <= 1, String(await overflow()))
  await page.screenshot({ path: `${shots}/7-manager-narrow-list.png` })
  await page.getByTestId(`ai-book-sec-${secId}`).click(); await settle(page, 600)
  check('⑤ 点一节：右栏滑进来、目录收起', (await page.locator('.ai-book__detail').isVisible()) && !(await page.locator('.ai-book__toc').isVisible()))
  check('⑤ 窄屏详情不横向溢出', (await overflow()) <= 1, String(await overflow()))
  await page.screenshot({ path: `${shots}/8-manager-narrow-detail.png` })
  await page.locator('.ai-book__back').click(); await settle(page, 300)
  check('⑤ 「‹ 目录」回去', await page.locator('.ai-book__toc').isVisible())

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
