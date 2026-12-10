// P6 背包页 · A 单元（驾驶员 12-06）：读数修复与动作名。
// ① 放进容器的物品列在容器下（展开可见、能操作）；② 容量读得出（X / Y 磅、不限），切到背包页的第一次就有，不要先改一次才出现；
// ③ 背包里能看到动作：有「时间」列、展开里列活动、筛选里有 动作 / 附赠动作 / 反应（12-06 撤回先前「不显示」）；
// ④ 动作名走和物品名同一条出口：中文包里有键的显示中文（行动页验证）；⑤ 窄窗（约 420 宽）数量列还在。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-bag-a-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-bag'), { ...options, viewport: { width: 1480, height: 1040 } })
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
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '背包A', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'cleric')
    await be.kernel.enter(owner)
    const built = await camp.backendWrite((k) => be.people.build(k, { name: '背包A全测', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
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

  // ---- 背包页：第一次进 ----
  await page.getByTestId('ps-tab-bag').click(); await page.getByTestId('ps-bag').waitFor(); await settle(page, 1800)
  await shot('01-背包首次进')
  const table = page.getByTestId('ps-bag-table')
  const capCells = await table.locator('[data-col=capacity]').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()))
  check('容量：第一次切到背包页就读得出（背包「x / 30 磅」、材料包「0 / 不限」），不是「—」也不是 Infinity', capCells.length === 2 && capCells.some((c) => /\d+(\.\d+)? \/ 30 磅/.test(c)) && capCells.some((c) => /0 \/ 不限/.test(c)) && !capCells.some((c) => /Infinity|—/.test(c)), JSON.stringify(capCells))
  const boxes = await table.locator('.dt-box').count()
  check('容器行有展开箭头（背包里有东西）', boxes >= 1, `箭头 ${boxes}`)
  check('展开前，容器里的匕首不在顶层表里（不重复列）', (await table.locator('.dt-row[data-depth="1"]').count()) === 0)
  await table.locator('.dt-box').first().click(); await settle(page, 500)
  const inner = await table.locator('.dt-row[data-depth="1"]').evaluateAll((els) => els.map((e) => e.querySelector('.dt-title')?.textContent?.trim()))
  check('展开背包：里面是匕首和治疗药水（中文名）', inner.includes('匕首') && inner.some((n) => /治疗药水/.test(n ?? '')), JSON.stringify(inner))
  await shot('02-容器展开')
  const innerQty = await table.locator('.dt-row[data-depth="1"]').first().locator('[data-col=quantity] input').count()
  check('容器里的物品行同样有数量框（能原地改）', innerQty === 1)

  // ---- B 单元前半（12-06）：页面顺序、币种中文名、钱币管理窗、同调面板 ----
  const order = await page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; const root = r.querySelector('[data-testid=ps-bag]'); return [...root.children].map((e) => e.dataset.testid || e.className.split(' ')[0]) })
  const at = (k) => order.findIndex((x) => x.includes(k))
  check('背包页顺序：工具条 → 钱币同调 → 添加 → 负重 → 表', at('bar') >= 0 && at('bar') < at('money') && at('money') < at('addbar') && at('addbar') < at('ps-enc') && at('ps-enc') < at('table'), JSON.stringify(order))
  const coinLabels = await page.locator('[data-testid=ps-bag-money] .ps-coin small').allInnerTexts()
  check('钱币名字是中文加缩写（不再只有 PP GP）', coinLabels.length === 5 && coinLabels.every((x) => /[一-鿿]/.test(x) && /(PP|GP|EP|SP|CP)/.test(x)), JSON.stringify(coinLabels))
  await page.getByTestId('ps-bag-bar').scrollIntoViewIfNeeded(); await settle(page, 300)
  await shot('05-钱币同调行')
  const before = await S('JSON.stringify(s.system.currency)')
  await page.getByTestId('ps-coin-manage').click(); await page.getByTestId('currency-page').waitFor(); await settle(page, 300)
  check('点钱币管理：先开窗，钱没被换算', (await S('JSON.stringify(s.system.currency)')) === before)
  await shot('06-钱币管理窗')
  await page.keyboard.press('Escape'); await settle(page, 400)
  await page.getByTestId('ps-attune-count').click(); await page.getByTestId('attune-page').waitFor(); await settle(page, 300)
  const attText = await text(page.getByTestId('attune-page'))
  check('同调面板：写着 同调 x / y，列出已同调与等着同调的区块', /同调 \d+ \/ \d+/.test(attText) && /已同调/.test(attText) && /需要同调、还没同调/.test(attText), attText)
  await shot('07-同调面板')
  await page.keyboard.press('Escape'); await settle(page, 400)

  // ---- 背包里能看到动作（驾驶员 12-06 撤回「背包不显示动作」）----
  // 「时间」列在不在取决于窗口宽度（窄就先收），列的登记与收列次序由单元测试 bag-columns 管
  await page.getByTestId('ps-bag-expand').click(); await settle(page, 800)
  const acts = await table.locator('.dt-activities li b').evaluateAll((els) => els.map((e) => e.textContent.trim()))
  check('展开后背包里列出物品的动作（有动作的物品至少一个）', acts.length > 0, JSON.stringify(acts))
  await shot('03-全部展开')
  await page.getByTestId('ps-bag-filters').click(); await settle(page, 300)
  const filters = await text(page.locator('[data-testid=ps-bag] .dt-filters'))
  check('筛选里有 动作 / 附赠动作 / 反应，也有 已装备 与 魔法', /动作/.test(filters) && /反应/.test(filters) && /已装备/.test(filters) && /魔法/.test(filters), filters)
  const gap = await S('s.view.parts.inventory.listControls.filters.map((f) => f.key)')
  check('官方数据没改：官方筛选里有 action', Array.isArray(gap) && gap.includes('action'), JSON.stringify(gap))

  // ---- B 单元后半（12-06 D4）：行按钮、展开两层、⋯ 瘦身、放到哪个容器 ----
  const xbow = table.getByTestId('ps-row').filter({ hasText: '轻弩' }).first()
  const link = xbow.locator('button.dt-title--link')
  check('带库引用的名字带下划线、是链接（点了看库条目）', (await link.count()) === 1 && (await link.evaluate((el) => getComputedStyle(el).textDecorationLine)) === 'underline', JSON.stringify({ n: await link.count(), d: await xbow.locator('.dt-detail').count() }))
  check('行上有 ★ 收藏 与 📖 展开', (await xbow.getByTestId('ps-row-fav').count()) === 1 && (await xbow.getByTestId('ps-row-expand').count()) === 1)
  const open1 = await xbow.getByTestId('ps-facts').innerText()
  check('展开最上面是「这一件」：数量、重量等当前值', /这一件/.test(open1) && /数量 1/.test(open1), open1)
  check('展开底下只有「调整这件物品」，没有「在库里打开」按钮（驾驶员 12-07）', (await xbow.getByTestId('ps-adjust').count()) === 1 && !/在库里打开/.test(await xbow.innerText()))
  await xbow.getByTestId('ps-row-fav').click(); await settle(page, 1800)
  check('点 ★：收藏到侧栏（官方 favorites 里有这件），按钮变成已收藏', (await S('(s.system.favorites ?? []).length')) === 1 && (await xbow.getByTestId('ps-row-fav').getAttribute('aria-pressed')) === 'true')
  await xbow.getByTestId('ps-row-fav').click(); await settle(page, 1800)
  check('再点 ★：取消收藏', (await S('(s.system.favorites ?? []).length')) === 0)
  await xbow.getByRole('button', { name: /更多操作/ }).click(); await settle(page, 400)
  const menuItems = await page.getByRole('menuitem').allInnerTexts()
  check('⋯ 菜单瘦身：有 查看资料 / 编辑这件物品 / 放到哪个容器… / 复制一份 / 删除，没有 收藏 / 装备 / 同调 / 查看说明', ['查看资料', '编辑这件物品', '放到哪个容器…', '复制一份', '删除'].every((x) => menuItems.includes(x)) && !menuItems.some((x) => /收藏|装备|卸下|同调|查看说明|收起说明/.test(x)), JSON.stringify(menuItems))
  await page.keyboard.press('Escape'); await settle(page, 300)
  const dagger = table.locator('.dt-row[data-depth="1"]').filter({ hasText: '匕首' }).first()
  await dagger.getByRole('button', { name: /更多操作/ }).click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '放到哪个容器…' }).click(); await page.getByTestId('place-page').waitFor(); await settle(page, 300)
  await page.getByTestId('place-none').click(); await page.getByTestId('place-save').click(); await settle(page, 2200)
  check('放到哪个容器：选「不放进容器」，匕首出了背包', (await S('s.items.find((i) => i.name === "Dagger").system.container ?? null')) === null && (await table.locator('.dt-row[data-depth="1"]').filter({ hasText: '匕首' }).count()) === 0)
  await shot('08-行按钮与展开')

  // ---- 驾驶员 12-07：容器放进另一个容器后，「全部展开」要连里面一层层都展开 ----
  await page.evaluate(async (P) => {
    const ps = eval(P); const person = ps._s.get('person'); const it = person.sheet.items; const id = (re) => it.find((i) => re.test(i.name))?.id
    await person.edit('材料包放进背包', [{ kind: 'item', itemId: id(/Pouch/), path: 'system.container', value: id(/^Backpack$/) }])
    await person.edit('匕首放进材料包', [{ kind: 'item', itemId: id(/^Dagger$/), path: 'system.container', value: id(/Pouch/) }])
  }, pinia)
  await settle(page, 1500)
  const bar = page.getByTestId('ps-bag-expand')
  if (/全部收起/.test(await bar.innerText())) { await bar.click(); await settle(page, 400) }
  await bar.click(); await settle(page, 1000)
  const deep = await table.locator('.dt-row').evaluateAll((els) => els.map((e) => [e.dataset.depth ?? '0', e.querySelector('.dt-title')?.textContent?.trim() ?? '']))
  check('容器套容器：点「全部展开」，背包里列出材料包，材料包里再列出匕首（两层都展开）', deep.some(([d, n]) => d === '1' && /材料包/.test(n)) && deep.some(([d, n]) => d === '2' && n === '匕首'), JSON.stringify(deep))
  await bar.click(); await settle(page, 600)
  check('再点「全部收起」：套娃的容器也一起收起', (await table.locator('.dt-row[data-depth="1"], .dt-row[data-depth="2"]').count()) === 0)
  await bar.click(); await settle(page, 600)

  // ---- 窄窗：数量最后收 ----
  await page.setViewportSize({ width: 420, height: 900 }); await settle(page, 1200)
  await table.scrollIntoViewIfNeeded(); await settle(page, 400)
  await shot('04-窄窗')
  const crossbow = table.getByTestId('ps-row').filter({ hasText: '轻弩' }).first()
  check('窄窗（约 420 宽）：轻弩行的数量框还在', (await crossbow.locator('[data-col=quantity] input').count()) === 1)
  // 从库里加一件物品：作者一题都没问，直接写进去，不闪「加上X会带来」那一页（驾驶员 12-07）
  await page.evaluate(() => { const root = document.querySelector('#trpg-assistant-root').shadowRoot; window.__sawReady = false; window.__sawAsk = false; window.__sawAdded = false; new MutationObserver(() => { if (root.querySelector('[data-testid=ask-ready]')) window.__sawReady = true; const ask = root.querySelector('[data-testid=import-ask]'); if (ask && ask.offsetParent) window.__sawAsk = true; if ([...root.querySelectorAll('.trpg-toasts *')].some((n) => /已加上/.test(n.textContent ?? ''))) window.__sawAdded = true }).observe(root, { childList: true, subtree: true, attributes: true }) })
  const itemsBefore = await S("s.items.length")
  await page.getByTestId('ps-bag-add').click(); await page.getByTestId('ip-search').waitFor()
  await page.getByTestId('ip-search').fill('Rope'); await settle(page, 600)
  await page.getByTestId('ip-row').first().click(); await settle(page, 500)
  await page.getByTestId('ip-add').click(); await settle(page, 2500)
  const sawReady = await page.evaluate(() => window.__sawReady)
  check('从库里加一件物品：直接加进去，没有闪出「会带来」确认页', (await S("s.items.length")) === itemsBefore + 1 && sawReady === false, JSON.stringify({ itemsBefore, sawReady }))
  // P7-8 ①：作者没问题的不换页——问答页（含「作者正在准备下一步…」）从头到尾不露面，选择页按钮显示「正在加…」，加完提示「已加上」
  const seen = await page.evaluate(() => ({ ask: window.__sawAsk, added: window.__sawAdded }))
  check('从库里加一件物品：问答页一直没露面，加完提示「已加上」', seen.ask === false && seen.added === true, JSON.stringify(seen))
  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, JSON.stringify(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 背包 A 单元')
