import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { engines, E2E_PORT, freshFromBase } from './chain-common.mjs'
import { startStatic } from './static.mjs'

const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, engine, options] = engines.find(([name]) => engineName === name)
const { server, url } = await startStatic({ port: E2E_PORT })
let context
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children]
  .map(el => el.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`

try {
  context = await engine.launchPersistentContext(freshFromBase(engineName, 'p6-r-shell-rows'), {
    ...options, viewport: { width: 1680, height: 1100 }, reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(14000)
  const win = page.locator('.trpg-window')
  const nav = win.getByRole('navigation', { name: '主导航' })
  const dice = nav.getByTestId('nav-dice')
  const tray = page.locator('.trpg-dice')
  const bar = page.getByTestId('ps-bar')
  const jump = bar.getByTestId('ps-jump-tabs')
  const head = page.getByTestId('ps-head')
  const status = head.getByTestId('ps-shell-status')
  const slots = head.getByTestId('ps-shell-slots')
  const tabs = page.getByRole('tablist', { name: '人物分页' })
  const shots = `${process.cwd()}/work/p6-ui/shots-shell-rows-${engineName}`
  await mkdir(shots, { recursive: true })
  const shot = async (name) => {
    await win.screenshot({ path: `${shots}/${name}.png`, style: '.trpg-toast { visibility: hidden !important; }' })
  }
  const storeEdit = (label, edits) => page.evaluate(([p, title, list]) => eval(p)._s.get('person').edit(title, list), [pinia, label, edits])
  const order = () => nav.evaluate(el => [...el.querySelectorAll('button')].map(b => b.textContent.trim() || b.title))
  const changeSize = async (dx, dy = 0) => {
    const handle = await page.locator('.trpg-resize').boundingBox()
    await page.mouse.move(handle.x + 10, handle.y + 10)
    await page.mouse.down()
    await page.mouse.move(handle.x + 10 + dx, handle.y + 10 + dy, { steps: 7 })
    await page.mouse.up()
  }
  const resizeTo = async (width, height) => {
    await page.setViewportSize({ width: 1680, height: 1100 })
    await win.and(page.locator('[data-fullscreen=false]')).waitFor()
    const box = await win.boundingBox()
    await changeSize(width - box.width, height - box.height)
    await page.waitForFunction(([w, h]) => {
      const root = document.querySelector('#trpg-assistant-root').shadowRoot
      const box = root.querySelector('.trpg-window').getBoundingClientRect()
      const view = root.querySelector('.trpg-content')
      const person = root.querySelector('.ps')
      return Math.abs(box.width - w) <= 1 && Math.abs(box.height - h) <= 1
        && (person?.hasAttribute('data-party') || person?.style.getPropertyValue('--ps-view-h') === `${view.clientHeight}px`)
    }, [width, height])
  }

  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => localStorage.removeItem('trpg-assistant:window'))
  await page.locator('.trpg-ball').click()
  assert.deepEqual(await order(), ['首页', '骰盘', '库', '设置'])
  await dice.click()
  await tray.waitFor()
  assert.equal(await dice.getAttribute('aria-pressed'), 'true')
  assert.equal(await dice.getAttribute('aria-current'), null)
  await dice.click()
  await tray.waitFor({ state: 'hidden' })

  await page.evaluate(async p => {
    const c = eval(p)._s.get('campaign')
    await c.startWith(s => s.backend.starter.startCampaign({ ...c.owner, ruleId: 'dnd5e2014', name: '人物快捷行回归', codeSet: 'cn' }))
  }, pinia)
  assert.deepEqual(await order(), ['首页', '人物', '骰盘', '库', '设置'])
  assert.equal(await win.locator('.trpg-dice-btn').count(), 0)
  await nav.getByRole('button', { name: '人物', exact: true }).click()
  await page.getByRole('button', { name: '新建', exact: true }).click()
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await head.waitFor()
  assert.equal(await jump.count(), 1)
  assert.match(await status.innerText(), /状态\s*无/)
  assert.match(await slots.innerText(), /法术位\s*无/)

  await page.getByTestId('ps-name-edit').click()
  const modal = page.locator('.trpg-modal')
  await modal.waitFor()
  await dice.click()
  await tray.getByRole('textbox', { name: '骰式' }).fill('1d6')
  await page.keyboard.press('Escape')
  await tray.waitFor({ state: 'hidden' })
  assert(await modal.isVisible())
  await modal.getByRole('button', { name: '关闭' }).click()

  await status.getByTestId('ps-shell-add-status').click()
  await page.getByTestId('ps-add-condition-poisoned').click()
  const poison = status.getByText('中毒', { exact: true })
  await poison.waitFor()
  const removeStatus = status.getByRole('button', { name: '移除状态：中毒' })
  await removeStatus.click()
  await modal.getByRole('button', { name: '取消', exact: true }).click()
  assert(await poison.isVisible())
  await removeStatus.click()
  await modal.getByRole('button', { name: '移除', exact: true }).click()
  await poison.waitFor({ state: 'hidden' })
  await bar.getByTestId('ps-undo').click()
  await poison.waitFor()

  assert(await storeEdit('布置读数', [
    { kind: 'effectCreate', data: { name: '测试祝福', duration: { rounds: 8 } } },
    { kind: 'effectCreate', data: { name: '测试持续备注', duration: { value: 1, units: 'seconds' },
      system: { changes: [{ key: 'system.abilities.str.value', type: 'add', value: '1' }] } } },
    { kind: 'effectCreate', data: { name: '测试被动' } },
    { kind: 'effectCreate', data: { name: '测试停用', duration: { rounds: 8 }, disabled: true } },
    { kind: 'effectCreate', data: { name: '专注', statuses: ['concentrating'], duration: { rounds: 8 } } },
    { kind: 'set', path: 'system.attributes.exhaustion', value: 1 },
    { kind: 'set', path: 'system.spells.spell1.override', value: 4 },
    { kind: 'set', path: 'system.spells.spell1.value', value: 3 },
    { kind: 'set', path: 'system.spells.pact.override', value: 2 },
    { kind: 'set', path: 'system.spells.pact.value', value: 2 },
  ]))
  await status.getByText('测试祝福', { exact: true }).waitFor()
  const temporary = status.getByTestId('ps-shell-effect-effect')
  assert.match(await temporary.filter({ hasText: '测试祝福' }).innerText(), /测试祝福\s*8\s*轮/)
  const shortEffect = temporary.filter({ hasText: '测试持续备注' })
  assert.match(await shortEffect.innerText(), /1\s*秒/)
  const strength = () => page.evaluate(p => eval(p)._s.get('person').sheet.system.abilities.str.value, pinia)
  const appliedStrength = await strength()
  // 等过备注里的一秒，重新读人物后效果和改值仍在。
  await page.waitForTimeout(1100)
  await page.evaluate(p => eval(p)._s.get('person').reload(), pinia)
  assert.match(await shortEffect.innerText(), /1\s*秒/)
  assert.equal(await strength(), appliedStrength)
  assert.doesNotMatch(await status.innerText(), /测试被动|测试停用|力竭/)
  await status.getByTestId('ps-shell-effect-concentration').waitFor()
  const spell1 = slots.getByTestId('ps-slot-spell1')
  const pact = slots.getByTestId('ps-slot-pact')
  assert.match(await spell1.getAttribute('aria-label'), /剩 3 \/ 4/)
  assert.match(await pact.innerText(), /环/)
  await spell1.getByRole('button', { name: /点后剩 2$/ }).first().click()
  await spell1.getByRole('button', { name: /剩 2 \/ 4/ }).first().waitFor()
  assert.equal(await spell1.locator('[data-on]').count(), 2)

  await page.getByTestId('ps-tab-spell').click()
  const spellTab = page.getByTestId('ps-spells')
  await spellTab.getByTestId('ps-slot-spell1').getByRole('button', { name: /剩 2 \/ 4/ }).first().waitFor()
  assert.equal(await spellTab.getByTestId('ps-slot-spell1').locator('[data-on]').count(), 2)
  const focus = () => page.evaluate(() => document.querySelector('#trpg-assistant-root').shadowRoot.activeElement?.getAttribute('data-testid'))
  assert.equal(await tabs.getByRole('tab', { name: '法术', exact: true }).getAttribute('aria-selected'), 'true')
  assert.equal((await spellTab.getByTestId('ps-slot-spell1').getByRole('button').first().boundingBox()).width, 14)

  await page.getByTestId('ps-tab-effect').click()
  await page.getByTestId('ps-conds').waitFor()
  assert.equal(await page.getByTestId('ps-cond-poisoned').getAttribute('aria-pressed'), 'true')
  const effectRow = page.getByTestId('ps-eff').locator('.dt-row').filter({ hasText: '测试持续备注' })
  assert.match(await effectRow.innerText(), /1\s*秒/)
  await shortEffect.getByRole('button', { name: '删除效果：测试持续备注' }).click()
  await modal.getByRole('button', { name: '删除', exact: true }).click()
  await shortEffect.waitFor({ state: 'hidden' })
  assert.equal(await strength(), appliedStrength - 1)
  await status.getByRole('button', { name: '删除效果：测试祝福' }).click()
  await modal.getByRole('button', { name: '删除', exact: true }).click()
  await status.getByText('测试祝福', { exact: true }).waitFor({ state: 'hidden' })
  assert.equal(await page.getByTestId('ps-eff').locator('.dt-row').getByText('测试祝福', { exact: true }).count(), 0)
  await bar.getByTestId('ps-undo').click()
  await status.getByText('测试祝福', { exact: true }).waitFor()
  await status.getByRole('button', { name: '打断专注：专注' }).click()
  await modal.getByRole('button', { name: '打断', exact: true }).click()
  await status.getByTestId('ps-shell-effect-concentration').waitFor({ state: 'hidden' })

  // 战斗格底下的小字不许伸出格子（旧的 .ps-box nowrap 曾让它不换行）
  const notesFit = async () => assert.deepEqual(await head.evaluate(el => [...el.querySelectorAll('.ps-box-note')].filter((note) => {
    const n = note.getBoundingClientRect(); const b = note.closest('.ps-box').getBoundingClientRect()
    return n.right > b.right + 0.5 || n.left < b.left - 0.5 || note.scrollWidth > note.clientWidth + 1
  }).map(note => note.textContent)), [])
  const scrollTop = () => page.locator('.trpg-content').evaluate(el => { el.scrollTop = 0 })
  const checkPartyLayout = async (narrow = false) => {
    assert(await jump.isVisible())
    await notesFit()
    assert.equal(await head.locator('[data-testid^="ps-reveal-"]').count(), 0)
    assert.equal(await head.getAttribute('data-compact'), null)
    assert(await head.getByTestId('ps-unit-origins-empty').isVisible())
    assert(await head.getByTestId('ps-trait-rows').isVisible())
    const layout = await head.evaluate(el => {
      const rect = selector => el.querySelector(selector).getBoundingClientRect().toJSON()
      return {
        top: getComputedStyle(el.querySelector('.ps-top')).display,
        mid: getComputedStyle(el.querySelector('.ps-mid')).alignItems,
        avatar: rect('.ps-portrait-col'), rest: rect('.ps-rests'), origins: rect('.ps-origin-card'),
        vitals: rect('.ps-vitals'), level: rect('.ps-level'), abilities: rect('.ps-abilities'), rows: rect('.ps-shell-rows'),
        tabs: el.nextElementSibling.getBoundingClientRect().toJSON(),
      }
    })
    assert.equal(layout.mid, 'stretch')
    assert.equal(layout.top, narrow ? 'contents' : 'grid')
    assert(layout.rest.y >= layout.avatar.y)
    assert(layout.rows.y >= layout.abilities.bottom && layout.tabs.y >= layout.rows.bottom, JSON.stringify(layout))
    assert(Math.abs(layout.rows.x - layout.vitals.x) <= 1, JSON.stringify(layout))
    if (narrow) assert(layout.vitals.y >= layout.origins.bottom && layout.level.y >= layout.vitals.bottom, JSON.stringify(layout))
    else assert(layout.origins.x >= layout.avatar.right && layout.level.x >= layout.origins.right, JSON.stringify(layout))
  }
  await scrollTop()
  await checkPartyLayout()
  await shot('02-默认窗口')
  await changeSize(300, 140)
  await scrollTop()
  await checkPartyLayout()
  await shot('01-宽屏')
  await changeSize(-690, -140)
  await win.and(page.locator('[data-layout=mid]')).waitFor()
  await dice.click()
  await tray.waitFor()
  await dice.click()
  await tray.waitFor({ state: 'hidden' })
  await scrollTop()
  await shot('03-中窗')

  await page.setViewportSize({ width: 390, height: 800 })
  await page.waitForFunction(() => document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('.trpg-window').dataset.layout === 'narrow')
  assert.deepEqual(await order(), ['首页', '人物', '骰盘', '库', '设置'])
  await scrollTop()
  await checkPartyLayout(true)
  await shot('10-队伍-窄屏原布局')
  await dice.click()
  await tray.waitFor()
  await page.waitForFunction(() => {
    const root = document.querySelector('#trpg-assistant-root').shadowRoot
    return root.querySelector('.trpg-dice').getBoundingClientRect().bottom <= root.querySelector('.trpg-tabs').getBoundingClientRect().top + 1
  })
  await dice.click()
  await tray.waitFor({ state: 'hidden' })
  assert(await storeEdit('长状态行', Array.from({ length: 5 }, (_, n) => ({
    kind: 'effectCreate', data: { name: `测试长名称效果 ${n + 1}`, duration: { rounds: 4 } },
  }))))
  const track = status.locator('.ps-shell-track')
  await track.evaluate(el => { el.scrollLeft = el.scrollWidth })
  const overflow = await track.evaluate(el => ({
    left: el.scrollLeft, widths: [el.scrollWidth, el.clientWidth],
    tops: [...el.querySelectorAll('.ps-shell-effect')].map(pill => pill.offsetTop),
  }))
  assert(overflow.left > 0 && overflow.widths[0] > overflow.widths[1] && new Set(overflow.tops).size === 1)
  await status.scrollIntoViewIfNeeded()
  await shot('05-窄屏快捷行')

  await bar.getByTestId('ps-back').click()
  await page.getByTestId('pp-tab-npc').click()
  await page.getByRole('button', { name: '新建', exact: true }).click()
  await page.getByRole('menuitem', { name: '从库里加…' }).click()
  await page.getByTestId('tp-search').fill('拟身怪')
  await page.getByTestId('tp-row').filter({ has: page.locator('.lib-name', { hasText: /^拟身怪$/ }) }).first().click()
  // 窄窗先到模板资料页，再加入。
  await page.getByTestId('tp-add').click()
  await page.getByTestId('tp-added').waitFor()
  await page.locator('.trpg-modal__close').last().click()
  await page.getByTestId('pp-row').getByRole('button', { name: /^拟身怪(?:\s+\d+)?$/ }).click()
  await head.waitFor()
  assert.match(await status.innerText(), /状态\s*无/)
  assert.match(await slots.innerText(), /法术位\s*无/)
  await status.getByTestId('ps-shell-add-status').click()
  await page.getByTestId('ps-add-condition-poisoned').click()
  await status.getByText('中毒', { exact: true }).waitFor()

  const checkMonsterLayout = async () => {
    const layout = await head.evaluate(el => {
      const bounds = el.getBoundingClientRect()
      const modules = [...el.querySelectorAll('.ps-portrait, .ps-rests, .ps-top .ps-card, .ps-mid .ps-card, .ps-shell-rows')]
      return {
        names: modules.map(module => module.getAttribute('data-testid') ?? module.className),
        portraitRatio: (() => { const box = el.querySelector('.ps-portrait').getBoundingClientRect(); return box.width / box.height })(),
        fits: modules.every(module => {
          const box = module.getBoundingClientRect()
          return box.width > 0 && box.height > 0 && box.left >= bounds.left && box.right <= bounds.right
        }),
        midAlignment: getComputedStyle(el.querySelector('.ps-mid')).alignItems,
        documentWidth: el.scrollWidth, width: el.clientWidth,
      }
    })
    assert(layout.fits && layout.documentWidth <= layout.width + 1, JSON.stringify(layout))
    assert(Math.abs(layout.portraitRatio - 0.75) < 0.03, JSON.stringify(layout))
    assert.equal(layout.midAlignment, 'stretch')
    await notesFit()
    assert(await jump.isVisible())
    assert.equal(await head.getAttribute('data-compact'), null)
    // 职业与出身默认折叠，特征在它下面，右边等级卡与左列等高（宽排时）
    const reveal = head.getByTestId('ps-reveal-origins')
    assert.equal(await reveal.getAttribute('aria-expanded'), 'false')
    assert(!(await head.getByTestId('ps-unit-origins-empty').isVisible()))
    const geo = await head.evaluate(el => {
      const r = sel => el.querySelector(sel).getBoundingClientRect().toJSON()
      return { origins: r('.ps-origin-card'), traits: r('.ps-traits-card'), level: r('.ps-level'), ident: r('.ps-units'), name: r('.ps-unit--name') }
    })
    assert(Math.abs(geo.traits.x - geo.origins.x) <= 1 && geo.traits.y >= geo.origins.bottom - 1, JSON.stringify(geo))
    if (geo.level.x >= geo.traits.right - 1) assert(Math.abs(geo.level.bottom - geo.traits.bottom) <= 2 && geo.level.height >= geo.traits.height, JSON.stringify(geo))
    await reveal.click()
    assert.equal(await reveal.getAttribute('aria-expanded'), 'true')
    assert(await head.getByTestId('ps-unit-origins-empty').isVisible())
    const open = await head.evaluate(el => ({ o: el.querySelector('.ps-origin-card').getBoundingClientRect().bottom, t: el.querySelector('.ps-traits-card').getBoundingClientRect().top }))
    assert(open.t >= open.o - 1, JSON.stringify(open))
    await reveal.click()
    assert.equal(await reveal.getAttribute('aria-expanded'), 'false')
    assert.match(await head.getByTestId('ps-level').innerText(), /挑战等级/)
    for (const id of ['ps-short-rest', 'ps-long-rest', 'ps-hd', 'ps-unit-traits', 'ps-ac', 'ps-init', 'ps-abilities']) {
      assert(await head.getByTestId(id).isVisible(), id)
    }
  }
  const monsterRow = page.getByTestId('pp-row').filter({ has: page.getByRole('button', { name: /^拟身怪(?:\s+\d+)?$/ }) })
  const moveMonster = async (label, tab) => {
    await bar.getByTestId('ps-back').click()
    await monsterRow.getByRole('button', { name: /更多/ }).click()
    await page.getByRole('menuitem', { name: `移到${label}`, exact: true }).click()
    await page.getByTestId(`pp-tab-${tab}`).click()
    await monsterRow.locator('.pp-name-open').click()
    await head.waitFor()
  }
  await scrollTop()
  await checkMonsterLayout()
  await shot('06-NPC-窄屏')
  await resizeTo(960, 640)
  await checkMonsterLayout()
  await shot('07-NPC-默认窗口')
  await scrollTop()
  const mid = () => head.evaluate(el => ['.ps-vitals', '.ps-combat', '.ps-abilities'].map(sel => { const b = el.querySelector(sel).getBoundingClientRect(); return [Math.round(b.x - el.getBoundingClientRect().x), Math.round(b.width), Math.round(b.height)] }))
  const npcMid = await mid()
  await moveMonster('敌人', 'enemy')
  await checkMonsterLayout()
  await page.getByTestId('ps-tab-spell').click()
  await scrollTop()
  await jump.click()
  assert.equal(await focus(), 'ps-tab-spell')
  assert(Math.abs((await tabs.boundingBox()).y - ((await bar.boundingBox()).y + (await bar.boundingBox()).height)) <= 1)
  assert((await jump.boundingBox()).x < (await bar.getByTestId('ps-undo').boundingBox()).x)
  assert(await jump.locator('svg').count())
  await shot('04-跳到当前分页')
  await page.getByTestId('ps-tab-action').click()
  await scrollTop()
  await resizeTo(1260, 800)
  await checkMonsterLayout()
  await shot('08-敌人-宽屏')
  await moveMonster('队伍', 'party')
  await resizeTo(960, 640)
  await scrollTop()
  await checkPartyLayout()
  assert.deepEqual(await mid(), npcMid)
  assert.match(await head.getByTestId('ps-level').innerText(), /挑战等级/)
  assert.match(await head.getByTestId('ps-hd').innerText(), /9\/9/)
  await head.getByTestId('ps-hd').click()
  await modal.getByRole('button', { name: '关闭' }).click()
  await scrollTop()
  await shot('09-队伍-怪物卡')
  console.log(`p6-r-shell-rows ${engineName} PASS`)
} finally {
  await context?.close()
  server.close()
}
