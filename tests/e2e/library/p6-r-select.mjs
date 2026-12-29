// P6 背包页 · D 单元（驾驶员 12-06）：选择模式与批量操作、自定义分组（新建 / 放进 / 改名 / 删除）、收藏行可改数量与打开物品卡。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-sel-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-sel'), { ...options, viewport: { width: 1480, height: 1040 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (error) => errors.push(String(error.message ?? error).slice(0, 300)))
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children]
  .map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const text = async (locator) => (await locator.innerText()).replace(/\s+/g, ' ')

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  const made = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '选择分组', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'cleric')
    await be.kernel.enter(owner)
    const built = await camp.backendWrite((k) => be.people.build(k, { name: '选择分组全测', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
    return { built: built.built?.status }
  }, pinia)
  check('造数据：牧师', made.built === 'complete', JSON.stringify(made))
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.waitForSelector('[data-testid=pp-row]')
  await page.getByTestId('pp-row').first().click(); await page.getByTestId('ps-head').waitFor(); await settle(page, 1200)

  // 在「行动」页（背包分部还没读）里加物品、把匕首和药水放进背包：这样第一次切到背包页就是「首次读」
  const added = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app'); const person = ps._s.get('person'); const be = app.svc().backend
    const p = await h.service.parsed('cn-official', 'item')
    const want = [/^背包$/, /^材料包$/, /^轻弩$/, /^匕首$/, /^治疗药水$/, /^魔法飞弹魔杖$/, /^镣铐$/]
    const got = []
    for (const re of want) {
      const hits = []
      for (let i = 0; i < p.items.length; i++) if (re.test(String(p.items[i].name))) hits.push(i)
      const pick = hits.find((i) => p.sources[i] === 'PHB') ?? hits[0]
      if (pick === undefined) continue
      await camp.backendWrite((k) => be.people.add(k, person.id, [{ set: 'cn-official', prop: 'item', hash: p.hashes[pick] }]))
      got.push(String(p.items[pick].name))
    }
    await person.reload()
    const items = person.sheet.items
    const idOf = (re) => items.find((i) => re.test(i.name))?.id
    const bag = idOf(/^Backpack$/); const dagger = idOf(/^Dagger$/); const potion = idOf(/Potion of/)
    if (bag && dagger) await person.edit('放进背包', [{ kind: 'item', itemId: dagger, path: 'system.container', value: bag }])
    if (bag && potion) await person.edit('放进背包', [{ kind: 'item', itemId: potion, path: 'system.container', value: bag }])
    const wand = idOf(/Wand of Magic Missiles/)
    if (wand) await person.edit('装备魔杖', [{ kind: 'item', itemId: wand, path: 'system.equipped', value: true }])
    return { got, bag: !!bag, dagger: !!dagger, potion: !!potion }
  }, pinia)
  check('造数据：背包、材料包、轻弩、匕首、药水、魔杖、镣铐都加上，匕首和药水放进了背包', added.got.length === 7 && added.bag && added.dagger && added.potion, JSON.stringify(added))
  await settle(page, 1500)

  // ---- 行动页：动作名走出口（有键的显示中文，不再露英文原文）----
  await page.getByTestId('ps-tab-action').click(); await settle(page, 1500)
  await page.getByTestId('ps-actions-expand').click(); await settle(page, 800)
  await shot('00-行动页展开')
  const actNames = (title) => page.getByTestId('ps-actions').getByTestId('ps-row').filter({ has: page.locator('.dt-title', { hasText: title }) }).first().locator('.dt-activities li b').allInnerTexts()
  console.log('行动页行：', JSON.stringify(await page.getByTestId('ps-actions').locator('.dt-title').allInnerTexts()))
  const wand = await actNames('魔法飞弹魔杖'); const potion = await actNames('治疗药水'); const shackles = await actNames('镣铐')
  check('行动页：魔杖里的动作名是中文（魔法飞弹）', wand.length > 0 && wand.every((n) => /[一-鿿]/.test(n)) && !wand.some((n) => /Magic Missile/.test(n)), JSON.stringify(wand))
  check('行动页：药水的动作名走了出口（中文包有键就是中文，不再是原文 Drink）', potion.length > 0 && potion.every((n) => /[一-鿿]/.test(n)), JSON.stringify(potion))
  // 镣铐的 Attempt Escape 等中文包里还没有译文（要驾驶员批复复核清单），按设计显示原文，不手写译名；这里只记录现状
  console.log('镣铐的动作名（译文待批复）：', JSON.stringify(shackles))


  await page.getByTestId('ps-tab-bag').click(); await page.getByTestId('ps-bag').waitFor(); await settle(page, 1800)
  const table = page.getByTestId('ps-bag-table')
  const row = (name) => table.getByTestId('ps-row').filter({ hasText: name }).first()
  const flag = (name) => S(`s.items.find((i) => i.name === ${JSON.stringify(name)}).flags?.['tavern-trpg']?.section ?? null`)
  const equipped = (name) => S(`s.items.find((i) => i.name === ${JSON.stringify(name)}).system.equipped`)
  const undo = async () => { await page.evaluate(`${pinia}._s.get('person').undo()`); await settle(page, 2200) }

  // ---- D1 选择模式 ----
  check('平时没有勾选框', (await table.getByTestId('ps-row-pick').count()) === 0 && (await page.getByTestId('sel-bar').count()) === 0)
  await page.getByTestId('ps-bag-select').click(); await settle(page, 600)
  check('点「选择」：每行前出现勾选框，底下出现批量操作条', (await table.getByTestId('ps-row-pick').count()) >= 3 && (await page.getByTestId('sel-bar').count()) === 1)
  await shot('01-选择模式')
  await row('轻弩').getByTestId('ps-row-pick').check(); await row('魔法飞弹魔杖').getByTestId('ps-row-pick').check(); await settle(page, 300)
  check('勾两件：条上写「已选 2 件」', /已选 2 件/.test(await text(page.getByTestId('sel-count'))))
  check('勾之前轻弩和魔杖都是装备着的', (await equipped('Light Crossbow')) === true && (await equipped('Wand of Magic Missiles')) === true)
  await page.getByTestId('sel-unequip').click(); await settle(page, 2200)
  check('批量卸下：两件都卸下了', (await equipped('Light Crossbow')) === false && (await equipped('Wand of Magic Missiles')) === false)
  await undo()
  check('一次撤销：两件一起回到装备着', (await equipped('Light Crossbow')) === true && (await equipped('Wand of Magic Missiles')) === true)
  const favs0 = await S('(s.system.favorites ?? []).length')
  await page.getByTestId('sel-fav').click(); await settle(page, 2200)
  check('批量收藏：侧栏收藏多了 2 条', (await S('(s.system.favorites ?? []).length')) === favs0 + 2)
  await undo()
  check('一次撤销：收藏回到原来', (await S('(s.system.favorites ?? []).length')) === favs0)
  const grpPick = table.getByTestId('ps-group-pick').first()
  await grpPick.click(); await settle(page, 300)
  const firstGroupRows = await table.locator('.dt-grp').first().getByTestId('ps-row').count()
  check('「全选本组」：这一组的行都勾上了', (await table.locator('.dt-grp').first().getByTestId('ps-row-pick').evaluateAll((els) => els.filter((e) => e.querySelector('input').checked).length)) === firstGroupRows, `组内 ${firstGroupRows} 行`)
  await page.getByTestId('sel-cancel').click(); await settle(page, 400)
  check('点「取消」：勾选框和批量操作条都没了', (await table.getByTestId('ps-row-pick').count()) === 0 && (await page.getByTestId('sel-bar').count()) === 0)

  // ---- D2 自定义分组 ----
  await page.getByRole('button', { name: '分组方式' }).click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '自定义分组' }).click(); await settle(page, 800)
  check('分组方式里有「自定义分组」，选了之后全部东西在「未分组」', (await table.locator('.dt-head b').allInnerTexts()).join('|').includes('未分组') && (await page.getByTestId('ps-new-section').count()) === 1)
  await shot('02-自定义分组')
  await page.getByTestId('ps-new-section').click(); await page.getByTestId('section-name-page').waitFor()
  await page.getByTestId('section-new-name').fill('常用'); await page.getByTestId('section-new-save').click(); await settle(page, 2200)
  check('新分组「常用」建好了：名单里有、页面上有一个空组并有提示', (await S("s.flags?.['tavern-trpg']?.sectionNames ?? []")).includes('常用') && (await page.getByTestId('ps-group-empty').count()) === 1)
  await page.getByTestId('ps-bag-select').click(); await settle(page, 400)
  await row('轻弩').getByTestId('ps-row-pick').check(); await row('魔法飞弹魔杖').getByTestId('ps-row-pick').check()
  await page.getByTestId('sel-section').click(); await page.getByTestId('section-page').waitFor(); await settle(page, 300)
  await page.getByRole('button', { name: '常用', exact: true }).click(); await page.getByRole('button', { name: '移过去' }).click(); await settle(page, 2400)
  check('批量移到「常用」：两件都进了这个分组', (await flag('Light Crossbow')) === '常用' && (await flag('Wand of Magic Missiles')) === '常用')
  await page.getByTestId('sel-cancel').click(); await settle(page, 400)
  const inGroup = await table.getByTestId('ps-bag-table-custom:常用').getByTestId('ps-row').count()
  check('页面上「常用」组里有这两件，空组提示没了', inGroup === 2 && (await page.getByTestId('ps-group-empty').count()) === 0, `组内 ${inGroup}`)
  await shot('03-分组里有东西')
  await page.getByRole('button', { name: '分组「常用」' }).click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '改名' }).click(); await page.getByTestId('section-name-page').waitFor()
  await page.getByTestId('section-new-name').fill('战斗用'); await page.getByTestId('section-new-save').click(); await settle(page, 2400)
  check('改名：名单和两件东西一起换成「战斗用」', (await flag('Light Crossbow')) === '战斗用' && (await flag('Wand of Magic Missiles')) === '战斗用' && (await S("s.flags['tavern-trpg'].sectionNames")).join() === '战斗用')
  await undo()
  check('一次撤销：名单和东西一起回到「常用」', (await flag('Light Crossbow')) === '常用' && (await S("s.flags['tavern-trpg'].sectionNames")).join() === '常用')
  await page.getByRole('button', { name: '分组「常用」' }).click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: /删除分组/ }).click(); await settle(page, 2400)
  check('删除分组：东西放回默认分组（没被删），名单里去掉', (await flag('Light Crossbow')) === null && (await S('s.items.some((i) => i.name === "Light Crossbow")')) && (await S("(s.flags['tavern-trpg'].sectionNames ?? []).length")) === 0)
  await undo()
  check('一次撤销：分组和里面的东西都回来了', (await flag('Light Crossbow')) === '常用' && (await S("s.flags['tavern-trpg'].sectionNames")).includes('常用'))
  await page.getByRole('button', { name: '分组方式' }).click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '按类型分组' }).click(); await settle(page, 600)
  check('换回「按类型分组」：官方的类型组还在（已放进自定义分组的东西照旧挪进同名组，和以前一样）', /消耗品|容器|战利品/.test(await text(table)) && /常用/.test(await text(table)))

  // ---- 批量删除 ----
  await page.getByTestId('ps-bag-select').click(); await settle(page, 400)
  const n0 = await S('s.items.length')
  await row('背包').getByTestId('ps-row-pick').check()
  await page.getByTestId('sel-remove').click(); await settle(page, 1500)
  check('只选了里面还有东西的背包：不删，说明原因', (await S('s.items.length')) === n0)
  await row('背包').getByTestId('ps-row-pick').uncheck(); await row('镣铐').getByTestId('ps-row-pick').check()
  await page.getByTestId('sel-remove').click(); await settle(page, 2400)
  check('选镣铐删除：少了一件，并且退出了选择模式', (await S('s.items.length')) === n0 - 1 && (await page.getByTestId('sel-bar').count()) === 0)
  await undo()
  check('一次撤销：镣铐回来了', (await S('s.items.length')) === n0)

  // ---- D3 收藏行 ----
  await row('轻弩').getByTestId('ps-row-fav').click(); await settle(page, 2200)
  if ((await page.getByTestId('ps-side').count()) === 0) { await page.getByRole('button', { name: /打开侧栏/ }).click(); await settle(page, 500) }
  const favBox = page.getByTestId('ps-favs')
  await favBox.waitFor()
  await shot('04-收藏行')
  const qtyIn = favBox.getByTestId('ps-fav-qty').locator('input')
  check('侧栏收藏行：轻弩有数量框，能改', (await qtyIn.count()) === 1)
  await qtyIn.fill('3'); await qtyIn.press('Enter'); await settle(page, 2200)
  check('在收藏行改数量：人物身上的轻弩数量变 3', (await S('s.items.find((i) => i.name === "Light Crossbow").system.quantity')) === 3)
  await favBox.getByTestId('ps-fav-open').first().click(); await page.getByTestId('item-card').waitFor(); await settle(page, 600)
  check('点收藏行的名字：打开这件物品的物品卡', (await page.getByTestId('ic-name').inputValue()) === 'Light Crossbow' || /轻弩/.test(await page.getByTestId('ic-name').inputValue()))
  await page.getByTestId('item-card').getByRole('button', { name: '取消' }).click(); await settle(page, 400)
  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, JSON.stringify(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 背包 D 单元')
