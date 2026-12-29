// P6-polish 第 5 批走查（交给…）：真实点击。WebKit 走全程，Chrome 只走 ①。
// 运行：E2E_DIST=/abs/path node work/p6-polish/walk5.mjs [webkit|chrome]
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { isAbsolute, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { E2E_PORT, engines, freshFromBase, knownError } from '../../tests/e2e/library/chain-common.mjs'
import { startStatic } from '../../tests/e2e/library/static.mjs'

const engine = process.argv[2] ?? 'webkit'
const [, browser, launch] = engines.find(([id]) => id === engine) ?? []
assert(browser, `未知浏览器：${engine}`)
assert(isAbsolute(process.env.E2E_DIST ?? ''), 'E2E_DIST 要写中间构建的绝对路径')
try {
  const busy = execFileSync('lsof', ['-i', `:${E2E_PORT}`], { encoding: 'utf8' })
  throw Error(`共用端口被占用，请等空闲：\n${busy}`)
} catch (error) { if (error.status !== 1 || error.stderr?.length || error.stdout?.length) throw error }
const shots = resolve('work/p6-polish/shots5')
await mkdir(shots, { recursive: true })
const { server, url } = await startStatic({ port: E2E_PORT, distDir: process.env.E2E_DIST })
const timer = setTimeout(() => { console.error('走查超时'); process.exit(2) }, 300_000)
let context
const errors = []
try {
  context = await browser.launchPersistentContext(freshFromBase(engine, `p6-polish5-${engine}`), { ...launch, reducedMotion: 'reduce', viewport: { width: 1480, height: 950 } })
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('pageerror', e => { if (!knownError(e.message)) errors.push(e.message) })
  const P = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
  const get = (source, arg) => page.evaluate(`(async (arg) => { const p = ${P}, person = p._s.get('person'), camp = p._s.get('campaign'), roster = p._s.get('people'), be = p._s.get('app').svc().backend; return (${source}) })(${JSON.stringify(arg)})`)
  const wait = (source, arg, timeout = 12_000) => page.waitForFunction(`(arg => { const p = ${P}, person = p._s.get('person'), camp = p._s.get('campaign'); return (${source}) })(${JSON.stringify(arg)})`, undefined, { timeout })
  const id = k => page.getByTestId(k)
  const waitStore = (js, timeout = 20_000) => page.waitForFunction(`(() => { const p = ${P}; const person = p._s.get('person'); return (${js}) })()`, undefined, { timeout })
  const clearToasts = () => page.evaluate(`(() => { const p = ${P}; const t = p._s.get('toast'); [...(t?.toasts ?? [])].forEach(x => t.dismiss(x.id)) })()`)
  // 截图只留 WebKit 全程的 12 张（Chrome 只跑 ① 验功能，不另存图）
  const shot = async name => { if (engine !== 'webkit') return; await delay(250); await page.screenshot({ path: `${shots}/${engine}-${name}.png` }) }
  const modal = () => page.locator('.trpg-modal:visible .trpg-modal__page:not(.is-under)').last()
  const scrollBagTo = async label => {
    await page.evaluate(label => {
      const root = document.querySelector('#trpg-assistant-root').shadowRoot
      const sc = root.querySelector('[data-testid=ps-bag]')?.closest('.trpg-content')
      const table = root.querySelector('[data-testid=ps-bag-table]')
      const target = label ? [...(table?.querySelectorAll('.dt-grp') ?? [])].find(g => g.querySelector('.dt-fold b')?.textContent?.trim() === label) : table
      if (!sc || !target) return
      const top = sc.scrollTop + target.getBoundingClientRect().top - sc.getBoundingClientRect().top - 90
      sc.scrollTo({ top: Math.max(0, top), behavior: 'auto' })
    }, label)
    await delay(180)
  }
  const setGrouping = async label => {
    await id('ps-bag-bar').getByRole('button', { name: '分组方式' }).click(); await delay(180)
    await page.getByRole('menuitem', { name: label, exact: true }).click(); await delay(350)
  }
  const openBag = async (name, category = 'party') => {
    await id(`pp-tab-${category}`).click(); await delay(250)
    await page.getByRole('button', { name, exact: true }).click()
    await wait('person.sheet?.name === arg && !!person.glossary && !person.loading', name)
    await delay(300)
    await id('ps-tab-bag').click(); await id('ps-bag').waitFor()
  }
  const backToList = async () => { await id('ps-back').click(); await id('pp-row').first().waitFor(); await delay(250) }
  const rowBy = itemId => page.locator(`[data-testid=ps-bag-table] li[data-testid=ps-row][data-id="${itemId}"]`).first()
  const itemId = name => get(`person.sheet.items.find(i => i.name === arg)?.id ?? null`, name)
  const openRowMenu = async itemIdValue => {
    const r = rowBy(itemIdValue); await r.scrollIntoViewIfNeeded(); await delay(120)
    await r.getByRole('button', { name: /更多操作/ }).click(); await delay(220)
  }
  const menuItems = () => page.locator('.trpg-dropdown [role=menuitem]').allInnerTexts()
  const clickMenu = async label => {
    const it = page.locator('.trpg-dropdown [role=menuitem]').filter({ hasText: label }).first()
    await it.waitFor(); await it.click(); await delay(250)
  }
  const modalGive = () => modal().getByTestId('give-page')
  const giveRow = name => modalGive().locator('[data-testid=give-pick-tree] [data-kind=actor]').filter({ has: page.locator('.tv-name', { hasText: new RegExp(`^${name}$`) }) }).first()
  const pickActor = async name => { const r = giveRow(name); await r.waitFor(); await r.click(); await delay(250) }
  const setQty = async n => {
    const input = modalGive().locator('input[aria-label="给几个"]')
    await input.waitFor(); await input.fill(String(n)); await input.press('Tab'); await delay(350)
  }
  const confirmGive = async () => {
    const btn = modalGive().getByTestId('give-confirm'); await btn.waitFor()
    for (let i = 0; i < 60 && await btn.isDisabled(); i++) await delay(100)
    assert.equal(await btn.isDisabled(), false, '确认按钮应可用')
    await btn.click()
    await page.locator('[data-testid=give-page]').waitFor({ state: 'hidden', timeout: 15_000 })
    await delay(350)
  }
  const toast = text => page.locator('.trpg-toast').filter({ hasText: text }).last()
  const savedItemRows = actorId => get(`(() => { const k = camp.workspace.data.kernel; const a = k.actors.find(x => x.id === arg); const base = k.bases?.[arg]; const doc = a?.doc ?? base; const items = doc?.items ?? []; return items.map(i => ({ id: i._id ?? i.id, name: i.name, qty: i.system?.quantity ?? 1 })) })()`, actorId)
  const run = async (n, fn) => {
    const only = process.env.STEPS?.split(',')
    if (only ? !only.includes(String(n)) : engine === 'chrome' && n !== 1) return
    await fn(); console.log(`${engine} ${n}: OK`)
  }

  await page.goto(url)
  await page.waitForFunction(`!!(${P})._s.get('app')?.booted`, undefined, { timeout: 40_000 })
  if (!(await page.locator('.trpg-window').isVisible())) await page.locator('.trpg-ball').click()
  await get(`camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '交给走查副本', codeSet: 'cn' }))`)
  await page.locator('.trpg-window nav button[title="人物"]').or(page.locator('.trpg-tabs').getByRole('button', { name: '人物', exact: true })).click()
  const ids = {}
  for (const [name, category] of [['爱丽丝', 'party'], ['邦妮', 'party'], ['铁匠', 'npc'], ['铁卫', 'enemy']]) {
    const actorId = await get('roster.addBlank(arg[0], arg[1])', [name, category]); assert.ok(actorId, name); ids[name] = actorId
  }
  await openBag('爱丽丝')
  // 走查物品：药水 5 瓶；三件多选；装着东西和钱的次元袋（套小皮袋）；有笔记的长剑
  assert.equal(await get(`person.create('走查药水', [
    { name: '治疗药水', type: 'consumable', system: { type: { value: 'potion' }, quantity: 5, weight: { value: 0.5, units: 'lb' }, price: { value: 50, denomination: 'gp' }, properties: ['mgc'] } },
    { name: '麻绳', type: 'tool', system: { type: { value: 'rope' }, quantity: 1, weight: { value: 5, units: 'lb' }, price: { value: 1, denomination: 'gp' } } },
    { name: '红宝石', type: 'loot', system: { type: { value: 'gem' }, quantity: 1, weight: { value: 0, units: 'lb' }, price: { value: 50, denomination: 'gp' } } },
    { name: '三息戒', type: 'equipment', system: { type: { value: 'ring' }, quantity: 1, weight: { value: 0, units: 'lb' }, price: { value: 50, denomination: 'gp' }, attunement: 'required', uses: { max: 3, spent: 1, recovery: [] } } },
    { name: '次元袋', type: 'container', system: { quantity: 1, weight: { value: 5, units: 'lb' }, price: { value: 100, denomination: 'gp' }, capacity: { weight: { value: 500, units: 'lb' } } } },
    { name: '小皮袋', type: 'container', system: { quantity: 1, weight: { value: 0.5, units: 'lb' }, capacity: { weight: { value: 20, units: 'lb' } } } },
    { name: '蓝宝石', type: 'loot', system: { type: { value: 'gem' }, quantity: 1, weight: { value: 0.1, units: 'lb' } } },
    { name: '火把', type: 'loot', system: { type: { value: 'material' }, quantity: 1, weight: { value: 1, units: 'lb' } } },
    { name: '祖传长剑 +1', type: 'weapon', system: { type: { value: 'martialM', baseItem: 'longsword' }, quantity: 1, weight: { value: 3, units: 'lb' }, price: { value: 15, denomination: 'gp' }, properties: ['mgc'], attunement: 'required', uses: { max: 3, spent: 1, recovery: [] }, damage: { base: { number: 1, denomination: 8, bonus: '4', types: ['slashing'] } } } }
  ])`), true)
  await waitStore(`person.sheet?.items?.length >= 9`)
  const potionId = await itemId('治疗药水'), ropeId = await itemId('麻绳'), gemId = await itemId('红宝石'), ringId = await itemId('三息戒')
  const bagId = await itemId('次元袋'), pouchId = await itemId('小皮袋'), sapphireId = await itemId('蓝宝石'), torchId = await itemId('火把'), swordId = await itemId('祖传长剑 +1')
  assert.ok(potionId && ropeId && gemId && ringId && bagId && pouchId && sapphireId && torchId && swordId)
  // 次元袋里：蓝宝石 + 小皮袋（里面火把）；袋里 12 金币；给装备 / 同调看提示
  assert.equal(await get(`person.edit('走查次元袋', [
    { kind: 'item', itemId: arg[0], path: 'system.container', value: arg[2] },
    { kind: 'item', itemId: arg[1], path: 'system.container', value: arg[2] },
    { kind: 'item', itemId: arg[3], path: 'system.container', value: arg[1] },
    { kind: 'item', itemId: arg[2], path: 'system.equipped', value: true },
    { kind: 'item', itemId: arg[2], path: 'system.properties', value: ['mgc'] },
    { kind: 'item', itemId: arg[2], path: 'system.attunement', value: 'required' },
    { kind: 'item', itemId: arg[2], path: 'system.attuned', value: true },
    { kind: 'item', itemId: arg[2], path: 'system.currency.gp', value: 12 }
  ])`, [sapphireId, pouchId, bagId, torchId, swordId]), true)
  await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(bagId)})?.system?.currency?.gp === 12`)
  await delay(400)

  // 敌人卡上的弯刀（第 ④ 步用）
  await backToList()
  await openBag('铁卫', 'enemy')
  assert.equal(await get(`person.create('走查敌人武器', [{ name: '敌人的弯刀', type: 'weapon', system: { type: { value: 'martialM', baseItem: 'scimitar' }, quantity: 1, weight: { value: 3, units: 'lb' }, damage: { base: { number: 1, denomination: 6, bonus: '2', types: ['slashing'] } } } }])`), true)
  await waitStore(`person.sheet?.items?.some(i => i.name === '敌人的弯刀')`)
  await delay(300)
  await backToList()

  await run(1, async () => {
    await clearToasts()
    await openBag('爱丽丝')
    await openRowMenu(potionId)
    const menu = await menuItems()
    assert.ok(menu.some(x => /放到哪个容器/.test(x)) && menu.some(x => /交给…/.test(x)), `菜单应有交给…：${JSON.stringify(menu)}`)
    const pi = menu.findIndex(x => /放到哪个容器/.test(x)), gi = menu.findIndex(x => /交给…/.test(x))
    assert.equal(gi, pi + 1, '交给…应在放到哪个容器…下面')
    await clickMenu(/^交给…/)
    await modalGive().waitFor()
    await pickActor('邦妮')
    await setQty(2)
    await modalGive().locator('[data-testid=give-result][aria-busy=false]').waitFor()
    const res = await modalGive().locator('[data-testid=give-result][aria-busy=false]').innerText()
    assert.match(res, /爱丽丝\s*5\s*→\s*3/, `原主人数量变化：${res}`)
    assert.match(res, /邦妮\s*0\s*→\s*2/, `新主人数量变化：${res}`)
    await modalGive().getByTestId('give-weight').waitFor()
    await shot('01-弹窗给2瓶')
    await confirmGive()
    await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(potionId)})?.system?.quantity === 3`, 15_000)
    assert.match(await toast('已把 2 瓶治疗药水交给邦妮').innerText(), /撤销/, '成功提示应带撤销')
    const bRows = await savedItemRows(ids['邦妮'])
    assert.equal(bRows.find(r => r.name === '治疗药水')?.qty, 2, `邦妮那边应有 2 瓶：${JSON.stringify(bRows)}`)
    // 看两边：爱丽丝这边 3 瓶
    await rowBy(potionId).waitFor(); assert.match((await rowBy(potionId).innerText()).replace(/\s+/g, ' '), /治疗药水/)
    await shot('02-爱丽丝剩3瓶')
    await toast('已把 2 瓶治疗药水交给邦妮').getByRole('button', { name: '撤销' }).click()
    await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(potionId)})?.system?.quantity === 5`, 15_000)
    const backRows = await savedItemRows(ids['邦妮'])
    assert.equal(backRows.find(r => r.name === '治疗药水'), undefined, `撤销后邦妮那边不该有：${JSON.stringify(backRows)}`)
    await clearToasts()
    // 再打开对方的人物卡看
    await backToList()
    await openBag('邦妮')
    await id('ps-bag').waitFor(); await delay(350)
    assert.equal(await get(`person.sheet?.items?.some(i => i.name === '治疗药水') ?? false`), false, '撤销后邦妮背包里没有药水')
    await shot('03-撤销后邦妮卡')
    await backToList()
  })

  await run(2, async () => {
    await openBag('爱丽丝')
    await id('ps-bag-select').click(); await delay(250)
    for (const rid of [ropeId, gemId, ringId]) { await rowBy(rid).getByTestId('ps-row-pick').click(); await delay(80) }
    assert.match(await id('sel-count').innerText(), /已选 3 件/)
    await id('sel-give').click()
    await modalGive().waitFor()
    const items = await modalGive().getByTestId('give-items').innerText()
    assert.match(items, /麻绳/); assert.match(items, /红宝石/); assert.match(items, /三息戒/)
    assert.equal(await modalGive().locator('input[aria-label="给几个"]').count(), 0, '多件时不出给几个')
    // 搜人物：只留铁匠
    await shot('04a-还没选人')
    await modalGive().getByTestId('give-pick-search').fill('铁匠'); await delay(300)
    await pickActor('铁匠')
    await modalGive().locator('[data-testid=give-result][aria-busy=false]').waitFor(); await shot('04b-三件弹窗')
    await confirmGive()
    await waitStore(`!person.sheet?.items?.some(i => i.id === ${JSON.stringify(ropeId)} || i.id === ${JSON.stringify(gemId)} || i.id === ${JSON.stringify(ringId)})`, 15_000)
    assert.equal(await id('sel-bar').count(), 0, '交完应退出选择模式、清掉勾选')
    assert.match(await toast('已把 3 件物品交给铁匠').innerText(), /撤销/)
    await clearToasts()
    await backToList()
    await openBag('铁匠', 'npc')
    await delay(400)
    const names = await get(`person.sheet.items.map(i => i.name)`)
    for (const n of ['麻绳', '红宝石', '三息戒']) assert.ok(names.includes(n), `铁匠背包应有${n}：${JSON.stringify(names)}`)
    await setGrouping('不分组'); await scrollBagTo(null); await delay(200)
    await shot('04-多选三件给NPC')
    await setGrouping('按类型分组')
    await backToList()
  })

  await run(3, async () => {
    await openBag('爱丽丝')
    await openRowMenu(bagId)
    await clickMenu(/^交给…/)
    await modalGive().waitFor()
    await pickActor('邦妮')
    await modalGive().locator('[data-testid=give-result][aria-busy=false]').waitFor()
    const warn = await modalGive().getByTestId('give-warnings').innerText()
    assert.match(warn, /卸下/, `应提醒卸下：${warn}`)
    assert.match(warn, /解除同调/, `应提醒解除同调：${warn}`)
    const inside = await modalGive().getByTestId('give-items').innerText(); assert.match(inside, /连里面 3 件东西和钱币一起给/, `应提醒带着东西和钱：${inside}`)
    await shot('05-次元袋弹窗')
    await confirmGive()
    await waitStore(`!person.sheet?.items?.some(i => i.id === ${JSON.stringify(bagId)})`, 15_000)
    await clearToasts()
    await backToList()
    await openBag('邦妮')
    await delay(400)
    const newBag = await get(`person.sheet.items.find(i => i.name === '次元袋')?.id ?? null`)
    assert.ok(newBag, '邦妮那边应有个新次元袋')
    const r = rowBy(newBag); await r.scrollIntoViewIfNeeded(); await delay(150)
    await r.getByTestId('ps-box-toggle').click(); await delay(300)
    const newPouch = await get(`person.sheet.items.find(i => i.name === '小皮袋')?.id ?? null`)
    assert.ok(newPouch, '套在里面的小皮袋也应在')
    await rowBy(newPouch).getByTestId('ps-box-toggle').click(); await delay(300)
    const bagText = await page.locator('[data-testid=ps-bag-table]').innerText()
    assert.match(bagText, /12 金币 GP/, `袋里的钱应显示：${bagText}`)
    assert.match(bagText, /蓝宝石/); assert.match(bagText, /小皮袋/); assert.match(bagText, /火把/)
    const bagRow = await rowBy(newBag).innerText()
    assert.doesNotMatch(bagRow, /已同调/, '新主人这边应已解除同调')
    await scrollBagTo('容器'); await delay(200)
    await shot('06-邦妮次元袋展开')
    await backToList()
  })

  await run(4, async () => {
    await openBag('铁卫', 'enemy')
    const blade = await itemId('敌人的弯刀'); assert.ok(blade)
    await openRowMenu(blade)
    await clickMenu(/^交给…/)
    await modalGive().waitFor()
    await pickActor('爱丽丝')
    await modalGive().locator('[data-testid=give-result][aria-busy=false]').waitFor()
    const res = await modalGive().locator('[data-testid=give-result][aria-busy=false]').innerText()
    assert.match(res, /铁卫\s*1\s*→\s*0/); assert.match(res, /爱丽丝\s*0\s*→\s*1/)
    await shot('07-敌人卡交给队伍')
    await confirmGive()
    await waitStore(`!person.sheet?.items?.some(i => i.id === ${JSON.stringify(blade)})`, 15_000)
    assert.match(await toast('已把 1 个敌人的弯刀交给爱丽丝').innerText(), /撤销/)
    await clearToasts()
    await backToList()
  })

  await run(5, async () => {
    // 给爱丽丝的祖传长剑挂一篇笔记（地图数据）
    const noteId = 'walk5note0000001', pageId = 'walk5page0000001'
    await get(`camp.updateData(d => ({
      ...d,
      map: {
        ...(d.map ?? {}),
        journal: [{ _id: arg[0], name: '旧剑的来历', pages: [{ _id: arg[1], name: '来历', type: 'text', sort: 0, flags: { 'trpg-assistant': { entries: ['SECRET_NOTE_BODY 这把剑以前的主人是老铁匠。'] } } }] }],
        noteLinks: [{ holder: { kind: 'item', actor: arg[2], item: arg[3] }, note: arg[0] }],
      },
    }))`, [noteId, pageId, ids['爱丽丝'], swordId])
    await delay(300)
    await openBag('爱丽丝')
    await openRowMenu(swordId)
    await clickMenu(/^交给…/)
    await modalGive().waitFor()
    await pickActor('邦妮')
    await modalGive().locator('[data-testid=give-result][aria-busy=false]').waitFor()
    const warn = await modalGive().getByTestId('give-warnings').innerText()
    assert.match(warn, /1 篇笔记跟着走|1 篇笔记、\d+ 项关联跟着走/, `应提醒笔记跟着走：${warn}`)
    await confirmGive()
    await waitStore(`!person.sheet?.items?.some(i => i.id === ${JSON.stringify(swordId)})`, 15_000)
    await clearToasts()
    const moved = await get(`(() => {
      const map = camp.workspace.data.map
      const links = (map?.noteLinks ?? []).map(l => l.holder)
      const bonnie = camp.workspace.data.kernel
      return { links }
    })()`)
    assert.equal(moved.links.some(h => h.kind === 'item' && h.actor === ids['邦妮'] && h.item !== swordId), true, `笔记应改挂到邦妮的新剑上：${JSON.stringify(moved)}`)
    assert.equal(moved.links.some(h => h.kind === 'item' && h.actor === ids['爱丽丝'] && h.item === swordId), false, '旧主人旧剑的挂接应没了')
    await backToList()
    await openBag('邦妮')
    await delay(400)
    const newSword = await get(`person.sheet.items.find(i => i.name === '祖传长剑 +1')?.id ?? null`)
    assert.ok(newSword, '邦妮那边应有新长剑')
    await openRowMenu(newSword)
    await clickMenu(/^编辑/)
    await id('item-card').waitFor(); await delay(350)
    await modal().getByRole('tab', { name: /笔记/ }).click(); await delay(400)
    const held = modal().getByTestId('held-notes')
    await held.waitFor()
    const paneText = await held.innerText()
    assert.match(paneText, /旧剑的来历/, `新主人物品卡笔记页签应列出这篇：${paneText}`)
    await shot('08-新主人物品笔记')
    await held.getByTestId('np-open').first().click()
    const noteWin = page.locator('[data-testid=note-window]').last()
    await noteWin.waitFor({ timeout: 8000 }); await delay(450)
    const opened = await noteWin.innerText()
    assert.match(opened, /旧剑的来历/, `点开的笔记标题：${opened.slice(0, 160)}`)
    assert.match(opened, /SECRET_NOTE_BODY/, `点开笔记应看得到正文：${opened.slice(0, 160)}`)
    await shot('09-点开笔记')
    // 关掉笔记窗口和物品卡，回人物列表
    await noteWin.getByTestId('note-close').click(); await delay(350)
    await modal().getByRole('button', { name: '关闭' }).click().catch(async () => { await page.keyboard.press('Escape'); await delay(250) })
    await delay(300)
    if (await page.locator('[data-testid=item-card]').count()) { await page.keyboard.press('Escape'); await delay(250) }
    await backToList()
  })

  await run(6, async () => {
    await clearToasts()
    await page.setViewportSize({ width: 390, height: 900 }); await delay(500)
    await openBag('爱丽丝')
    await openRowMenu(potionId)
    await clickMenu(/^交给…/)
    await modalGive().waitFor()
    await pickActor('邦妮')
    await setQty(2)
    await modalGive().locator('[data-testid=give-result][aria-busy=false]').waitFor()
    const res = await modalGive().locator('[data-testid=give-result][aria-busy=false]').innerText()
    assert.match(res, /爱丽丝\s*5\s*→\s*3/); assert.match(res, /邦妮\s*0\s*→\s*2/)
    await shot('10-手机390弹窗')
    await confirmGive()
    await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(potionId)})?.system?.quantity === 3`, 15_000)
    await clearToasts()
    await delay(300)
    await shot('11-手机390交完')
    // 保存重开
    assert.equal(await get('camp.save()'), true)
    await page.reload()
    await page.waitForFunction(`!!(${P})._s.get('app')?.booted`, undefined, { timeout: 40_000 })
    await delay(1200)
    if (!(await page.locator('.trpg-window').isVisible())) await page.locator('.trpg-ball').click()
    await page.locator('.trpg-window nav button[title="人物"]').or(page.locator('.trpg-tabs').getByRole('button', { name: '人物', exact: true })).click()
    await delay(600)
    await openBag('邦妮')
    await delay(500)
    const persisted = await get(`person.sheet?.items?.find(i => i.name === '治疗药水')?.system?.quantity ?? 0`)
    assert.equal(persisted, 2, `保存重开后邦妮那边应还有 2 瓶：${persisted}`)
    await rowBy(await get(`person.sheet.items.find(i => i.name === '治疗药水')?.id`)).scrollIntoViewIfNeeded()
    await shot('12-重开还在')
    await page.setViewportSize({ width: 1480, height: 950 })
  })

  assert.deepEqual(errors, [])
} finally {
  clearTimeout(timer)
  await context?.close()
  await new Promise(resolve => server.close(resolve))
}
