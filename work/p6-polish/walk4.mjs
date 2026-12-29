// P6-polish 第 4 批第 1 段走查（①～④）：真实点击。WebKit 走全程，Chrome 走 ②（⑤ 第 2 段再做）。
// 运行：E2E_DIST=/abs/path node work/p6-polish/walk4.mjs [webkit|chrome]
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
const shots = resolve('work/p6-polish/shots4')
const shots2 = resolve('work/p6-polish/shots4-2')
await mkdir(shots, { recursive: true })
await mkdir(shots2, { recursive: true })
const { server, url } = await startStatic({ port: E2E_PORT, distDir: process.env.E2E_DIST })
const timer = setTimeout(() => { console.error('走查超时'); process.exit(2) }, 300_000)
let context
const errors = []
try {
  context = await browser.launchPersistentContext(freshFromBase(engine, `p6-polish4-${engine}`), { ...launch, reducedMotion: 'reduce', viewport: { width: 1480, height: 950 } })
  const page = await context.newPage()
  page.setDefaultTimeout(9000)
  page.on('pageerror', e => { if (!knownError(e.message)) errors.push(e.message) })
  const P = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
  const get = (source, arg) => page.evaluate(`(async (arg) => { const p = ${P}, person = p._s.get('person'), camp = p._s.get('campaign'), roster = p._s.get('people'), be = p._s.get('app').svc().backend; return (${source}) })(${JSON.stringify(arg)})`)
  const wait = (source, arg, timeout = 12_000) => page.waitForFunction(`(arg => { const p = ${P}, person = p._s.get('person'), camp = p._s.get('campaign'); return (${source}) })(${JSON.stringify(arg)})`, undefined, { timeout })
  const id = k => page.getByTestId(k)
  const waitStore = (js, timeout = 20_000) => page.waitForFunction(`(() => { const p = ${P}; const person = p._s.get('person'); return (${js}) })()`, undefined, { timeout })
  const clearToasts = () => page.evaluate(`(() => { const p = ${P}; const t = p._s.get('toast'); [...(t?.toasts ?? [])].forEach(x => t.dismiss(x.id)) })()`)
  const shot = async name => {
    await clearToasts()
    await page.locator('.trpg-toast').first().waitFor({ state: 'hidden' }).catch(() => null)
    const n = Number(name.match(/^\d+/)?.[0] ?? 0)
    await page.screenshot({ path: `${n >= 10 ? shots2 : shots}/${engine}-${name}.png` })
  }
  const openBag = async name => {
    await page.getByRole('button', { name, exact: true }).click()
    await wait('person.sheet?.name === arg && !!person.glossary && !person.loading', name)
    await delay(300)
    await id('ps-tab-bag').click(); await id('ps-bag').waitFor()
  }
  const setSub = async on => {
    await id('ps-bag-bar').getByRole('button', { name: '分组方式' }).click()
    const x = page.getByRole('menuitemcheckbox', { name: '显示细分类' })
    if ((await x.getAttribute('aria-checked') === 'true') !== on) await x.click(); else await page.keyboard.press('Escape')
    await delay(350)
  }
  const setGrouping = async label => {
    if (label === '按细分类') { await setGrouping('按类型分组'); return setSub(true) }
    if (label === '按类型不分细类') { await setGrouping('按类型分组'); return setSub(false) }
    await id('ps-bag-bar').getByRole('button', { name: '分组方式' }).click()
    await page.getByRole('menuitem', { name: label, exact: true }).click()
    await delay(350)
  }
  const dragResize = async dx => {
    const hb = await page.locator('.trpg-resize').last().boundingBox(); if (!hb) return false
    await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await page.mouse.down()
    await page.mouse.move(hb.x + hb.width / 2 + dx, hb.y + hb.height / 2, { steps: 8 }); await page.mouse.up(); await delay(400); return true
  }
  const setWindowWidth = async target => { const b = await page.locator('.trpg-window').boundingBox(); if (b && Math.abs(b.width - target) > 10) await dragResize(target - b.width) }
  const centerWindow = async () => {
    const b = await page.locator('.trpg-window').boundingBox(); if (!b) return
    const vw = page.viewportSize().width; const dx = Math.round((vw - b.width) / 2 - b.x); if (Math.abs(dx) < 4) return
    const t = await page.locator('.trpg-head__title').boundingBox(); if (!t) return
    await page.mouse.move(t.x + 10, t.y + t.height / 2); await page.mouse.down(); await page.mouse.move(t.x + 10 + dx, t.y + t.height / 2, { steps: 6 }); await page.mouse.up(); await delay(300)
  }
  const inspect = () => page.evaluate(() => {
    const root = document.querySelector('#trpg-assistant-root').shadowRoot
    const bag = root.querySelector('[data-testid=ps-bag]')
    const table = bag.querySelector('[data-testid=ps-bag-table]')
    const frame = table.querySelector('.dt-frame')
    const groups = [...table.querySelectorAll('.dt-grp')].map(g => {
      const headCols = [...g.querySelectorAll(':scope > .dt-head .dt-cols > span:not(.dt-acts-col)')]
      return {
        key: g.dataset.testid, label: g.querySelector(':scope > .dt-head .dt-fold b')?.textContent?.trim() ?? '',
        count: Number(g.querySelector(':scope > .dt-head .dt-fold small')?.textContent?.trim() ?? 0),
        cols: headCols.map(s => s.textContent.trim()),
        headerHidden: headCols.length > 0 && headCols.every(s => getComputedStyle(s).display === 'none'),
        rows: g.querySelectorAll(':scope > .dt-rows > li[data-testid=ps-row]').length,
        subgroups: g.querySelectorAll('.dt-subgroup-row').length,
      }
    })
    return {
      twoLine: table.hasAttribute('data-two-line') || !!table.querySelector('.dt-two-line,.dt-rarity,[data-rarity]'), icons: [...table.querySelectorAll('[data-testid=ps-row-icon] svg')].filter(e => e.getClientRects().length).length, acts: ['ps-row-fav','ps-row-expand'].every(k => [...table.querySelectorAll(`[data-testid=${k}]`)].some(e => e.getClientRects().length)), frameW: frame.clientWidth, scrollW: frame.scrollWidth, overflowX: frame.scrollWidth > frame.clientWidth + 1,
      groups, nameCaps: table.querySelectorAll('[data-testid=ps-name-cap]').length,
      rowsVisible: [...table.querySelectorAll('li[data-testid=ps-row]')].filter(r => r.getClientRects().length && getComputedStyle(r).display !== 'none').length,
    }
  })
  const rowBy = idValue => page.locator(`[data-testid=ps-bag-table] li[data-testid=ps-row][data-id="${idValue}"]`).first()
  const boxBy = (idValue, kind) => page.locator(`[data-testid=ps-bag-table] [data-box-for="${idValue}"][data-box-kind="${kind}"]`).first()
  const centerOf = async locator => { const b = await locator.boundingBox(); assert.ok(b, '元素不可见，量不到位置'); return { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
  const ensureBothVisible = async (a, b) => {
    for (let i = 0; i < 4; i++) {
      const ba = await a.boundingBox(), bb = await b.boundingBox()
      if (!ba || !bb) return
      const area = await page.evaluate(() => {
        const root = document.querySelector('#trpg-assistant-root').shadowRoot
        const sc = root.querySelector('[data-testid=ps-bag]')?.closest('.trpg-content')
        if (!sc) return null
        const r = sc.getBoundingClientRect()
        return { top: r.top, bottom: r.bottom }
      })
      if (!area) return
      const pad = 20, minY = Math.min(ba.y, bb.y), maxY = Math.max(ba.y + ba.height, bb.y + bb.height)
      if (minY >= area.top + pad && maxY <= area.bottom - pad) return
      const dy = minY < area.top + pad ? minY - (area.top + pad) : maxY - (area.bottom - pad)
      await page.evaluate(d => {
        const root = document.querySelector('#trpg-assistant-root').shadowRoot
        const sc = root.querySelector('[data-testid=ps-bag]')?.closest('.trpg-content')
        if (sc) sc.scrollTop += d
      }, dy)
      await delay(120)
    }
  }
  const dragGripTo = async (itemId, target, opts = {}) => {
    const grip = rowBy(itemId).getByTestId('ps-row-grip')
    await grip.waitFor()
    await ensureBothVisible(grip, target)
    const from = await centerOf(grip)
    const to = await centerOf(target)
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 5 })
    await page.mouse.move(to.x, to.y, { steps: 8 })
    await delay(180)
    if (opts.beforeUp) await opts.beforeUp()
    await page.mouse.up()
    await delay(500)
  }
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
  const run = async (n, fn) => {
    const only = process.env.STEPS?.split(',')
    if (only ? !only.includes(String(n)) : engine === 'chrome' && n !== 2 && n !== 5) return
    await fn(); console.log(`${engine} ${n}: OK`)
  }

  await page.goto(url)
  await page.waitForFunction(`!!(${P})._s.get('app')?.booted`, undefined, { timeout: 40_000 })
  if (!(await page.locator('.trpg-window').isVisible())) await page.locator('.trpg-ball').click()
  await get(`camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '物品表格走查副本', codeSet: 'cn' }))`)
  await page.locator('.trpg-window nav button[title="人物"]').or(page.locator('.trpg-tabs').getByRole('button', { name: '人物', exact: true })).click()
  const actorId = await get(`roster.addBlank('爱丽丝', 'party')`); assert.ok(actorId)
  await openBag('爱丽丝')

  // 真实写入（人物 store 的 create / edit）：容器、物品、未鉴定、嵌套容器、自定义分组项、别的页各一条
  assert.equal(await get(`person.create('走查容器', [{ name: '次元袋', type: 'container', system: { quantity: 1, weight: { value: 5, units: 'lb' }, price: { value: 100, denomination: 'gp' }, capacity: { weight: { value: 500, units: 'lb' } } } }])`), true)
  await waitStore(`person.sheet?.items?.some(i => i.name === '次元袋')`)
  const bagId = await get(`person.sheet.items.find(i => i.name === '次元袋').id`)
  assert.equal(await get(`person.create('走查物品', [
    { name: '祖传长剑 +1', type: 'weapon', system: { type: { value: 'martialM', baseItem: 'longsword' }, quantity: 1, weight: { value: 3, units: 'lb' }, price: { value: 15, denomination: 'gp' }, rarities: ['rare'], properties: ['mgc'], attunement: 'required', uses: { max: 3, spent: 1, recovery: [] }, damage: { base: { number: 1, denomination: 8, bonus: '4', types: ['slashing'] } } } },
    { name: '三息戒', type: 'equipment', system: { type: { value: 'ring' }, quantity: 1, weight: { value: 0, units: 'lb' }, price: { value: 50, denomination: 'gp' }, rarities: ['uncommon'], properties: ['mgc'], attunement: 'required', uses: { max: 3, spent: 0, recovery: [] } } },
    { name: '搜魔魔杖', type: 'equipment', system: { type: { value: 'wand' }, quantity: 1, weight: { value: 1, units: 'lb' }, price: { value: 200, denomination: 'gp' }, rarities: ['rare'], properties: ['mgc'], uses: { max: 3, spent: 1, recovery: [] } } },
    { name: '麻绳', type: 'tool', system: { type: { value: 'rope' }, quantity: 1, weight: { value: 5, units: 'lb' }, price: { value: 1, denomination: 'gp' } } },
    { name: '红宝石', type: 'loot', system: { type: { value: 'gem' }, quantity: 1, weight: { value: 0, units: 'lb' }, price: { value: 50, denomination: 'gp' }, rarities: ['rare'] } },
    { name: '未鉴定的剑', type: 'weapon', system: { type: { value: 'martialM', baseItem: 'longsword' }, quantity: 1, weight: { value: 3, units: 'lb' }, price: { value: 500, denomination: 'gp' }, rarities: ['legendary'], properties: ['mgc'], attunement: 'required', uses: { max: 3, spent: 0, recovery: [] }, damage: { base: { number: 2, denomination: 6, bonus: '4', types: ['fire'] } }, identified: false, unidentified: { name: '未鉴定的剑', description: '<p>一把还没看出门道的剑。</p>' }, description: { value: '<p>SECRET_ORIGINAL_TEXT 这其实是传说中的火焰剑</p>' } } }
  ])`), true)
  await waitStore(`person.sheet?.items?.length >= 7`)
  const itemId = async name => get(`person.sheet.items.find(i => i.name === ${JSON.stringify(name)})?.id ?? person.sheet.items.find(i => i.system?.unidentified?.name === ${JSON.stringify(name)})?.id`)
  const swordId = await itemId('祖传长剑 +1'), ringId = await itemId('三息戒'), wandId = await itemId('搜魔魔杖'), ropeId = await itemId('麻绳'), gemId = await itemId('红宝石'), hiddenId = await get(`person.sheet.items.find(i => i.system?.identified === false)?.id`)
  assert.ok(swordId && ringId && wandId && ropeId && gemId && hiddenId)
  assert.equal(await get(`person.create('走查容器里', [
    { name: '治疗药水', type: 'consumable', system: { type: { value: 'potion' }, quantity: 1, weight: { value: 0.5, units: 'lb' }, price: { value: 50, denomination: 'gp' }, rarities: ['uncommon'], properties: ['mgc'] } },
    { name: '蓝宝石', type: 'loot', system: { type: { value: 'gem' }, quantity: 1, weight: { value: 0.1, units: 'lb' }, price: { value: 50, denomination: 'gp' }, rarities: ['rare'] } }
  ])`), true)
  await waitStore(`person.sheet?.items?.length >= 9`)
  const potionId = await itemId('治疗药水'), sapphireId = await itemId('蓝宝石')
  assert.ok(potionId && sapphireId)
  assert.equal(await get(`person.edit('放进次元袋', [{ kind: 'item', itemId: arg[0], path: 'system.container', value: arg[2] }, { kind: 'item', itemId: arg[1], path: 'system.container', value: arg[2] }])`, [potionId, sapphireId, bagId]), true)
  await waitStore(`person.sheet?.view?.base?.itemContext?.[${JSON.stringify(bagId)}]?.contentIds?.length === 2`, 15_000)
  assert.equal(await get(`person.create('走查另外几页', [
    { name: '走查法术', type: 'spell', system: { level: 1, school: 'ev', method: 'spell', prepared: 1, properties: ['vocal', 'somatic'], activities: {} } },
    { name: '走查特性', type: 'feat', system: { type: { value: 'feat' }, properties: [], activities: {} } }
  ])`), true)
  await waitStore(`person.sheet?.items?.some(i => i.type === 'spell') && person.sheet?.items?.some(i => i.type === 'feat')`)
  assert.equal(await get(`person.edit('加效果', [{ kind: 'effectCreate', data: { name: '走查效果', system: { changes: [] }, disabled: false, description: '<p>走查效果说明</p>', flags: { 'tavern-trpg': { manual: true } } } }])`), true)
  assert.equal(await get(`person.edit('移到自定义分组', [{ kind: 'item', itemId: arg[0], path: 'flags.tavern-trpg.section', value: '任务道具' }, { kind: 'item', itemId: arg[1], path: 'flags.tavern-trpg.section', value: '任务道具' }])`, [ropeId, gemId]), true)
  await waitStore(`person.sheet?.items?.some(i => i.flags?.['tavern-trpg']?.section === '任务道具')`)
  await delay(500)

  const ORDER = ['次数', '时间', '命中', '公式', '价格', '数量', '重量', '容量']
  const checkInvariants = async tag => {
    const info = await inspect()
    assert.equal(info.twoLine, false, `${tag} 应保持一行式，没有稀有度颜色`); assert.ok(info.icons > 0, `${tag} 小图标不见了`); assert.equal(info.acts, true, `${tag} 右边的收藏、资料按钮不见了`)
    assert.ok(info.groups.length > 0, `${tag} 没有分组`)
    for (const g of info.groups) {
      const idx = g.cols.map(c => ORDER.indexOf(c))
      assert.ok(idx.every(i => i >= 0), `${tag} 组 ${g.label} 有不认识的栏 ${g.cols}`)
      assert.deepEqual(idx, [...idx].sort((a, b) => a - b), `${tag} 组 ${g.label} 栏顺序不对 ${g.cols}`)
      assert.equal(new Set(g.cols).size, g.cols.length, `${tag} 组 ${g.label} 有重复栏 ${g.cols}`)
      if (g.label !== '容器' && !g.cols.includes('容量')) { /* 混合组容器容量写在名字下面 */ } else if (g.label === '容器' || g.label === '次元袋') {
        // 单容器组可以只有容量栏
      }
      assert.equal(g.headerHidden, false, `${tag} 一行式表头栏名不见了 ${g.label}`)
    }
    return info
  }

  await run(1, async () => {
    // 默认窗口（960）states
    for (const [label, expectLabel] of [['按类型不分细类', '武器'], ['按细分类', '装备'], ['按容器', '随身'], ['不分组', ''], ['自定义分组', '任务道具']]) {
      await setGrouping(label)
      const info = await checkInvariants(`默认/${label}`)
      if (expectLabel === '随身') assert.equal(info.groups[0].label, '随身', `默认/${label} 第一组应是随身`)
      if (label === '按类型不分细类') {
        assert.ok(info.groups.every(g => !g.subgroups), '关了细分类就没有小标题')
        const weapon = info.groups.find(g => g.label === '武器'); assert.ok(weapon, JSON.stringify(info.groups))
        assert.ok(weapon.cols.includes('价格') && weapon.cols.includes('数量') && weapon.cols.includes('重量'), `武器栏：${weapon.cols}`)
        const equip = info.groups.find(g => g.label === '装备'); assert.ok(equip)
        assert.ok(!equip.cols.includes('命中') && !equip.cols.includes('公式'), `装备栏不该有命中/公式：${equip.cols}`)
        const container = info.groups.find(g => g.label === '容器'); assert.deepEqual(container.cols, ['容量'])
        assert.deepEqual(equip.cols, ['次数', '时间', '价格', '数量', '重量'], '装备栏要和原来一样')
        await scrollBagTo(null)
        await shot('01-默认-按类型')
      }
      if (label === '按细分类') {
        const subCount = await page.evaluate(() => {
          const root = document.querySelector('#trpg-assistant-root').shadowRoot
          return [...root.querySelectorAll('[data-testid=ps-bag-table] .dt-grp')].map(g => ({ label: g.querySelector(':scope > .dt-head .dt-fold b')?.textContent?.trim(), subs: g.querySelectorAll('.dt-subgroup-row').length }))
        })
        assert.ok(subCount.find(g => g.label === '装备')?.subs >= 2, JSON.stringify(subCount))
        assert.equal(subCount.find(g => g.label === '容器')?.subs, 0, '容器这一类不加细分类层')
        // 小标题：不带方框、比物品行矮、物品行不缩进、小字不重复；点一下收起再展开；选择模式一次选中这一小类
        const side = await page.locator('[data-testid=ps-side]').isVisible().catch(() => false)
        if (side) { await page.locator('.ps-side-toggle').click(); await delay(300) }
        const line = await page.evaluate(() => {
          const g = [...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('[data-testid=ps-bag-table] .dt-grp')].find(x => x.querySelector('.dt-fold b')?.textContent.trim() === '装备')
          const sub = g.querySelector('.dt-subgroup-row'), row = g.querySelector('li[data-testid=ps-row]')
          return { box: !!sub.querySelector('.dt-box'), indent: !!row.querySelector('.dt-indent'), subH: sub.offsetHeight, rowH: row.offsetHeight, label: sub.querySelector('b').textContent, small: row.querySelector('.dt-name > small')?.textContent ?? '' }
        })
        assert.equal(line.box, false); assert.equal(line.indent, false); assert.ok(line.subH < line.rowH * 0.7, JSON.stringify(line)); assert.ok(!line.small.includes(line.label), JSON.stringify(line))
        await scrollBagTo('装备')
        await shot('02-默认-按细分类两层')
        await id('ps-bag-bar').getByRole('button', { name: '分组方式' }).scrollIntoViewIfNeeded(); await id('ps-bag-bar').getByRole('button', { name: '分组方式' }).click(); await delay(200); await shot('02c-分组菜单'); await page.keyboard.press('Escape'); await delay(150)
        const equipGrp = page.locator('[data-testid=ps-bag-table] .dt-grp').filter({ has: page.locator('.dt-head b', { hasText: '装备' }) }).first()
        const rowsBefore = await equipGrp.getByTestId('ps-row').count()
        await equipGrp.getByTestId('ps-subgroup-fold').first().click(); await delay(200)
        assert.ok(await equipGrp.getByTestId('ps-row').count() < rowsBefore, '收起小类后物品应收起来')
        await id('ps-bag-select').click(); await delay(200)
        await equipGrp.getByTestId('ps-subgroup-pick').last().click(); await delay(150)
        assert.match(await id('sel-count').innerText(), /已选 1 件/)
        await scrollBagTo('装备'); await shot('02b-收起一类和选择模式')
        const al = await page.evaluate(() => {
          const g = [...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('[data-testid=ps-bag-table] .dt-grp')].find(x => x.querySelector('.dt-fold b')?.textContent.trim() === '装备')
          const sub = [...g.querySelectorAll('.dt-subgroup-row')].at(-1), row = [...g.querySelectorAll('li[data-testid=ps-row]')].at(-1)
          return { h: sub.offsetHeight, a: sub.querySelector('.trpg-groupcheck__box').getBoundingClientRect().left, b: row.querySelector('.trpg-check__box').getBoundingClientRect().left, c: g.querySelector('.dt-head .trpg-groupcheck__box').getBoundingClientRect().left, fold: g.querySelector('.dt-head .dt-fold').getBoundingClientRect().left }
        })
        assert.ok(al.h < 32 && Math.abs(al.a - al.b) <= 2 && Math.abs(al.c - al.b) <= 2 && al.c < al.fold, `选择模式小标题：${JSON.stringify(al)}`)
        await id('ps-bag-select').click(); await equipGrp.getByTestId('ps-subgroup-fold').first().click(); await delay(200)
        assert.equal(await equipGrp.getByTestId('ps-row').count(), rowsBefore)
        if (side) { await page.locator('.ps-side-toggle').click(); await delay(300) }
      }
      if (label === '按容器') {
        await id('ps-bag-bar').getByRole('button', { name: '分组方式' }).click(); assert.equal(await page.getByRole('menuitemcheckbox', { name: '显示细分类' }).count(), 0, '别的分组没有这个开关'); assert.equal(await page.getByRole('menuitem', { name: '按细分类' }).count(), 0); await page.keyboard.press('Escape'); await delay(200)
        assert.ok(info.groups.some(g => g.label === '次元袋'), JSON.stringify(info.groups.map(g => g.label)))
        assert.ok(info.nameCaps > 0, '混合组里容器容量条应写在名字下面')
        await scrollBagTo('次元袋')
        await shot('03-默认-按容器')
      }
      if (label === '自定义分组') assert.ok(info.groups.some(g => g.label === '任务道具'))
    }
    // 拉宽（窗口 1400）：武器组应回一行式
    await page.setViewportSize({ width: 1900, height: 1000 }); await delay(300)
    if (await page.locator('[data-testid=ps-side]').isVisible().catch(() => false)) { await page.locator('.ps-side-toggle').click(); await delay(300) }
    await setWindowWidth(1740); await centerWindow(); await delay(500)
    await setGrouping('按类型分组')
    const wide = await checkInvariants('拉宽/按类型')
    assert.equal(wide.twoLine, false, `拉宽后应一行式 frameW=${wide.frameW}`)
    await shot('04-拉宽-按类型')
    for (const label of ['按细分类', '按容器', '不分组', '自定义分组']) { await setGrouping(label); await checkInvariants(`拉宽/${label}`) }
    // 手机 390：两行式，五种分组都不横滚
    await page.setViewportSize({ width: 390, height: 900 }); await delay(500)
    for (const label of ['按类型分组', '按细分类', '按容器', '不分组', '自定义分组']) {
      await setGrouping(label)
      const info = await checkInvariants(`手机390/${label}`)
      if (label === '按细分类') { await scrollBagTo('装备'); await shot('05b-手机390-按细分类') }
      if (label === '按类型分组') {
        const sword = await rowBy(swordId).innerText()
        assert.match(sword, /祖传长剑 \+1/)
        assert.doesNotMatch(sword, /珍稀/)
        assert.match(sword, /价格|金币 GP/) // 金币名由官方币种表给
        await scrollBagTo(null)
        await shot('05-手机390-按类型')
      }
    }
    // 回默认窗口
    await page.setViewportSize({ width: 1480, height: 950 }); await delay(300)
    await setWindowWidth(960); await centerWindow(); await delay(300)
  })

  await run(2, async () => {
    await page.setViewportSize({ width: 1480, height: 950 }); await delay(300)
    await setGrouping('按类型分组')
    // 搜索容器里的东西：容器外壳留着并自动展开
    await id('ps-bag-search').fill('蓝宝石'); await delay(500)
    const searched = await page.evaluate(() => {
      const root = document.querySelector('#trpg-assistant-root').shadowRoot
      const rows = [...root.querySelectorAll('[data-testid=ps-bag-table] li[data-testid=ps-row]')].filter(r => r.getClientRects().length)
      return rows.map(r => ({ id: r.dataset.id, text: r.innerText.replace(/\s+/g, ' ') }))
    })
    assert.ok(searched.some(r => /蓝宝石/.test(r.text)), JSON.stringify(searched))
    assert.ok(searched.some(r => /次元袋/.test(r.text)), `容器外壳应留着：${JSON.stringify(searched)}`)
    const bagArrow = await page.evaluate(() => {
      const root = document.querySelector('#trpg-assistant-root').shadowRoot
      const b = [...root.querySelectorAll('[data-testid=ps-bag-table] li[data-testid=ps-row]')].find(r => /次元袋/.test(r.innerText))
      return b?.querySelector('.dt-box')?.getAttribute('aria-expanded')
    })
    assert.equal(bagArrow, 'true', '搜索命中容器里的东西，容器应自动展开')
    if (engine === 'webkit') await shot('06-搜索带出容器')
    await id('ps-bag-search').fill(''); await delay(400)
    // 筛选：魔法 只看 → 只留魔法物品，容器里的魔法药水带出容器外壳
    if (!(await id('ps-bag-filter-body').isVisible().catch(() => false))) await id('ps-bag-filters').click()
    await id('ps-bag-filter-magic').click(); await delay(500)
    assert.match(await id('ps-bag-filters').innerText(), /筛选\s*1/)
    assert.equal(await id('ps-bag-filter-clear').isVisible(), true)
    const magicInfo = await page.evaluate(() => {
      const root = document.querySelector('#trpg-assistant-root').shadowRoot
      return [...root.querySelectorAll('[data-testid=ps-bag-table] li[data-testid=ps-row]')].filter(r => r.getClientRects().length).map(r => r.innerText.replace(/\s+/g, ' '))
    })
    assert.ok(magicInfo.some(x => /治疗药水/.test(x)), `容器里的魔法药水应带出：${JSON.stringify(magicInfo)}`)
    assert.ok(magicInfo.some(x => /次元袋/.test(x)), `容器外壳应留着：${JSON.stringify(magicInfo)}`)
    assert.ok(!magicInfo.some(x => /^麻绳| 麻绳 /.test(x)) && !magicInfo.some(x => / 麻绳( |$)/.test(x)), `非魔法麻绳应被筛掉：${JSON.stringify(magicInfo)}`)
    // 稀有度下拉只列背包里有的，未鉴定的传说不能出现
    await id('ps-bag-filter-rarity').click(); await delay(200)
    const rarityOptions = await page.locator('.trpg-select-content [role=option]').allInnerTexts()
    assert.ok(rarityOptions.some(x => /珍稀/.test(x)) && rarityOptions.length >= 3, JSON.stringify(rarityOptions))
    assert.ok(!rarityOptions.some(x => /传说/.test(x)), `未鉴定的传说不能出现在稀有度下拉：${JSON.stringify(rarityOptions)}`)
    await page.keyboard.press('Escape'); await delay(150)
    await id('ps-bag-filter-clear').click(); await delay(350)
    // 多选：选了魔法剑 + 非魔法麻绳，再只看魔法，麻绳自动取消勾选
    await id('ps-bag-select').click(); await delay(250)
    await rowBy(swordId).getByTestId('ps-row-pick').click()
    await rowBy(ropeId).getByTestId('ps-row-pick').click()
    assert.match(await id('sel-count').innerText(), /已选 2 件/)
    if (!(await id('ps-bag-filter-body').isVisible().catch(() => false))) await id('ps-bag-filters').click()
    await id('ps-bag-filter-magic').click(); await delay(400)
    assert.match(await id('sel-count').innerText(), /已选 1 件/, '换筛选后看不见的麻绳应自动取消勾选')
    await id('ps-bag-filter-clear').click(); await delay(250)
    await id('ps-bag-select').click(); await delay(250)
  })

  await run(3, async () => {
    await page.setViewportSize({ width: 1480, height: 950 }); await delay(300)
    await setGrouping('按类型分组'); await delay(300)
    const hiddenName = await get(`person.sheet.items.find(i => i.id === arg)?.name`, hiddenId)
    const r = rowBy(hiddenId)
    await r.waitFor()
    const before = (await r.innerText()).replace(/\s+/g, ' ')
    assert.ok(!/传说/.test(before), `未鉴定不该露稀有度：${before}`)
    assert.ok(!/500/.test(before) && !/2d6/.test(before) && !/SECRET/.test(before), `未鉴定不该露价格/公式/原文：${before}`)
    assert.equal(await r.getByTestId('ps-row-rarity').count(), 0)
    assert.equal(await r.getByTestId('ps-open-lib').count(), 0)
    // 未鉴定筛选只命中它；魔法 / 稀有度不命中
    if (!(await id('ps-bag-filter-body').isVisible().catch(() => false))) await id('ps-bag-filters').click()
    await id('ps-bag-filter-unidentified').click(); await delay(350)
    const onlyRows = await page.evaluate(() => {
      const root = document.querySelector('#trpg-assistant-root').shadowRoot
      return [...root.querySelectorAll('[data-testid=ps-bag-table] li[data-testid=ps-row]')].filter(x => x.getClientRects().length).map(x => x.dataset.id)
    })
    assert.deepEqual(onlyRows, [hiddenId])
    await shot('07-未鉴定筛选只留它')
    await id('ps-bag-filter-clear').click(); await delay(300)
    // 行空白 / 名字处点一下展开（不是按钮），看未鉴定说明不是原文；没有库入口
    await r.getByTestId('ps-row-expand').click(); await delay(300)
    assert.equal(await r.getByTestId('ps-unidentified-desc').isVisible(), true)
    const expanded = await r.innerText()
    assert.ok(!/SECRET/.test(expanded), `展开区漏了原文：${expanded}`)
    assert.ok(!/500/.test(expanded) && !/需要同调|已同调/.test(expanded), `展开区漏了价格/同调：${expanded}`)
    // ⋯ 菜单没有查看资料，有鉴定
    await r.getByRole('button', { name: `${hiddenName} 的更多操作` }).click(); await delay(250)
    const menu1 = await page.locator('.trpg-dropdown [role=menuitem]').allInnerTexts()
    assert.ok(!menu1.some(x => /查看资料/.test(x)), `未鉴定菜单不该有查看资料：${JSON.stringify(menu1)}`)
    assert.ok(menu1.some(x => /鉴定/.test(x)), JSON.stringify(menu1))
    await page.getByRole('menuitem', { name: '鉴定', exact: true }).click()
    await waitStore(`person.sheet.items.find(i => i.id === ${JSON.stringify(hiddenId)})?.system?.identified === true`, 15_000)
    await delay(600)
    const after = (await r.innerText()).replace(/\s+/g, ' ')
    assert.match(after, /500/)
    assert.equal(await r.getByTestId('ps-open-lib').count(), 0) // 这件没有库引用；图标提示已带稀有度
    if (!(await r.locator('.dt-desc').count())) await r.getByTestId('ps-row-expand').click(); await delay(300)
    assert.match(await r.locator('.dt-desc').innerText(), /SECRET_ORIGINAL_TEXT/)
    // ⋯ 里收藏、同调都点得到
    const shownName = await get(`person.sheet.items.find(i => i.id === arg)?.name`, hiddenId)
    await r.getByRole('button', { name: `${shownName} 的更多操作` }).click(); await delay(250)
    const menu2 = await page.locator('.trpg-dropdown [role=menuitem]').allInnerTexts()
    assert.ok(menu2.some(x => /收藏/.test(x)) && menu2.some(x => /同调/.test(x)), JSON.stringify(menu2))
    await page.keyboard.press('Escape'); await delay(150)
    await shot('08-鉴定后全部显示')
  })

  await run(4, async () => {
    await page.setViewportSize({ width: 1480, height: 950 }); await delay(300)
    const pages = [['action', 'ps-act'], ['spell', 'ps-spell'], ['feat', 'ps-feat'], ['effect', 'ps-eff']]
    for (const [tab, testid] of pages) {
      await id(`ps-tab-${tab}`).click(); await delay(700)
      if (!(await id(testid).isVisible().catch(() => false))) await delay(500)
      const info = await page.evaluate(key => {
        const root = document.querySelector('#trpg-assistant-root').shadowRoot
        const table = root.querySelector(`[data-testid=${key}]`)
        if (!table) return { missing: true }
        const g = table.querySelector('.dt-grp')
        const cols = g ? [...g.querySelectorAll(':scope > .dt-head .dt-cols > span:not(.dt-acts-col)')].map(s => s.textContent.trim()) : []
        return { two: table.hasAttribute('data-two-line'), cols, rows: table.querySelectorAll('li[data-testid=ps-row]').length, hasIcon: !!table.querySelector('[data-testid=ps-row-icon]'), overflow: table.querySelector('.dt-frame').scrollWidth > table.querySelector('.dt-frame').clientWidth + 1 }
      }, testid)
      assert.ok(!info.missing, `${tab} 页表格不见了`)
      assert.equal(info.two, false, `${tab} 页不该被两行式改掉`)
      assert.equal(info.hasIcon, false, `${tab} 页不该有背包图标`)
      if (tab === 'action') assert.deepEqual(info.cols, ['次数', '命中', '公式', '射程', '目标', '时间'])
      if (tab === 'spell') assert.deepEqual(info.cols, ['次数', '成分', '学派', '时间', '目标', '射程', '命中'])
      if (tab === 'feat') assert.deepEqual(info.cols, ['次数', '时间', '恢复', '来源'])
      if (tab === 'effect') assert.deepEqual(info.cols, ['来源', '持续'])
      if (engine === 'webkit') await shot(`09-${tab}页不变`)
    }
    await id('ps-tab-bag').click(); await id('ps-bag').waitFor()
  })


  await run(5, async () => {
    await page.setViewportSize({ width: 1480, height: 950 }); await delay(300)
    await setGrouping('按类型分组'); await delay(250)
    // 新加一个空的容器和一个套在次元袋里的小皮袋（只在本步用）
    assert.equal(await get(`person.create('走查空容器', [
      { name: '空口袋', type: 'container', system: { quantity: 1, weight: { value: 1, units: 'lb' }, price: { value: 1, denomination: 'gp' }, capacity: { weight: { value: 100, units: 'lb' } } } },
      { name: '小皮袋', type: 'container', system: { quantity: 1, weight: { value: 0.5, units: 'lb' }, capacity: { weight: { value: 20, units: 'lb' } } } }
    ])`), true)
    await waitStore(`person.sheet?.items?.some(i => i.name === '空口袋') && person.sheet?.items?.some(i => i.name === '小皮袋')`)
    const emptyId = await itemId('空口袋'), pouchId = await itemId('小皮袋')
    assert.ok(emptyId && pouchId)
    assert.equal(await get(`person.edit('小皮袋放进次元袋', [{ kind: 'item', itemId: arg[0], path: 'system.container', value: arg[1] }])`, [pouchId, bagId]), true)
    await waitStore(`person.sheet?.view?.base?.itemContext?.[${JSON.stringify(bagId)}]?.contentIds?.includes(${JSON.stringify(pouchId)})`, 15_000)
    // 展开次元袋（看里面的小皮袋）和空口袋
    await scrollBagTo('容器')
    const emptyRow = rowBy(emptyId)
    await emptyRow.waitFor()
    await emptyRow.getByTestId('ps-box-toggle').click(); await delay(250)
    await boxBy(emptyId, 'empty').waitFor()
    assert.match(await boxBy(emptyId, 'empty').innerText(), /里面还没有物品/)
    assert.equal(await boxBy(emptyId, 'coins').getByTestId('ps-box-withdraw').count(), 0, '空容器没钱只应有存入，没有取出')
    assert.equal(await boxBy(emptyId, 'coins').getByTestId('ps-box-deposit').count(), 1)
    await boxBy(emptyId, 'foot').getByTestId('ps-box-put').waitFor()
    await boxBy(emptyId, 'empty').scrollIntoViewIfNeeded(); await delay(150)
    await shot('10-空容器展开')
    if (await rowBy(bagId).getByTestId('ps-box-toggle').getAttribute('aria-expanded') !== 'true') { await rowBy(bagId).getByTestId('ps-box-toggle').click(); await delay(250) }

    // [＋ 放入现有物品]：选两件，一次放完、一步撤销
    await boxBy(emptyId, 'foot').getByTestId('ps-box-put').click()
    const picker = page.getByTestId('pick-put-items'); await picker.waitFor()
    const ringId = await itemId('三息戒'), ropeId = await itemId('麻绳')
    assert.ok(ringId && ropeId)
    const pickRow = name => picker.locator('.pi-row').filter({ hasText: name }).first()
    assert.match(await pickRow('三息戒').innerText(), /在\s*随身/)
    assert.equal(await picker.locator('.pi-row').filter({ hasText: /空口袋/ }).count(), 0, '不列容器自己')
    await pickRow('三息戒').click(); await pickRow('麻绳').click(); await delay(150)
    assert.match(await picker.getByTestId('pick-count').innerText(), /2/)
    await picker.getByTestId('pick-done').click()
    await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(ringId)})?.system?.container === ${JSON.stringify(emptyId)} && person.sheet?.items?.find(i => i.id === ${JSON.stringify(ropeId)})?.system?.container === ${JSON.stringify(emptyId)}`, 15_000)
    await delay(400)
    assert.equal(await boxBy(emptyId, 'empty').count(), 0, '放入后不该还写着里面还没有物品')
    assert.ok(await rowBy(ringId).isVisible() && await rowBy(ropeId).isVisible(), '两只应出现在空口袋下面')
    await boxBy(emptyId, 'foot').scrollIntoViewIfNeeded(); await delay(150)
    await shot('11-放入两件')
    // 一步撤销：两件一起回去
    await id('ps-undo').click()
    await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(ringId)})?.system?.container !== ${JSON.stringify(emptyId)} && person.sheet?.items?.find(i => i.id === ${JSON.stringify(ropeId)})?.system?.container !== ${JSON.stringify(emptyId)}`, 15_000)
    await delay(350)
    assert.equal(await boxBy(emptyId, 'empty').count(), 1, '一步撤销后两件都出来')
    await id('ps-redo').click()
    await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(ringId)})?.system?.container === ${JSON.stringify(emptyId)} && person.sheet?.items?.find(i => i.id === ${JSON.stringify(ropeId)})?.system?.container === ${JSON.stringify(emptyId)}`, 15_000)
    await delay(350)

    // 拖动：把空口袋里的三息戒拖进次元袋（看到提示“放入「次元袋」”）
    const bagHead = rowBy(bagId).locator('.dt-main').first()
    let hinted = ''
    await dragGripTo(ringId, bagHead, { beforeUp: async () => { hinted = await page.getByTestId('ps-drag-hint').innerText() } })
    assert.match(hinted, /放入「次元袋」/, `拖进容器提示：${hinted}`)
    await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(ringId)})?.system?.container === ${JSON.stringify(bagId)}`, 15_000)
    await delay(400)
    await rowBy(ringId).scrollIntoViewIfNeeded(); await delay(150)
    await shot('12-拖进容器')

    // 再拖出来：落在顶层组头（容器外面），提示“从容器取出”
    await scrollBagTo('容器')
    const containerHead = page.locator('[data-testid=ps-bag-table] .dt-grp .dt-head').filter({ hasText: '容器' }).first()
    let outHinted = ''
    await dragGripTo(ringId, containerHead, { beforeUp: async () => { outHinted = await page.getByTestId('ps-drag-hint').innerText() } })
    assert.match(outHinted, /从容器取出/, `拖出提示：${outHinted}`)
    await waitStore(`!(person.sheet?.items?.find(i => i.id === ${JSON.stringify(ringId)})?.system?.container)`, 15_000)
    await delay(400)

    // 拖到自己里面的容器（次元袋 → 小皮袋）：禁止，松手不写
    await scrollBagTo('容器')
    const beforeForbidden = await get(`JSON.stringify(person.sheet.items.find(i => i.id === ${JSON.stringify(bagId)})?.system?.container ?? null)`)
    let badHint = ''
    const pouchHead = rowBy(pouchId).locator('.dt-main').first()
    await dragGripTo(bagId, pouchHead, { beforeUp: async () => {
      badHint = await page.getByTestId('ps-drag-hint').innerText()
      assert.equal(await rowBy(pouchId).getAttribute('data-drop'), 'forbidden')
      await shot('13-拖动禁止')
    } })
    assert.match(badHint, /不能放进/, `禁止提示：${badHint}`)
    const afterForbidden = await get(`JSON.stringify(person.sheet.items.find(i => i.id === ${JSON.stringify(bagId)})?.system?.container ?? null)`)
    assert.equal(afterForbidden, beforeForbidden, '禁止落点松手不能写入')

    // 撤销刚才的“拖出”：三息戒回到次元袋；再返回重开，关系还在
    await id('ps-undo').click()
    await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(ringId)})?.system?.container === ${JSON.stringify(bagId)}`, 15_000)
    await delay(350)
    await id('ps-back').click(); await openBag('爱丽丝')
    await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(ringId)})?.system?.container === ${JSON.stringify(bagId)} && person.sheet?.items?.find(i => i.id === ${JSON.stringify(ropeId)})?.system?.container === ${JSON.stringify(emptyId)}`, 15_000)
    await delay(400)
    await scrollBagTo('容器')
    await rowBy(bagId).getByTestId('ps-box-toggle').click(); await delay(200)
    await rowBy(emptyId).getByTestId('ps-box-toggle').click(); await delay(200)
    await scrollBagTo('容器'); await delay(150)
    await shot('14-重开还在')

    // 拉宽一行式：空容器也能展开、有拖动竖线；手机宽度靠按钮和 ⋯
    await page.setViewportSize({ width: 1900, height: 1000 }); await delay(300)
    if (await page.locator('[data-testid=ps-side]').isVisible().catch(() => false)) { await page.locator('.ps-side-toggle').click(); await delay(250) }
    await setWindowWidth(1740); await centerWindow(); await delay(400)
    await setGrouping('按类型分组'); await delay(250)
    assert.equal(await id('ps-bag-table').getAttribute('data-two-line'), null, '拉宽后应是一行式')
    await scrollBagTo('容器')
    if (await rowBy(emptyId).getByTestId('ps-box-toggle').getAttribute('aria-expanded') !== 'true') { await rowBy(emptyId).getByTestId('ps-box-toggle').click(); await delay(200) }
    assert.ok(await boxBy(emptyId, 'foot').getByTestId('ps-box-put').isVisible(), '一行式空容器也能展开放入')
    assert.ok(await rowBy(pouchId).getByTestId('ps-row-grip').isVisible(), '一行式也有拖动竖线')
    await page.setViewportSize({ width: 390, height: 900 }); await delay(400)
    await scrollBagTo('容器')
    if (await rowBy(emptyId).getByTestId('ps-box-toggle').getAttribute('aria-expanded') !== 'true') { await rowBy(emptyId).getByTestId('ps-box-toggle').click(); await delay(200) }
    assert.ok(await boxBy(emptyId, 'foot').getByTestId('ps-box-put').isVisible(), '手机上也能展开空容器并点放入现有物品')
    await rowBy(bagId).getByRole('button', { name: /更多操作/ }).click(); await delay(200)
    const phoneMenu = await page.locator('.trpg-dropdown [role=menuitem]').allInnerTexts()
    assert.ok(phoneMenu.some(x => /放到哪个容器/.test(x)), `手机上 ⋯ 里应有放到哪个容器：${JSON.stringify(phoneMenu)}`)
    await page.keyboard.press('Escape'); await delay(150)
    await page.setViewportSize({ width: 1480, height: 950 }); await delay(300)
    await setWindowWidth(960); await centerWindow(); await delay(300)
  })

  await run(6, async () => {
    await page.setViewportSize({ width: 1480, height: 950 }); await delay(300)
    await setGrouping('按类型分组'); await delay(250)
    const emptyId = await itemId('空口袋')
    assert.ok(emptyId)
    // 先给随身备钱，记下存档修订号：只打开转账页不写存档
    assert.equal(await get(`person.edit('走查备钱', [{ kind: 'set', path: 'system.currency.gp', value: 100 }, { kind: 'set', path: 'system.currency.sp', value: 10 }])`), true)
    await wait(`person.sheet?.system?.currency?.gp === 100 && person.sheet?.system?.currency?.sp === 10`)
    const beforeRev = await get('be.people.rev(camp.owner.ownerKey)')
    await scrollBagTo('容器')
    const bagRow = rowBy(bagId)
    const emptyRow = rowBy(emptyId)
    // 空口袋只有存入、没有取出
    await emptyRow.getByTestId('ps-box-toggle').click().catch(() => null)
    await delay(200)
    assert.equal(await boxBy(emptyId, 'coins').getByTestId('ps-box-withdraw').count(), 0)
    // 次元袋：[存入] 开转账页（随身 → 次元袋）
    if ((await boxBy(bagId, 'coins').count()) === 0) { await bagRow.getByTestId('ps-box-toggle').click(); await delay(250) }
    await boxBy(bagId, 'coins').getByTestId('ps-box-deposit').click()
    const pageModal = page.locator('.trpg-modal:visible .trpg-modal__page:not(.is-under)').last()
    await pageModal.getByTestId('currency-page').waitFor()
    assert.match(await pageModal.getByTestId('currency-page').innerText(), /转账/)
    const fromBtn = pageModal.getByRole('combobox', { name: '从', exact: true })
    assert.match(await fromBtn.innerText(), /爱丽丝 · 随身/)
    assert.match(await pageModal.getByTestId('coin-recipients').innerText(), /次元袋/)
    await pageModal.getByTestId('coin-input-gp').fill('12'); await delay(300)
    const preview = await pageModal.getByTestId('coin-transfer-result').innerText()
    assert.match(preview, /爱丽丝/)
    assert.match(preview, /100 → 88/)
    assert.match(preview, /次元袋/)
    assert.match(preview, /0 → 12/)
    assert.equal(await get('be.people.rev(camp.owner.ownerKey)'), beforeRev, '只打开转账页、预览不能写存档')
    await pageModal.getByTestId('coin-confirm').click()
    await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(bagId)})?.system?.currency?.gp === 12 && person.sheet?.system?.currency?.gp === 88`, 15_000)
    await delay(400)
    assert.match(await boxBy(bagId, 'coins').innerText(), /12 金币 GP/)
    assert.equal(await boxBy(bagId, 'coins').getByTestId('ps-box-withdraw').count(), 1)
    await shot('15-存入后容器')

    // [取出] 开转账页（次元袋 → 随身）：取 5 金币
    await boxBy(bagId, 'coins').getByTestId('ps-box-withdraw').click()
    await pageModal.getByTestId('currency-page').waitFor()
    assert.match(await pageModal.getByRole('combobox', { name: '从', exact: true }).innerText(), /次元袋/)
    assert.match(await pageModal.getByTestId('coin-recipients').innerText(), /爱丽丝/)
    await pageModal.getByTestId('coin-input-gp').fill('5'); await delay(300)
    const preview2 = await pageModal.getByTestId('coin-transfer-result').innerText()
    assert.match(preview2, /12 → 7/)
    assert.match(preview2, /88 → 93/)
    await shot('16-取出转账页')
    await pageModal.getByTestId('coin-confirm').click()
    await waitStore(`person.sheet?.items?.find(i => i.id === ${JSON.stringify(bagId)})?.system?.currency?.gp === 7 && person.sheet?.system?.currency?.gp === 93`, 15_000)
    await delay(400)
    assert.match(await boxBy(bagId, 'coins').innerText(), /7 金币 GP/)
  })

  assert.deepEqual(errors, [])
} finally {
  clearTimeout(timer)
  await context?.close()
  await new Promise(resolve => server.close(resolve))
}
