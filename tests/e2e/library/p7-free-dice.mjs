// P7-3 自由骰重构与体系模块联动实测 + 截图验收脚本（Chrome / WebKit 分开跑）
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { startStatic } from './static.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${process.cwd()}/work/p7-dice/shots-free-${engine}`
await mkdir(shots, { recursive: true })
const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p7-free-dice'), {
  ...options, viewport: { width: 1280, height: 860 },
})
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)

const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const dice = p._s.get('dice'); const prefs = p._s.get('dice-prefs'); return (${code}) })()`)
const tray = page.locator('.trpg-dice')
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const waitIdle = () => page.waitForTimeout(160)

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => {
    localStorage.removeItem('trpg-assistant:dice-window')
    localStorage.removeItem('trpg-assistant:dice')
    localStorage.removeItem('trpg-assistant:dice-free-prefs')
  })
  await ev(`(dice.setOwner(null), prefs.resetDefaults())`)
  await page.locator('.trpg-ball').click()
  await page.getByTestId('nav-dice').click()
  await tray.waitFor()
  await waitIdle()

  // 1. 无战役时：「人物」导航与「人物掷骰」页签同时隐藏
  assert.equal(await page.locator('[title="人物"]').count(), 0, '无战役时不显示人物导航')
  assert.equal(await tray.getByTestId('dice-tab-check').count(), 0, '无战役时骰盘隐藏人物掷骰页签')

  const formula = tray.getByRole('textbox', { name: '骰式', exact: true })
  await ev(`dice.setPoints([6, 5, 4, 2, 18, 9])`)
  await formula.fill('4d6kh3')
  await tray.getByTestId('free-note-input').fill('属性车卡')
  await tray.getByTestId('dice-roll').click()
  await page.waitForFunction(() => !document.getElementById('trpg-assistant-root').shadowRoot.querySelector('.trpg-dice__hero.is-rolling'))
  await tray.getByTestId('free-result').scrollIntoViewIfNeeded()
  assert.equal(Number((await tray.getByTestId('dice-total').innerText()).trim()), 15)
  await shot('01-main-classic')

  // 2. 开启「目标」+ CoC 7e 分级预设 + 开启「高阶」+ 悬停 (?) 互动浮窗 + 关闭「动画」收成单行
  await tray.getByTestId('free-target-switch').click()
  await tray.getByTestId('free-target-preset').click()
  await page.getByRole('option', { name: 'CoC 7e 百分分级' }).click()
  await tray.getByTestId('free-target-dc').fill('60')
  const cocHint = await tray.getByTestId('free-coc-hint').innerText()
  assert.ok(cocHint.includes('困难 ≤ 30') && cocHint.includes('极难 ≤ 12'))

  await tray.getByTestId('free-adv-switch').click()
  await tray.getByTestId('free-advanced-bar').waitFor()
  await tray.getByTestId('free-anim-switch').click()
  await waitIdle()
  assert.ok(await tray.getByTestId('free-anim-bar').isVisible())
  assert.equal(await tray.getByTestId('dice-hero').count(), 0, '关闭动画后收起为单行')

  await formula.fill('1d100')
  await tray.getByTestId('free-note-input').fill('侦查陷阱')
  await ev(`dice.setPoints([11])`)
  await tray.getByTestId('dice-roll').click()
  await waitIdle()
  assert.ok((await tray.getByTestId('free-target-badge').innerText()).includes('极难成功'))

  const helpBtn = tray.getByTestId('free-adv-help-explode')
  const hb = await helpBtn.boundingBox()
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2)
  const helpCard = page.locator('.trpg-help-card')
  await helpCard.waitFor()
  const cb = await helpCard.boundingBox()
  await page.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2)
  await page.waitForTimeout(320)
  assert.ok(await helpCard.isVisible(), '移入 (?) 说明浮窗后不消失')
  await shot('02-target-advanced-help')
  await page.mouse.move(10, 10)
  await page.waitForTimeout(380)
  assert.equal(await helpCard.count(), 0, '移开后浮窗自动关闭')

  // 3. 双方对抗模式 + 结果卡 + 复制/填入酒馆输入框
  await tray.getByTestId('free-target-mode').getByRole('button', { name: '双方对抗' }).click()
  await tray.getByTestId('free-opp-note').fill('守卫察觉')
  await tray.getByTestId('free-opp-formula').fill('1d20+3')
  await formula.fill('1d20+5')
  await tray.getByTestId('free-note-input').fill('隐匿潜行')
  await ev(`dice.setPoints([13, 11])`)
  await tray.getByTestId('dice-roll').click()
  await page.waitForFunction(() => !document.getElementById('trpg-assistant-root').shadowRoot.querySelector('.trpg-dice__hero.is-rolling'))
  assert.ok((await tray.getByTestId('free-opposed-result').innerText()).includes('我方胜 (+4)'))
  await tray.getByTestId('free-copy').click()
  await tray.getByTestId('free-fill').click()
  await tray.getByTestId('free-result').scrollIntoViewIfNeeded()
  const draft = await page.evaluate(() => document.getElementById('send_textarea').value)
  assert.ok(draft.includes('<!-- [掷骰]') && draft.includes('我方胜 (+4)'))
  assert.equal(await page.evaluate(() => window.__mockInjected().length), 0)
  await shot('03-opposed-result')

  // 4. [●自由骰 ⚙] 齿轮子页：快捷高阶 + 目标预设各自内嵌面板与独立保存
  await tray.getByTestId('dice-free-settings-btn').click()
  await tray.getByTestId('free-settings-drawer').waitFor()
  await tray.getByTestId('free-set-adv-explodeOnce').click()
  await waitIdle()
  await shot('04-settings-drawer')

  await tray.getByTestId('free-set-tab-target').click()
  await waitIdle()
  await tray.getByTestId('free-set-preset-coc7Strict').click()
  await tray.getByTestId('free-preset-editor-coc7Strict').waitFor()
  assert.equal(await tray.getByTestId('free-preset-editor-dnd20').count(), 0)
  assert.ok(await tray.getByTestId('free-set-strict-rule').isVisible())
  await tray.getByTestId('free-set-target').fill('75')
  await waitIdle()
  await shot('05-settings-target-coc')

  await tray.getByTestId('free-set-preset-pool').click()
  await tray.getByTestId('free-preset-editor-pool').waitFor()
  assert.equal(await tray.getByTestId('free-preset-editor-coc7Strict').count(), 0)
  assert.ok(await tray.getByTestId('free-set-pool-margin').isVisible())
  assert.ok(await tray.getByTestId('free-set-pool-botch').isVisible())
  assert.equal(await tray.getByTestId('free-set-crit-min').count(), 0)
  await tray.getByTestId('free-preset-editor-pool').scrollIntoViewIfNeeded()
  await waitIdle()
  await shot('06-settings-target-pool')

  await tray.getByTestId('free-set-preset-coc7Strict').click()
  assert.equal(await tray.getByTestId('free-set-target').inputValue(), '75')

  await tray.getByTestId('free-settings-back').click()
  assert.ok(await tray.getByTestId('free-adv-explodeOnce').isVisible())
  assert.ok(await tray.getByTestId('free-quick-repeat').isVisible())

  console.log(`PASS p7-free-dice (${engine})`)
} finally {
  await ctx.close()
  await server.close()
}
