// 骰盘悬浮窗：体系模块隐藏、自由骰、取高/取低、目标/对抗、高阶与浮窗说明、齿轮设置、复制/填入、拖拽缩放收起。
import { check, gotoPage, settle } from './helpers.mjs'
import { callStore } from './store.mjs'

const num = (text) => Number(text.trim())

export async function diceSuite(page, label, { width, height }) {
  const narrow = width <= 480
  await page.evaluate(() => {
    localStorage.removeItem('trpg-assistant:dice-window')
    localStorage.removeItem('trpg-assistant:dice')
    localStorage.removeItem('trpg-assistant:dice-free-prefs')
  })
  await callStore(page, 'dice', (s) => { s.setOwner(null); s.settingsOpen = false })
  await callStore(page, 'dice-prefs', (p) => p.resetDefaults())
  await gotoPage(page, '首页')

  const tray = page.locator('.trpg-dice')
  const toggle = page.getByTestId('nav-dice')
  const winBefore = await page.locator('.trpg-window').boundingBox()
  await toggle.click()
  await tray.waitFor()
  await settle(page)
  const winAfter = await page.locator('.trpg-window').boundingBox()
  check(`[${label}] 点 ⚄ 打开骰盘悬浮窗，主窗口位置与大小不变`, (await tray.isVisible()) && JSON.stringify(winBefore) === JSON.stringify(winAfter))
  check(`[${label}] 无战役时同步隐藏「人物掷骰」页签`, (await tray.getByTestId('dice-tab-check').count()) === 0)

  const tb = await tray.boundingBox()
  if (narrow) check(`[${label}] 窄屏骰盘为贴底抽屉且不遮挡标签栏`, Math.abs(tb.width - width) <= 2 && tb.y + tb.height <= height - 54, JSON.stringify(tb))
  else check(`[${label}] 宽屏骰盘默认宽 360px 且在屏幕内`, Math.round(tb.width) === 360 && tb.x >= 0 && tb.y >= 0 && tb.x + tb.width <= width + 1 && tb.y + tb.height <= height + 1, JSON.stringify(tb))

  const formula = tray.getByRole('textbox', { name: '骰式' })
  const rollBtn = tray.getByTestId('dice-roll')
  const total = tray.getByTestId('dice-total')
  const die = (n) => tray.getByRole('button', { name: new RegExp(`^加一颗 d${n}(，|$)`) })
  const rollNow = async () => {
    await rollBtn.click()
    await page.waitForFunction(() => {
      const r = document.getElementById('trpg-assistant-root').shadowRoot
      return !r.querySelector('.trpg-dice__hero.is-rolling')
    })
  }

  check(`[${label}] 刚打开：骰式为空，「掷骰」不可点，无多余加减值行`, (await formula.inputValue()) === '' && (await rollBtn.isDisabled()) && (await tray.getByTestId('dice-mod').count()) === 0)
  await die(20).click()
  await die(2).click()
  await die(6).click()
  await die(6).click()
  await settle(page, 80)
  check(`[${label}] 快捷连点 d2/d6/d20 自动拼装`, (await formula.inputValue()) === '1d2 + 2d6 + 1d20', await formula.inputValue())
  await tray.getByRole('button', { name: '减一颗 d6' }).click()
  check(`[${label}] 点角标「−」减一颗`, (await formula.inputValue()) === '1d2 + 1d6 + 1d20')

  // 通用取高/取低：任意单骰与多骰池皆可用
  await formula.fill('1d8')
  await tray.getByTestId('free-keep-seg').getByRole('button', { name: '取高' }).click()
  check(`[${label}] 单颗 d8 切取高自动转为 2d8kh1`, (await formula.inputValue()) === '2d8kh1', await formula.inputValue())
  await callStore(page, 'dice', (s) => { s.setPoints([2, 7]) })
  await rollNow()
  check(`[${label}] 2d8kh1 正确取高并划掉低骰`, num(await total.innerText()) === 7 && (await tray.locator('.trpg-dice__mini.is-dim').count()) === 1)
  await tray.getByTestId('free-keep-seg').getByRole('button', { name: '普通' }).click()
  check(`[${label}] 切回普通还原 1d8`, (await formula.inputValue()) === '1d8')

  // 齿轮子页 + 常用骰式保存/载入 + 仅开放单套 SVG 动画
  await formula.fill('(2d6+4)*1.5')
  await tray.getByTestId('dice-free-settings-btn').click()
  await tray.getByTestId('free-settings-drawer').waitFor()
  await tray.getByTestId('free-set-tab-anim').click()
  check(`[${label}] 设置页只开放单套 SVG 旋转动画`, (await tray.getByTestId('free-anim-note').isVisible()))
  await tray.getByRole('textbox', { name: '常用骰式名称' }).fill('易伤乘法')
  await tray.getByTestId('dice-preset-save').click()
  await tray.getByTestId('free-settings-back').click()
  await tray.getByRole('button', { name: '清空' }).click()
  await tray.getByTestId('dice-presets-btn').click()
  await tray.locator('.trpg-dice__preset-load', { hasText: '易伤乘法' }).click()
  check(`[${label}] 常用骰式可保存并一键载入并回到主盘`, (await formula.inputValue()) === '(2d6+4)*1.5')

  // 动画开关关闭时收起为单行
  await tray.getByTestId('free-anim-switch').click()
  await settle(page, 80)
  check(`[${label}] 关闭动画开关后仅留单行开关条`, (await tray.getByTestId('free-anim-bar').isVisible()) && (await tray.getByTestId('dice-hero').count()) === 0)
  await tray.getByTestId('free-anim-switch').click()

  // 开启目标判定 + CoC + 高阶问号浮窗
  await tray.getByTestId('free-target-switch').click()
  await tray.getByTestId('free-target-bar').waitFor()
  await tray.getByTestId('free-target-dc').fill('60')
  await formula.fill('1d100')
  await callStore(page, 'dice', (s) => { s.setPoints([10]) })
  await rollNow()
  check(`[${label}] 目标判定结果正常并带复制/填入按钮`, (await tray.getByTestId('free-target-badge').isVisible()) && (await tray.getByTestId('free-copy').isEnabled()) && (await tray.getByTestId('free-fill').isEnabled()))

  // 填入酒馆与不自动发送
  await page.evaluate(() => { document.getElementById('send_textarea').value = '原有文字' })
  await tray.getByTestId('free-note-input').fill('侦查陷阱')
  await tray.getByTestId('free-fill').click()
  const filled = await page.evaluate(() => document.getElementById('send_textarea').value)
  check(`[${label}] 填入输入框保留原文并追加注释`, /^原有文字\n<!-- \[掷骰\] 侦查陷阱：1d100 = 10（.*） -->$/.test(filled), filled)
  check(`[${label}] 填入后不自动发送`, (await page.evaluate(() => window.__mockInjected().length)) === 0)

  // 不合法骰式
  await formula.fill('abc')
  check(`[${label}] 不合法骰式就近提示原因`, (await tray.getByRole('alert').innerText()).includes('骰式看不懂') && (await rollBtn.isDisabled()))
  await tray.getByRole('button', { name: '清空' }).click()
  await callStore(page, 'dice', (s) => { s.setPoints(null) })

  // 窗口：拖拽 / 缩放 / 宽屏双栏 / 收起 / 恢复
  if (narrow) {
    const beforeH = (await tray.boundingBox()).height
    await tray.getByTestId('dice-drawer-toggle').click()
    await settle(page, 150)
    const fullBox = await tray.boundingBox()
    check(`[${label}] 窄屏贴底抽屉可切全高并避开标签栏`, fullBox.height > beforeH && fullBox.y + fullBox.height <= height - 54)
    await tray.getByTestId('dice-drawer-toggle').click()
  } else {
    const head = tray.locator('.trpg-dice__head')
    const hb = await head.boundingBox()
    await page.mouse.move(hb.x + 60, hb.y + 12)
    await page.mouse.down()
    await page.mouse.move(hb.x + 12, hb.y + 40, { steps: 6 })
    await page.mouse.up()
    await tray.getByTestId('dice-more').click()
    await page.getByRole('menuitem', { name: '靠左停靠' }).click()
    await settle(page, 100)
    const resize = tray.getByTestId('dice-resize')
    const rb = await resize.boundingBox()
    await page.mouse.move(rb.x + 10, rb.y + 10)
    await page.mouse.down()
    await page.mouse.move(rb.x + 360, rb.y + 20, { steps: 6 })
    await page.mouse.up()
    await settle(page, 150)
    check(`[${label}] 拉宽 ≥680px 切换左右双栏`, (await tray.getAttribute('data-wide')) === 'true' && (await tray.locator('.trpg-dice__side').isVisible()))
    await tray.getByTestId('dice-collapse').click()
    await settle(page, 100)
    await tray.getByTestId('dice-expand').click()
    await settle(page, 100)
    await tray.getByTestId('dice-more').click()
    await page.getByRole('menuitem', { name: '恢复默认尺寸' }).click()
  }

  await tray.getByTestId('dice-tab-recent').click()
  await tray.getByTestId('dice-history-clear').click()
  check(`[${label}] 清空记录后列表为空`, (await tray.getByTestId('dice-history-list').count()) === 0)
  await tray.getByRole('button', { name: '关闭掷骰' }).click()
  check(`[${label}] ✕ 关闭骰盘`, (await tray.count()) === 0)
  await gotoPage(page, '首页')
}
