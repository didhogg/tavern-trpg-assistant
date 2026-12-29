// 第 3 批走查；E2E_DIST 必须是绝对路径。只使用 e2e 底座的副本。
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { isAbsolute, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { E2E_PORT, engines, freshFromBase, knownError } from '../../tests/e2e/library/chain-common.mjs'
import { startStatic } from '../../tests/e2e/library/static.mjs'
import { answerImport } from '../../tests/e2e/library/ask-helper.mjs'

const engine = process.argv[2] ?? 'webkit'
const [, browser, launch] = engines.find(([id]) => id === engine) ?? []
assert(browser, `未知浏览器：${engine}`)
assert(isAbsolute(process.env.E2E_DIST ?? ''), 'E2E_DIST 要写中间构建的绝对路径')
try {
  const busy = execFileSync('lsof', ['-i', `:${E2E_PORT}`], { encoding: 'utf8' })
  throw Error(`共用端口被占用，请等空闲：\n${busy}`)
} catch (error) { if (error.status !== 1 || error.stderr?.length || error.stdout?.length) throw error }
// The repository ships playwright-core (not the test runner); retry DOM assertions like its other e2e scripts.
const expect = (locator, invert = false) => {
  const check = async (get, ok, label) => {
    let actual
    for (const until = Date.now() + 6500; Date.now() < until; await delay(80)) {
      actual = await get()
      if (ok(actual) !== invert) return
    }
    assert.fail(`${locator}: ${invert ? '不应 ' : ''}${label}；实际 ${JSON.stringify(actual)}`)
  }
  return {
    get not() { return expect(locator, !invert) },
    toContainText: text => check(() => locator.allTextContents(), xs => xs.some(x => x.replace(/\s+/g, ' ').includes(text)), `包含 ${text}`),
    toHaveCount: count => check(() => locator.count(), n => n === count, `有 ${count} 行`),
    toHaveValue: value => check(() => locator.inputValue({ timeout: 1000 }), v => v === value, `值为 ${value}`),
    toHaveAttribute: (key, value) => check(() => locator.getAttribute(key, { timeout: 1000 }), v => v === value, `${key}=${value}`),
    toBeDisabled: () => check(() => locator.isDisabled({ timeout: 1000 }), Boolean, '禁用'),
    toBeEnabled: () => check(() => locator.isEnabled({ timeout: 1000 }), Boolean, '可用'),
    toBeEmpty: () => check(() => locator.textContent({ timeout: 1000 }), t => !t.trim(), '为空'),
    toBeInViewport: () => check(() => locator.evaluate(el => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth }), Boolean, '在视口内'),
  }
}
const shots = resolve('work/p6-polish/shots3')
await mkdir(shots, { recursive: true })
const { server, url } = await startStatic({ port: E2E_PORT, distDir: process.env.E2E_DIST })
const timer = setTimeout(() => { console.error('走查超时'); process.exit(2) }, 240_000)
let context
try {
  context = await browser.launchPersistentContext(freshFromBase(engine, 'p6-polish3'), { ...launch, reducedMotion: 'reduce', viewport: { width: 1480, height: 950 } })
  const page = await context.newPage()
  page.setDefaultTimeout(7000)
  const errors = []
  page.on('pageerror', e => { if (!knownError(e.message)) errors.push(e.message) })
  const P = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
  const get = (source, arg) => page.evaluate(`(async (arg) => { const p = ${P}, person = p._s.get('person'), camp = p._s.get('campaign'), roster = p._s.get('people'), be = p._s.get('app').svc().backend; return (${source}) })(${JSON.stringify(arg)})`)
  const wait = (source, arg) => page.waitForFunction(`(arg => { const p = ${P}, person = p._s.get('person'), camp = p._s.get('campaign'); return (${source}) })(${JSON.stringify(arg)})`, undefined, { timeout: 8000 })
  const id = k => page.getByTestId(k)
  const openBag = async name => {
    await page.getByRole('button', { name, exact: true }).click()
    // 先等人物读完：刚打开时页面高度还在变，马上点会点空
    await wait('person.sheet?.name === arg && !!person.glossary && !person.loading', name); await delay(300)
    await id('ps-tab-bag').click(); await id('ps-bag').waitFor()
  }
  const active = () => page.locator('.trpg-modal:visible .trpg-modal__page:not(.is-under)').last()
  const button = name => active().getByRole('button', { name, exact: true })
  const fields = key => active().getByTestId(`coin-input-${key}`)
  const tab = name => button(name).click()
  const open = async () => { await id('ps-coin-manage').click(); await fields('gp').waitFor() }
  const cancel = () => button('取消').click()
  const confirmCash = () => active().getByTestId('coin-confirm').click()
  const balance = async (gp, sp) => wait(`person.sheet?.system?.currency?.gp === arg[0] && person.sheet?.system?.currency?.sp === arg[1]`, [gp, sp])
  const writeCoins = async entries => {
    assert.equal(await get(`person.edit('走查备钱', Object.entries(arg).map(([k,v]) => ({ kind: 'set', path: 'system.currency.' + k, value: v })))`, entries), true)
  }
  const rev = () => get('be.people.rev(camp.owner.ownerKey)')
  const saveActors = () => get(`camp.workspace.data.kernel.actors.map(a => ({ id: a.id, gp: (a.doc?.system?.currency ?? a.state?.actor?.system?.currency)?.gp ?? 0 }))`)
  const shot = async name => {
    await get(`(() => { const t = p._s.get('toast'); [...(t?.toasts ?? [])].forEach(x => t.dismiss(x.id)) })()`)
    await page.locator('.trpg-toast').first().waitFor({ state: 'hidden' })
    await page.screenshot({ path: `${shots}/${engine}-${name}.png` })
  }
  const picker = () => active().getByTestId('pick-purses')
  const openPick = async () => { await active().getByTestId('coin-pick-open').click(); await picker().waitFor() }
  const group = name => picker().locator('[data-kind="group"]').filter({ has: page.locator('.tv-name', { hasText: new RegExp(`^${name}$`) }) })
  const pickRow = name => picker().locator('[data-kind="wallet"]').filter({ has: page.locator('.tv-name', { hasText: new RegExp(`^${name}$`) }) })
  const donePick = () => picker().getByTestId('pick-done').click()
  const wallet = async (label, text) => {
    await active().getByRole('combobox', { name: label, exact: true }).click()
    await page.getByRole('option', { name: text, exact: true }).click()
  }
  const steps = process.env.COIN_STEPS?.split(',')
  const run = async (n, fn) => { if (steps ? !steps.includes(String(n)) : engine === 'chrome' && ![1, 5, 6, 8].includes(n)) return; await fn(); console.log(`${engine} ${n}: OK`) }

  await page.goto(url)
  await page.waitForFunction(`!!(${P})._s.get('app')?.booted`, undefined, { timeout: 35_000 })
  if (!(await page.locator('.trpg-window').isVisible())) await page.locator('.trpg-ball').click()
  await get(`camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '钱币走查副本', codeSet: 'cn' }))`)
  const navPeople = page.locator('.trpg-window nav button[title="人物"]').or(page.locator('.trpg-tabs').getByRole('button', { name: '人物', exact: true }))
  try { await navPeople.click() }
  catch (error) { console.error(await get(`({ rule: camp.workspace?.ruleId, kernel: !!camp.workspace?.data?.kernel, open: p._s.get('ui')?.windowOpen, nav: [...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('nav button')].map(b => [b.title, b.textContent.trim()]) })`)); throw error }
  const party = []
  for (const [name, category] of [['爱丽丝', 'party'], ['巴尔德', 'party'], ['盖尔', 'party'], ['莉亚', 'party'], ['铁匠', 'npc'], ['木匠', 'npc'], ['铁卫', 'enemy'], ['守卫', 'enemy']]) {
    const actorId = await get('roster.addBlank(arg[0], arg[1])', [name, category]); assert.ok(actorId, name)
    if (category === 'party') party.push(actorId)
  }
  await openBag('爱丽丝')
  assert.equal(await get(`person.create('走查背包', [{ name: '试用钱袋', type: 'container', system: { quantity: 1 } }])`), true)

  await run(1, async () => {
    await writeCoins({ gp: 106 }); await open()
    await fields('sp').fill('18'); await expect(id('coin-result')).toContainText('拆开 2 枚金币，找回 2 枚银币')
    await expect(id('coin-result')).toContainText('104 金币 GP · 2 银币 SP')
    await shot('01-支出找零')
    await fields('sp').press('Enter'); await balance(104, 2)
    await page.locator('.trpg-toast').filter({ hasText: '爱丽丝支出 18 银币' }).last().getByRole('button', { name: '撤销' }).click(); await balance(106, 0)
  })
  await run(2, async () => {
    await writeCoins({ gp: 106, sp: 0 }); await open(); const n = await rev()
    await fields('gp').fill('109'); await fields('sp').fill('2')
    await expect(id('coin-result')).toContainText('还差 3 金币 GP · 2 银币 SP')
    await expect(id('coin-confirm')).toBeDisabled(); await expect(fields('gp')).toHaveValue('109'); assert.equal(await rev(), n)
    await fields('gp').fill('1.5'); await expect(fields('gp')).toHaveAttribute('aria-invalid', 'true'); await expect(active()).toContainText('只能填整数')
    await cancel(); assert.equal(await rev(), n)
  })
  await run(3, async () => {
    await open(); await tab('收入'); await fields('gp').fill('12345'); await confirmCash(); await balance(12451, 0)
    await open(); await wallet('钱包', '试用钱袋'); await tab('收入'); await fields('sp').fill('12345'); await confirmCash()
    await open(); await wallet('钱包', '试用钱袋'); await expect(active()).toContainText('现有 12345'); await fields('sp').fill('10'); await confirmCash()
    await open(); await wallet('钱包', '试用钱袋'); await expect(active()).toContainText('现有 12335'); await cancel()
  })
  await run(4, async () => {
    await writeCoins({ pp: 0, gp: 106, ep: 0, sp: 25, cp: 4 }); await open(); await tab('换算')
    await expect(id('coin-result')).toContainText('10 铂金币 PP · 8 金币 GP · 1 银金币 EP · 4 铜币 CP')
    await shot('04-换算预览'); await id('currency-convert').click()
    await wait('person.sheet?.system?.currency?.ep === 1 && person.sheet?.system?.currency?.pp === 10')
    await open(); await tab('换算'); await expect(id('coin-result')).toContainText('已经是最少枚数了'); await expect(id('currency-convert')).toBeDisabled(); await cancel()
  })
  await run(5, async () => {
    await open(); await tab('转账'); const before = await rev(); await openPick()
    await expect(group('队伍')).toHaveAttribute('aria-expanded', 'true'); await expect(group('NPC')).toHaveAttribute('aria-expanded', 'false')
    await expect(pickRow('爱丽丝')).toHaveCount(0)
    await group('NPC').getByTestId('group-check').click(); await expect(picker().getByTestId('pick-count')).toContainText('2')
    await picker().getByTestId('pick-purses-search').fill('铁卫'); await expect(group('敌人')).toHaveAttribute('aria-expanded', 'true')
    await group('敌人').getByTestId('group-check').click(); await expect(picker().getByTestId('pick-count')).toContainText('3')
    await picker().getByTestId('pick-purses-search-clear').click(); await expect(group('敌人')).toHaveAttribute('aria-expanded', 'false'); await expect(picker().getByTestId('pick-count')).toContainText('3')
    await expect(group('敌人')).toContainText('1/2')
    await shot('05-选择收款人'); await picker().getByTestId('pick-cancel').click(); await expect(id('coin-recipients')).toBeEmpty()
    await openPick(); await pickRow('巴尔德').click(); await donePick(); await expect(id('coin-recipients')).toContainText('巴尔德')
    await openPick(); await expect(picker().getByTestId('pick-count')).toContainText('1'); await pickRow('盖尔').click(); await picker().getByTestId('pick-purses-search').press('Escape')
    await expect(id('coin-recipients')).not.toContainText('盖尔'); await cancel(); assert.equal(await rev(), before)
  })
  await run(6, async () => {
    await writeCoins({ gp: 106, pp: 0, ep: 0, sp: 0, cp: 0 }); await open(); await tab('转账'); await openPick()
    for (const name of ['巴尔德', '莉亚', '盖尔']) await pickRow(name).click()
    await donePick(); await fields('gp').fill('100'); await expect(id('coin-transfer-result')).toContainText('0 → 34 金币 GP'); await expect(active()).toContainText('盖尔多得 1 金币')
    await shot('06-三人分账'); const n = await rev(); await confirmCash(); await balance(6, 0); assert.equal(await rev(), n + 1)
    const amounts = async () => { const rows = await saveActors(); return party.map(a => rows.find(r => r.id === a)?.gp) }
    assert.deepEqual(await amounts(), [6, 33, 34, 33])
    await id('ps-undo').click(); await balance(106, 0); assert.deepEqual(await amounts(), [106, 0, 0, 0])
    await id('ps-redo').click(); await balance(6, 0); assert.deepEqual(await amounts(), [6, 33, 34, 33])
    for (const [name, gp] of [['巴尔德', 33], ['盖尔', 34], ['莉亚', 33], ['爱丽丝', 6]]) {
      await id('ps-back').click(); await openBag(name)
      await expect(id('ps-bag-top').getByRole('textbox', { name: '金币 GP', exact: true })).toHaveValue(String(gp))
    }
  })
  await run(7, async () => {
    await writeCoins({ gp: 106, sp: 0 }); await open(); await tab('转账'); await openPick(); await group('我的容器').click(); await pickRow('试用钱袋').click(); await donePick()
    await fields('gp').fill('4'); await confirmCash(); await balance(102, 0)
    await open(); await tab('转账'); await wallet('从', '爱丽丝 · 试用钱袋'); await openPick(); await pickRow('爱丽丝').click(); await donePick()
    await fields('gp').fill('4'); await confirmCash(); await balance(106, 0)
    await open(); await tab('转账'); await openPick(); await pickRow('巴尔德').click(); await pickRow('盖尔').click(); await donePick(); await fields('gp').fill('100')
    await active().getByText('给每人 100 金币', { exact: true }).click(); await expect(active()).toContainText('金币不够：要 200，现有 106'); await expect(id('coin-confirm')).toBeDisabled()
    await active().getByText('一共给 100 金币，2 人分', { exact: true }).click(); await expect(id('coin-confirm')).toBeEnabled(); await cancel()
  })
  await run(8, async () => {
    await writeCoins({ pp: 12345, gp: 23456, ep: 34567, sp: 45678, cp: 56789 })
    for (const width of engine === 'webkit' ? [1480, 1100, 440, 390] : [440, 390]) {
      await page.setViewportSize({ width, height: 850 })
      await page.waitForFunction(w => innerWidth === w, width)
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      const layout = await id('ps-bag-top').evaluate(el => {
        const line = el.querySelector('.ps-top-coins').getBoundingClientRect(), next = el.querySelector('.ps-top-load').getBoundingClientRect()
        const boxes = [...el.querySelectorAll('.ps-coin input, .ps-coin-manage')].map(n => n.getBoundingClientRect())
        return { viewport: innerWidth, window: el.closest('.trpg-window')?.getBoundingClientRect().width, bag: el.getBoundingClientRect().width, rows: el.querySelectorAll('.ps-top-row').length, fit: boxes.every(b => b.left >= line.left - 1 && b.right <= line.right + 1 && b.bottom <= next.top), widths: boxes.slice(0, 5).map(b => b.width) }
      })
      assert.equal(layout.rows, 2); assert.ok(layout.fit && layout.widths.length === 5 && layout.widths.every(w => w >= 35), JSON.stringify(layout))
      assert.deepEqual(await id('ps-bag-top').locator('.ps-coin input').evaluateAll(inputs => inputs.map(input => input.value)), ['12345', '23456', '34567', '45678', '56789'])
      if (width > 440) continue
      if (engine === 'webkit' && width === 440) {
        await id('ps-bag-top').scrollIntoViewIfNeeded()
        await expect(id('ps-bag-top')).toBeInViewport()
        await shot('08-440-背包两行')
      }
      await open(); await fields('gp').fill('10001'); await expect(id('coin-confirm')).toBeEnabled(); await expect(id('coin-confirm')).toBeInViewport()
      if (engine === 'webkit' && width === 440) await shot('08-440-五位数')
      await tab('转账'); await openPick(); await expect(picker().getByTestId('pick-done')).toBeInViewport(); await pickRow('巴尔德').click(); await donePick()
      await expect(id('coin-transfer-result')).toContainText('23456 → 13455 金币 GP')
      await get('(camp.readOnly = true)'); await expect(id('coin-confirm')).toBeDisabled(); await expect(active()).toContainText('只能查看'); await expect(id('coin-confirm')).toBeInViewport()
      if (width === 390) await shot('08-390-只读转账')
      await get('(camp.readOnly = false)'); await cancel()
    }
  })
  await run(9, async () => {
    await page.setViewportSize({ width: 1480, height: 900 })
    const xp = await get(`person.awardExperienceTo(arg, 7, true)`, party.slice(0, 2)); assert.equal(xp, true)
    await wait('person.sheet?.system?.details?.xp?.value === 7')
    await id('ps-new-item').click(); await id('new-name').fill('银钥匙')
    await id('new-more').locator('summary').click(); await expect(id('new-more')).toContainText('价格（金币 GP）')
    await id('new-price').fill('12'); await id('new-add').click()
    await wait(`person.sheet?.items?.some(i => i.name === '银钥匙')`)
    const item = id('ps-bag-table').getByTestId('ps-row').filter({ hasText: '银钥匙' })
    await expect(item.locator('[data-col="price"]')).toContainText('12 金币 GP')
    await item.getByTestId('ps-row-expand').click(); await expect(item.getByTestId('ps-facts')).toContainText('价格 12 金币 GP')

    await id('ps-origins-edit').click(); await id('origins-dialog').getByTestId('ps-build-add-class').click()
    await id('ip-search').fill('德鲁伊'); await id('ip-row').filter({ hasText: '德鲁伊' }).first().click(); await id('ip-add').click()
    await id('prep-level-1').click(); await id('prep-level-next').click(); await id('import-ask').waitFor()
    let sawEquipment = false
    const log = await answerImport(page, { level: '1', onStep: async () => {
      const equip = page.locator('.ask-equip')
      if (!(await equip.count())) return
      const gold = equip.getByRole('button', { name: /^改拿起始金币 GP/ })
      await gold.click(); await expect(id('ask-gold')).toHaveAttribute('aria-label', '起始金币 GP数量')
      await equip.getByRole('button', { name: '标准起始装备', exact: true }).click()
      sawEquipment = true
    } })
    assert.ok(sawEquipment && log.at(-1)?.done, JSON.stringify(log))
  })
  assert.deepEqual(errors, [])
} finally {
  clearTimeout(timer)
  await context?.close()
  await new Promise(resolve => server.close(resolve))
}
