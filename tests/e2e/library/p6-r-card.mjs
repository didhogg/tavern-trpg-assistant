// P6 背包页 · C 单元（驾驶员 12-06）：快捷新建小窗（类型 · 名字 · 数量）与物品卡（头部条、开关、放在、说明 / 详情 / 活动 / 效果）。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-card-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-card'), { ...options, viewport: { width: 1480, height: 1040 } })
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
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '物品卡', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'cleric')
    await be.kernel.enter(owner)
    const built = await camp.backendWrite((k) => be.people.build(k, { name: '物品卡全测', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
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
    const want = [/^背包$/, /^材料包$/, /^轻弩$/, /^匕首$/, /^治疗药水$/, /^魔法飞弹魔杖$/, /^镣铐$/, /^撬棍$/]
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
  check('造数据：背包、材料包、轻弩、匕首、药水、魔杖、镣铐、撬棍都加上，匕首和药水放进了背包', added.got.length === 8 && added.bag && added.dagger && added.potion, JSON.stringify(added))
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
  const itemIds = () => S('s.items.map((i) => i.id)')

  // ---- C2 快捷新建：类型 · 名字 · 数量 ----
  const before = await itemIds()
  await page.getByRole('button', { name: '自定义物品' }).click(); await page.getByTestId('new-item').waitFor(); await settle(page, 400)
  await shot('01-快捷新建')
  check('自定义物品小窗有名称、大类、数量', (await page.getByTestId('new-name').count()) === 1 && (await page.getByTestId('new-quantity').count()) === 1 && (await page.getByTestId('new-kind').locator('option').count()) >= 6)
  await page.getByTestId('new-kind').selectOption('weapon'); await page.waitForFunction(() => { const s = document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid=new-subtype]'); return !!s && s.options.length >= 4 })
  check('大类选武器后，细分类有选项', (await page.getByTestId('new-subtype').count()) === 1 && (await page.getByTestId('new-subtype').locator('option').count()) >= 4)
  await page.getByTestId('new-name').fill('测试短剑'); await page.getByTestId('new-quantity').fill('2')
  await page.getByRole('switch', { name: '添加后打开物品卡' }).click()
  await page.getByTestId('new-add').click(); await page.getByTestId('item-card').waitFor(); await settle(page, 1500)
  const after = await itemIds()
  const madeId = after.find((i) => !before.includes(i))
  const newItem = await S(`s.items.find((i) => i.id === ${JSON.stringify(madeId)})`)
  check('建好了一件：名字 测试短剑、数量 2、类型 武器', newItem?.name === '测试短剑' && newItem?.system?.quantity === 2 && newItem?.type === 'weapon', JSON.stringify({ n: newItem?.name, q: newItem?.system?.quantity, t: newItem?.type }))
  check('建好后自动打开了物品卡，名字和数量是刚填的，新建窗已被换掉', (await page.getByTestId('ic-name').inputValue()) === '测试短剑' && (await page.getByTestId('ic-quantity').inputValue()) === '2' && (await page.getByTestId('new-item').count()) === 0)
  await shot('02-物品卡')

  // ---- C3 物品卡：头部条、开关、放在，保存一次写、一次撤销 ----
  check('物品卡有头部条 数量 重量 价格，开关 已装备 已鉴定，放在，页签 说明 详情 活动 效果 笔记 关联', (await page.getByTestId('ic-weight').count()) === 1 && (await page.getByTestId('ic-price').count()) === 1 && (await page.getByTestId('ic-equipped').count()) === 1 && (await page.getByTestId('ic-identified').count()) === 1 && (await page.getByTestId('ic-container').count()) === 1 && (await page.getByTestId('item-card').locator('.tabr-tab').allInnerTexts()).join('|').replace(/\s/g, '') === `说明|详情|活动${Object.keys(newItem?.system?.activities ?? {}).length || ''}|效果|笔记|关联`)
  await page.getByTestId('ic-weight').fill('4.5'); await page.getByTestId('ic-price').fill('7'); await page.getByTestId('ic-equipped').check()
  const sel = await page.getByTestId('ic-container').locator('option').allInnerTexts()
  check('「放在」里有不放进容器和背包', sel.includes('不放进容器') && sel.some((x) => /背包/.test(x)), JSON.stringify(sel))
  await page.getByTestId('ic-container').selectOption({ index: 1 })
  check('改了之后「保存」才能点，没点保存前人物没变', (await S(`s.items.find((i) => i.id === ${JSON.stringify(madeId)}).system.weight.value`)) !== 4.5)
  await page.getByTestId('ic-save').click(); await settle(page, 2200)
  const saved = await S(`(() => { const i = s.items.find((x) => x.id === ${JSON.stringify(madeId)}); return { w: i.system.weight.value, p: i.system.price.value, e: i.system.equipped, c: i.system.container } })()`)
  check('保存后：重量 4.5、价格 7、已装备、放进了背包', saved.w === 4.5 && saved.p === 7 && saved.e === true && !!saved.c, JSON.stringify(saved))
  check('保存后物品卡关了', (await page.getByTestId('item-card').count()) === 0)
  await page.evaluate(`${pinia}._s.get('person').undo()`); await settle(page, 2200)
  const undone = await S(`(() => { const i = s.items.find((x) => x.id === ${JSON.stringify(madeId)}); return { w: i.system.weight.value, e: i.system.equipped, c: i.system.container ?? null } })()`)
  check('一次撤销：重量、已装备、容器一起回去', undone.w !== 4.5 && undone.e === false && undone.c === null, JSON.stringify(undone))

  // ---- C3 详情页签：按类型的字段，没有载具字段 ----
  const row = table.getByTestId('ps-row').filter({ hasText: '测试短剑' }).first()
  await row.getByTestId('ps-row-expand').click(); await settle(page, 600)
  await row.getByTestId('ps-adjust').click(); await page.getByTestId('item-card').waitFor(); await settle(page, 1000)
  await page.getByTestId('tab-detail').click(); await settle(page, 600)
  const detail = await text(page.getByTestId('ic-detail'))
  await shot('03-详情页签')
  check('武器详情：有 熟练、武器属性、伤害 等官方字段，伤害栏没有露出英文字段名', /熟练/.test(detail) && /武器属性/.test(detail) && /伤害/.test(detail) && !/\b(number|denomination|modifiers|enabled|formula)\b/.test(detail), detail.slice(0, 300))
  // 驾驶员 12-10：编辑窗的选项读官方整页（official-form.ts）——伤害类型是官方中文选项，不再露存档里的英文编号
  check('武器详情：伤害类型是官方中文选项（穿刺 / 钝击 / 挥砍…），没有 piercing / bludgeoning 这类英文编号', /穿刺/.test(detail) && /挥砍/.test(detail) && !/\b(piercing|bludgeoning|slashing)\b/.test(detail), detail.slice(detail.indexOf('伤害'), detail.indexOf('伤害') + 160))
  check('武器详情：没有载具字段（船员、掩护）', !/船员|掩护|Crew|Cover/.test(detail), detail.slice(0, 200))
  await page.getByTestId('tab-desc').click(); await settle(page, 400)
  await shot('04-说明页签')
  await page.getByRole('button', { name: '取消' }).click(); await settle(page, 500)

  // ---- C5 活动页签：列表（编辑 / 删除 / 添加等动作单元）----
  const xbow = table.getByTestId('ps-row').filter({ hasText: '轻弩' }).first()
  await xbow.getByTestId('ps-row-expand').click(); await settle(page, 600)
  await xbow.getByTestId('ps-adjust').click(); await page.getByTestId('item-card').waitFor(); await settle(page, 1000)
  const nAct = await S('s.items.find((i) => i.name === "Light Crossbow") && Object.keys(s.items.find((i) => i.name === "Light Crossbow").system.activities ?? {}).length')
  await page.getByTestId('tab-acts').click(); await settle(page, 500)
  const listed = await page.getByTestId('ic-acts').locator('li').count()
  check('活动页签：列出轻弩的动作，数量和人物身上的一致', nAct >= 1 && listed === nAct, `身上 ${nAct}，列出 ${listed}`)
  const tabText = (await page.getByTestId('item-card').locator('.tabr-tab').allInnerTexts()).join('|').replace(/\s/g, '')
  check('页签标题带动作数量：活动 N', tabText.includes(`活动${nAct}`), tabText)
  await shot('05-活动页签')
  const cardActNames = await page.getByTestId('ic-acts').locator('li b').allInnerTexts()
  check('活动页签：动作名是中文（走和物品名同一条出口）', cardActNames.length === nAct && cardActNames.every((n) => /[一-鿿]/.test(n)), JSON.stringify(cardActNames))
  check('活动页签：每个动作一行，有编辑入口、收藏、⋯ 菜单，还有「添加动作」（编辑与增删复制在 p6-r-activity 测）', (await page.getByTestId('ia-open').count()) === nAct && (await page.getByTestId('ia-fav').count()) === nAct && (await page.getByTestId('ia-menu').count()) === nAct && (await page.getByTestId('ia-add').count()) === 1)

  // ---- 驾驶员 12-07：物品卡修订 ----
  // 名字、说明：起点是中文（人物页上显示的），不是存档里的英文原名
  const nameNow = await page.getByTestId('ic-name').inputValue()
  check('物品卡名字框显示中文（轻弩），不是存档里的 Light Crossbow', /轻弩/.test(nameNow) && !/Light Crossbow/.test(nameNow), nameNow)
  check('改名前保存按钮是灰的（没改字 = 不写）', await page.getByTestId('ic-save').isDisabled())
  await page.getByTestId('tab-desc').click(); await settle(page, 1000)
  const descRead = await text(page.getByTestId('ic-desc-body'))
  check('说明页读模式：显示中文资料，没有整段英文', /[一-鿿]/.test(descRead) && !/[A-Za-z]{4,}\s+[A-Za-z]{4,}\s+[A-Za-z]{4,}/.test(descRead), descRead.slice(0, 160))
  await page.getByTestId('ic-desc-edit').click(); await settle(page, 300)
  const descDraft = await page.getByTestId('ic-desc-text').inputValue()
  check('点「编辑说明」后输入框的起点是中文说明文字，不带来源行 / 价格重量那一块', /[一-鿿]/.test(descDraft) && !/玩家手册|PHB|GP/.test(descDraft) && !/[A-Za-z]{4,}\s+[A-Za-z]{4,}\s+[A-Za-z]{4,}/.test(descDraft), descDraft.slice(0, 120))
  check('没改字，保存按钮仍是灰的', await page.getByTestId('ic-save').isDisabled())
  await page.getByTestId('ic-desc-text').fill(`${descDraft}\n\n补充一句`); await page.getByTestId('ic-save').click(); await settle(page, 2200)
  const written = await S('(() => { const i = s.items.find((x) => x.name === "Light Crossbow"); return { html: i.system.description.value, flag: i.flags["tavern-trpg"]?.described } })()')
  check('保存后：说明写进了人物、记了「自己写的」标记', /补充一句/.test(written.html) && written.flag === true, JSON.stringify(written).slice(0, 200))
  // 再开一次：读模式显示写下的这份
  const xbow2 = table.getByTestId('ps-row').filter({ hasText: '轻弩' }).first()
  await xbow2.getByTestId('ps-adjust').click().catch(async () => { await xbow2.getByTestId('ps-row-expand').click(); await settle(page, 400); await xbow2.getByTestId('ps-adjust').click() })
  await page.getByTestId('item-card').waitFor(); await settle(page, 800)
  await page.getByTestId('tab-desc').click(); await settle(page, 400)
  check('再打开：读模式显示刚写的说明', /补充一句/.test(await text(page.getByTestId('ic-desc-body'))))
  // 详情：基础物品是中文下拉，识别符折进「高级」
  await page.getByTestId('tab-detail').click(); await settle(page, 800)
  const det2 = await text(page.getByTestId('ic-detail'))
  check('详情：基础物品显示中文（轻弩），不露英文内部码 lightcrossbow', /基础物品\s*轻弩/.test(det2) && !/lightcrossbow/i.test(det2), det2.slice(0, 220))
  check('详情：识别符不在正文里，折在「高级（内部编号…）」里；弹药类型不是英文码', !/识别符\s/.test(det2) && /高级/.test(det2) && !/crossbowBolt/.test(det2), det2.slice(-200))
  // 效果页：没有效果时说明白并给添加按钮
  await page.getByTestId('tab-effects').click(); await settle(page, 400)
  check('效果页：没有效果时写「这件物品没有附带效果」并有「添加效果」按钮', (await page.getByTestId('ic-effects-empty').count()) === 1 && (await page.getByTestId('ic-effect-add').count()) === 1)
  await shot('06-效果页空状态')
  await page.getByRole('button', { name: '取消' }).click(); await settle(page, 500)
  // 战利品、容器：页签只有 说明 / 详情，不会因为没有 activities 报错
  for (const [title, what] of [['撬棍', '战利品'], ['背包', '容器']]) {
    const r = table.getByTestId('ps-row').filter({ hasText: title }).first()
    if (!(await r.getByTestId('ps-row-expand').count())) { console.log('没找到行', title); continue }
    await r.getByTestId('ps-row-expand').click(); await settle(page, 500)
    await r.getByTestId('ps-adjust').click(); await page.getByTestId('item-card').waitFor(); await settle(page, 800)
    const tabsNow = (await page.getByTestId('item-card').locator('.tabr-tab').allInnerTexts()).map((x) => x.replace(/\s/g, '')).join('|')
    check(`${what}（${title}）的物品卡页签是 说明|详情，后面接 笔记|关联`, /^说明\|详情\|笔记\d*\|关联\d*$/.test(tabsNow), tabsNow)
    await page.getByTestId('tab-detail').click(); await settle(page, 500)
    check(`${what}详情页说明了类型，没有报错条`, /这件物品属于/.test(await text(page.getByTestId('ic-detail'))) && (await page.locator('.trpg-toast, [data-testid=toast]').filter({ hasText: '官方没有这个字段' }).count()) === 0)
    await page.getByRole('button', { name: '取消' }).click(); await settle(page, 500)
  }
  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, JSON.stringify(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 背包 C 单元')
