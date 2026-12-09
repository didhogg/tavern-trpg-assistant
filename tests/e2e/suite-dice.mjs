// 骰盘悬浮窗：自由骰、常用骰式、统一历史、拖拽缩放贴边收起与窄屏贴底抽屉。
import { check, gotoPage, settle } from './helpers.mjs'
import { callStore } from './store.mjs'

const num = (text) => Number(text.trim())
const read = (page) => page.waitForFunction(() => {
  const root = document.getElementById('trpg-assistant-root').shadowRoot
  const app = [...root.children].map((c) => c.__vue_app__).find(Boolean)
  return app.config.globalProperties.$pinia._s.get('dice').pending === false
})

export async function diceSuite(page, label, { width, height }) {
  const narrow = width <= 480
  await page.evaluate(() => {
    localStorage.removeItem('trpg-assistant:dice-window')
    localStorage.removeItem('trpg-assistant:dice')
  })
  await callStore(page, 'dice', (s) => { s.setOwner(null) })
  await gotoPage(page, '首页')
  const tray = page.locator('.trpg-dice')
  const toggle = page.getByTestId('nav-dice')
  const winBefore = await page.locator('.trpg-window').boundingBox()
  await toggle.click()
  await tray.waitFor()
  await settle(page)
  const winAfter = await page.locator('.trpg-window').boundingBox()
  check(`[${label}] 点 ⚄ 打开骰盘悬浮窗，主窗口位置与大小不变`, (await tray.isVisible()) && JSON.stringify(winBefore) === JSON.stringify(winAfter))
  const tb = await tray.boundingBox()
  if (narrow) check(`[${label}] 窄屏骰盘为贴底抽屉且不遮挡标签栏`, Math.abs(tb.width - width) <= 2 && tb.y + tb.height <= height - 54, JSON.stringify(tb))
  else check(`[${label}] 宽屏骰盘默认宽 360px 且在屏幕内`, Math.round(tb.width) === 360 && tb.x >= 0 && tb.y >= 0 && tb.x + tb.width <= width + 1 && tb.y + tb.height <= height + 1, JSON.stringify(tb))

  const formula = tray.getByRole('textbox', { name: '骰式' })
  const rollBtn = tray.getByTestId('dice-roll')
  const total = tray.getByTestId('dice-total')
  const line = tray.getByTestId('dice-line')
  const die = (n) => tray.getByRole('button', { name: new RegExp(`^加一颗 d${n}(，|$)`) })
  const rollNow = async () => {
    const before = await total.innerText()
    await rollBtn.click()
    await page.waitForFunction(() => {
      const r = document.getElementById('trpg-assistant-root').shadowRoot
      return !r.querySelector('.trpg-dice__hero.is-rolling')
    })
    return before
  }

  // 点骰子只改骰式，不出结果
  check(`[${label}] 刚打开：骰式为空，「掷骰」不可点，结果区是提示`, (await formula.inputValue()) === '' && (await rollBtn.isDisabled()) && (await line.innerText()).includes('点「掷骰」'))
  await die(20).click()
  await settle(page, 120)
  check(`[${label}] 点 d20 只把 1d20 加进骰式，不直接掷`, (await formula.inputValue()) === '1d20' && (await total.innerText()) === '')
  await die(6).click()
  await die(6).click()
  check(`[${label}] 再点两次 d6：骰式 2d6 + 1d20，d6 角标 ×2`, (await formula.inputValue()) === '2d6 + 1d20' && (await tray.getByText('×2').count()) === 1, await formula.inputValue())
  await tray.getByRole('button', { name: '减一颗 d6' }).click()
  check(`[${label}] 点 d6 角上的「−」减一颗`, (await formula.inputValue()) === '1d6 + 1d20')

  // 加减值写进骰式
  for (let i = 0; i < 5; i++) await tray.getByRole('button', { name: '加 1' }).click()
  check(`[${label}] 加减值调到 +5，骰式同步为 … + 5`, (await tray.getByTestId('dice-mod').innerText()) === '+5' && (await formula.inputValue()) === '1d6 + 1d20 + 5', await formula.inputValue())
  await formula.fill('1d20+3')
  await read(page)
  check(`[${label}] 手写骰式后，加减值显示变为 +3`, (await tray.getByTestId('dice-mod').innerText()) === '+3')

  // 常用骰式保存 / 载入 / 移除
  await tray.getByTestId('dice-presets-btn').click()
  await tray.getByRole('textbox', { name: '常用骰式名称' }).fill('测试攻击')
  await tray.getByTestId('dice-preset-save').click()
  await tray.getByRole('button', { name: '清空' }).click()
  await tray.locator('.trpg-dice__preset-load', { hasText: '测试攻击' }).click()
  await read(page)
  check(`[${label}] 常用骰式可保存并一键载入`, (await formula.inputValue()) === '1d20+3')
  await tray.getByTestId('dice-presets-btn').click()
  await tray.getByRole('button', { name: '移除常用骰式 测试攻击' }).click()
  await tray.getByTestId('dice-presets-btn').click()

  // 掷骰
  const r1 = await rollNow()
  const t1 = num(await total.innerText())
  check(`[${label}] 点「掷骰」才出结果：1d20+3 在 4–23`, r1 === '' && t1 >= 4 && t1 <= 23 && (await line.innerText()).includes(`= ${t1}`), await line.innerText())
  check(`[${label}] 结果下方显示每颗骰子的小骰面和 +3`, (await tray.locator('.trpg-dice__mini').count()) === 1 && (await tray.locator('.trpg-dice__const').innerText()) === '+3')

  // 优势劣势
  await tray.getByRole('button', { name: '优势', exact: true }).click()
  await rollNow()
  const advLine = await line.innerText()
  check(`[${label}] 优势：明细标明取高且落选骰面变淡`, /优势/.test(advLine) && /取高 \d+\/\d+/.test(advLine) && (await tray.locator('.trpg-dice__mini').count()) === 2 && (await tray.locator('.trpg-dice__mini.is-dim').count()) === 1, advLine)
  await tray.getByRole('button', { name: '劣势', exact: true }).click()
  await rollNow()
  check(`[${label}] 劣势：明细标明取低`, /取低 \d+\/\d+/.test(await line.innerText()), await line.innerText())
  await tray.getByRole('button', { name: '普通', exact: true }).click()
  await formula.fill('2d6+3')
  await read(page)
  check(`[${label}] 骰式不是单个 1d20 时优势劣势灰掉`, (await tray.getByRole('button', { name: '优势', exact: true }).isDisabled()) && (await tray.getByTestId('dice-hint').innerText()).includes('只对单个 1d20'))
  await formula.press('Enter')
  await page.waitForFunction(() => !document.getElementById('trpg-assistant-root').shadowRoot.querySelector('.trpg-dice__hero.is-rolling'))
  const t2 = num(await total.innerText())
  check(`[${label}] 骰式框回车掷 2d6+3`, t2 >= 5 && t2 <= 15, await line.innerText())

  // 不合法骰式
  await formula.fill('abc')
  await read(page)
  check(`[${label}] 骰式看不懂时就近提示原因且保留上次结果`, (await tray.getByRole('alert').innerText()).includes('骰式看不懂') && (await rollBtn.isDisabled()) && num(await total.innerText()) === t2)
  await tray.getByRole('button', { name: '清空' }).click()
  check(`[${label}] 清空后提示消失`, (await formula.inputValue()) === '' && (await tray.getByRole('alert').innerText()) === '')

  // 天然 20 / 天然 1
  await callStore(page, 'dice', (s) => { s.setPoints([20]) })
  await formula.fill('1d20')
  await rollNow()
  check(`[${label}] 天然 20 金色与徽章`, (await tray.locator('.trpg-dice__hero.is-nat20').count()) === 1 && (await tray.getByText('天然 20').count()) === 1)
  await callStore(page, 'dice', (s) => { s.setPoints([1]) })
  await rollNow()
  check(`[${label}] 天然 1 红色与徽章`, (await tray.locator('.trpg-dice__hero.is-nat1').count()) === 1 && (await tray.getByText('天然 1').count()) === 1)
  await callStore(page, 'dice', (s) => { s.setPoints(null) })

  // 填入酒馆
  await formula.fill('1d20+5')
  await page.evaluate(() => { document.getElementById('send_textarea').value = '原有文字' })
  await tray.getByRole('textbox', { name: '说明' }).fill('感知检定')
  await rollNow()
  await tray.getByRole('button', { name: '填入输入框' }).click()
  const filled = await page.evaluate(() => document.getElementById('send_textarea').value)
  check(`[${label}] 填入输入框：保留原文并追加注释`, /^原有文字\n<!-- \[掷骰\] 感知检定：1d20\+5 = \d+（.*） -->$/.test(filled), filled)
  check(`[${label}] 填入后不自动发送`, (await page.evaluate(() => window.__mockInjected().length)) === 0)
  await page.evaluate(() => { document.getElementById('send_textarea').id = 'send_textarea_x' })
  await tray.getByRole('button', { name: /填入/ }).click()
  check(`[${label}] 找不到输入框时提示「尚未填入」，复制仍可用`, (await tray.getByRole('button', { name: /尚未填入/ }).isVisible()) && (await tray.getByRole('button', { name: '复制' }).isEnabled()))
  await page.evaluate(() => { document.getElementById('send_textarea_x').id = 'send_textarea' })
  await page.evaluate(() => { document.getElementById('send_textarea').value = '' })

  // 最近页签
  await tray.getByTestId('dice-tab-free').click()
  await formula.fill('1d4')
  const lastTotal = await total.innerText()
  await tray.getByTestId('dice-tab-recent').click()
  const items = tray.getByTestId('dice-history-list').locator('> li')
  const count = await items.count()
  check(`[${label}] 「最近」页签按时间倒序列出（${count} 条）`, count >= 6 && count <= 20)
  await items.first().locator('.trpg-history__row').click()
  await items.first().getByTestId('history-load').click()
  await read(page)
  check(`[${label}] 点历史载入：回填骰式且不重掷`, (await formula.inputValue()) === '1d20 + 5' && (await total.innerText()) === lastTotal, await formula.inputValue())

  // 窗口：拖动、缩放、收起、贴底抽屉半高/展开
  if (narrow) {
    const beforeH = (await tray.boundingBox()).height
    await tray.getByTestId('dice-drawer-toggle').click()
    await settle(page, 150)
    const fullBox = await tray.boundingBox()
    check(`[${label}] 窄屏贴底抽屉可切全高并避开标签栏`, fullBox.height > beforeH && fullBox.y + fullBox.height <= height - 54, JSON.stringify({ beforeH, fullBox }))
    await tray.getByTestId('dice-drawer-toggle').click()
  } else {
    const head = tray.locator('.trpg-dice__head')
    const hb = await head.boundingBox()
    await page.mouse.move(hb.x + 60, hb.y + 12)
    await page.mouse.down()
    await page.mouse.move(hb.x + 12, hb.y + 40, { steps: 6 })
    await page.mouse.up()
    const moved = await tray.boundingBox()
    check(`[${label}] 桌面拖动有效且偏好记在 dice-window`, Math.abs(moved.x - tb.x) > 10 && !!(await page.evaluate(() => localStorage.getItem('trpg-assistant:dice-window'))))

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
    await settle(page, 120)
    check(`[${label}] 收起后只留迷你条`, (await tray.getAttribute('data-collapsed')) === 'true' && (await tray.boundingBox()).height <= 52)
    await tray.getByTestId('dice-expand').click()
    await settle(page, 120)
    check(`[${label}] 展开恢复宽窗双栏`, (await tray.getAttribute('data-wide')) === 'true')

    await tray.getByTestId('dice-more').click()
    await page.getByRole('menuitem', { name: '恢复默认尺寸' }).click()
    await settle(page, 120)
    check(`[${label}] 菜单恢复默认 360px 宽`, Math.round((await tray.boundingBox()).width) === 360)
  }

  await page.mouse.click(width / 2, 20)
  await settle(page, 150)
  check(`[${label}] 点外部不会关闭骰盘`, await tray.isVisible())

  // 背景模态弹窗时仍可使用骰盘
  await gotoPage(page, '设置')
  await page.getByTestId('settings-diag').dispatchEvent('click')
  await page.getByTestId('diagnostics').waitFor()
  await page.getByRole('button', { name: '点我打开演示弹窗' }).dispatchEvent('click')
  await page.locator('.trpg-modal').waitFor()
  await settle(page)
  await formula.fill('1d100')
  await rollBtn.dispatchEvent('click')
  await page.waitForFunction(() => !document.getElementById('trpg-assistant-root').shadowRoot.querySelector('.trpg-dice__hero.is-rolling'))
  const covered = await page.evaluate(() => {
    const root = document.getElementById('trpg-assistant-root').shadowRoot
    const r = root.querySelector('.trpg-dice').getBoundingClientRect()
    const hit = root.elementFromPoint(r.x + r.width / 2, r.y + 24)
    return !hit?.closest('.trpg-dice')
  })
  const after = num(await total.innerText())
  check(`[${label}] 弹窗打开时骰盘不被遮住，仍可掷骰`, !covered && after >= 1 && after <= 100 && (await page.locator('.trpg-modal').count()) === 1, String(after))
  await page.locator('.trpg-modal__close').dispatchEvent('click')
  await settle(page)

  await tray.getByTestId('dice-tab-recent').click()
  await tray.getByTestId('dice-history-clear').click()
  check(`[${label}] 清空记录后列表为空`, (await items.count()) === 0)
  await tray.getByRole('button', { name: '关闭掷骰' }).click()
  check(`[${label}] ✕ 关闭骰盘`, (await tray.count()) === 0)
  await toggle.dispatchEvent('click')
  check(`[${label}] 再点 ⚄ 重新打开`, await tray.isVisible())
  await toggle.dispatchEvent('click')
  check(`[${label}] 再点一次关闭`, (await tray.count()) === 0)
  await gotoPage(page, '首页')
}
