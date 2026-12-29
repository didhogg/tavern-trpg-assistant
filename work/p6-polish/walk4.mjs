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
await mkdir(shots, { recursive: true })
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
    await page.screenshot({ path: `${shots}/${engine}-${name}.png` })
  }
  const openBag = async name => {
    await page.getByRole('button', { name, exact: true }).click()
    await wait('person.sheet?.name === arg && !!person.glossary && !person.loading', name)
    await delay(300)
    await id('ps-tab-bag').click(); await id('ps-bag').waitFor()
  }
  const setGrouping = async label => {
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
      twoLine: table.hasAttribute('data-two-line'), frameW: frame.clientWidth, scrollW: frame.scrollWidth, overflowX: frame.scrollWidth > frame.clientWidth + 1,
      groups, nameCaps: table.querySelectorAll('[data-testid=ps-name-cap]').length,
      rowsVisible: [...table.querySelectorAll('li[data-testid=ps-row]')].filter(r => r.getClientRects().length && getComputedStyle(r).display !== 'none').length,
    }
  })
  const rowBy = idValue => page.locator(`[data-testid=ps-bag-table] li[data-testid=ps-row][data-id="${idValue}"]`).first()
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
    if (only ? !only.includes(String(n)) : engine === 'chrome' && n !== 2) return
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
    assert.equal(info.overflowX, false, `${tag} 出了横向滚动条 frameW=${info.frameW} scrollW=${info.scrollW}`)
    assert.ok(info.groups.length > 0, `${tag} 没有分组`)
    for (const g of info.groups) {
      const idx = g.cols.map(c => ORDER.indexOf(c))
      assert.ok(idx.every(i => i >= 0), `${tag} 组 ${g.label} 有不认识的栏 ${g.cols}`)
      assert.deepEqual(idx, [...idx].sort((a, b) => a - b), `${tag} 组 ${g.label} 栏顺序不对 ${g.cols}`)
      assert.equal(new Set(g.cols).size, g.cols.length, `${tag} 组 ${g.label} 有重复栏 ${g.cols}`)
      if (g.label !== '容器' && !g.cols.includes('容量')) { /* 混合组容器容量写在名字下面 */ } else if (g.label === '容器' || g.label === '次元袋') {
        // 单容器组可以只有容量栏
      }
      if (info.twoLine) assert.equal(g.headerHidden, true, `${tag} 两行式还有表头栏名 ${g.label}`)
      if (!info.twoLine) assert.equal(g.headerHidden, false, `${tag} 一行式表头栏名不见了 ${g.label}`)
    }
    return info
  }

  await run(1, async () => {
    // 默认窗口（960）states
    for (const [label, expectLabel] of [['按类型分组', '武器'], ['按细分类', '装备'], ['按容器', '随身'], ['不分组', ''], ['自定义分组', '任务道具']]) {
      await setGrouping(label)
      const info = await checkInvariants(`默认/${label}`)
      if (expectLabel === '随身') assert.equal(info.groups[0].label, '随身', `默认/${label} 第一组应是随身`)
      if (label === '按类型分组') {
        const weapon = info.groups.find(g => g.label === '武器'); assert.ok(weapon, JSON.stringify(info.groups))
        assert.ok(weapon.cols.includes('价格') && weapon.cols.includes('数量') && weapon.cols.includes('重量'), `武器栏：${weapon.cols}`)
        const equip = info.groups.find(g => g.label === '装备'); assert.ok(equip)
        assert.ok(!equip.cols.includes('命中') && !equip.cols.includes('公式'), `装备栏不该有命中/公式：${equip.cols}`)
        const container = info.groups.find(g => g.label === '容器'); assert.deepEqual(container.cols, ['容量'])
        assert.equal(info.twoLine, true, '默认窗口（内容区较窄）应当两行式')
        await scrollBagTo(null)
        await shot('01-默认-按类型两行')
      }
      if (label === '按细分类') {
        const subCount = await page.evaluate(() => {
          const root = document.querySelector('#trpg-assistant-root').shadowRoot
          return [...root.querySelectorAll('[data-testid=ps-bag-table] .dt-grp')].map(g => ({ label: g.querySelector(':scope > .dt-head .dt-fold b')?.textContent?.trim(), subs: g.querySelectorAll('.dt-subgroup-row').length }))
        })
        assert.ok(subCount.find(g => g.label === '装备')?.subs >= 2, JSON.stringify(subCount))
        assert.equal(subCount.find(g => g.label === '容器')?.subs, 0, '容器这一类不加细分类层')
        await scrollBagTo('装备')
        await shot('02-默认-按细分类两层')
      }
      if (label === '按容器') {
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
    await shot('04-拉宽-按类型一行')
    for (const label of ['按细分类', '按容器', '不分组', '自定义分组']) { await setGrouping(label); await checkInvariants(`拉宽/${label}`) }
    // 手机 390：两行式，五种分组都不横滚
    await page.setViewportSize({ width: 390, height: 900 }); await delay(500)
    for (const label of ['按类型分组', '按细分类', '按容器', '不分组', '自定义分组']) {
      await setGrouping(label)
      const info = await checkInvariants(`手机390/${label}`)
      assert.equal(info.twoLine, true, `手机390/${label} 应两行式`)
      if (label === '按类型分组') {
        const iconCount = await page.evaluate(() => {
          const root = document.querySelector('#trpg-assistant-root').shadowRoot
          return [...root.querySelectorAll('[data-testid=ps-bag-table] [data-testid=ps-row-icon]')].filter(e => e.getClientRects().length).map(e => ({ svg: !!e.querySelector('svg'), title: e.title }))
        })
        assert.ok(iconCount.length > 0 && iconCount.every(x => x.svg), JSON.stringify(iconCount))
        const sword = await rowBy(swordId).innerText()
        assert.match(sword, /祖传长剑 \+1/)
        assert.match(sword, /珍稀/)
        assert.match(sword, /次数/)
        assert.match(sword, /价格|金币 GP/) // 金币名由官方币种表给
        assert.equal(await rowBy(swordId).getByTestId('ps-row-fav').evaluate(el => getComputedStyle(el).display), 'none', '两行式里收藏收进展开区和菜单')
        assert.equal(await rowBy(swordId).getByTestId('ps-row-attune').evaluate(el => getComputedStyle(el).display), 'none', '两行式里同调收进展开区和菜单')
        await scrollBagTo(null)
        await shot('05-手机390-按类型两行')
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
    const iconTitle = await r.getByTestId('ps-row-icon').getAttribute('title')
    assert.equal(iconTitle, '物品')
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
    await r.locator('.dt-main').click({ position: { x: 90, y: 12 } }); await delay(300)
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
    assert.equal(await r.getByTestId('ps-row-rarity').count(), 1)
    assert.match(await r.getByTestId('ps-row-rarity').innerText(), /传说/)
    const after = (await r.innerText()).replace(/\s+/g, ' ')
    assert.match(after, /500/)
    assert.equal(await r.getByTestId('ps-open-lib').count(), 0) // 这件没有库引用；图标提示已带稀有度
    assert.match(await r.getByTestId('ps-row-icon').getAttribute('title'), /传说/)
    if (!(await r.locator('.dt-desc').count())) await r.locator('.dt-main').click({ position: { x: 90, y: 12 } }); await delay(300)
    assert.match(await r.locator('.dt-desc').innerText(), /SECRET_ORIGINAL_TEXT/)
    // 展开区和 ⋯ 里收藏、同调都点得到
    assert.equal(await r.getByTestId('ps-detail-fav').count(), 1)
    assert.equal(await r.getByTestId('ps-detail-attune').count(), 1)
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

  assert.deepEqual(errors, [])
} finally {
  clearTimeout(timer)
  await context?.close()
  await new Promise(resolve => server.close(resolve))
}
