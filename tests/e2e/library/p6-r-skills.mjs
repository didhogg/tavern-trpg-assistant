// P6 技能卡（驾驶员 12-06）：属性页和侧栏共用一个组件 —— 标题 ▿ 筛选 + 搜索 · 表头与数值列对齐 · 被动列 · 右上铅笔（技能一览）·
// 改过的技能 ↺ 用回自动（单条 / 全部）· 单技能窗口按四栏 + 最下面被动调整值、栏间淡色细线、调整值输入框「不填 + 步进」· 熟练加值来源说明。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-skills-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-skills'), { ...options, viewport: { width: 1480, height: 1040 } })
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
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '技能卡', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'cleric')
    await be.kernel.enter(owner)
    const built = await camp.backendWrite((k) => be.people.build(k, { name: '技能全测', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
    return { built: built.built?.status }
  }, pinia)
  check('造数据：牧师', made.built === 'complete', JSON.stringify(made))
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.waitForSelector('[data-testid=pp-row]')
  await page.getByTestId('pp-row').first().click(); await page.getByTestId('ps-head').waitFor(); await settle(page, 1200)
  await page.getByTestId('ps-tab-attr').click(); await settle(page, 1200)

  const card = page.getByTestId('ps-attr-skills')
  const side = page.getByTestId('ps-side-skills-card')
  const rows = (c) => c.locator('.ps-skills li')
  const sk = (k) => S(`s.system.skills.${k}`)
  // 侧栏切到「技能」页
  const toSkillsTab = async () => { if (!(await side.count())) { await page.getByTestId('ps-side').getByRole('button', { name: '技能', exact: true }).click(); await settle(page, 500) } }
  await toSkillsTab()

  // ---- 表头、被动列、对齐 ----
  for (const [name, c] of [['属性页', card], ['侧栏', side]]) {
    check(`${name}：18 个技能`, (await rows(c).count()) === 18, String(await rows(c).count()))
    check(`${name}：表头有「加值」「被动」`, /加值\s*被动/.test(await text(c.locator('.sk-cols'))), await text(c.locator('.sk-cols')))
    const passive = await c.locator('.ps-skills li').first().locator('small').innerText()
    check(`${name}：被动值显示出来（不再空）`, /^\d+$/.test(passive.trim()), passive)
    const right = async (loc) => (await loc.evaluate((e) => e.getBoundingClientRect().right))
    const headBonus = await right(c.locator('.sk-cols span').nth(3)); const rowBonus = await right(c.locator('.ps-skills li b').first())
    const headPass = await right(c.locator('.sk-cols span').nth(4)); const rowPass = await right(c.locator('.ps-skills li small').first())
    check(`${name}：「加值」「被动」表头和下面数值右边对齐（差 ≤2px）`, Math.abs(headBonus - rowBonus) <= 2 && Math.abs(headPass - rowPass) <= 2, `${headBonus}/${rowBonus} ${headPass}/${rowPass}`)
    check(`${name}：有 ▿ 筛选、搜索框、右上铅笔`, (await c.getByTestId('sk-filter').count()) === 1 && (await c.getByTestId('sk-search').count()) === 1 && (await c.getByTestId('sk-table-edit').count()) === 1)
  }
  await shot('01-属性页和侧栏')

  // ---- 筛选与搜索（点一下就生效：全部 / 只看熟练项 / 六个属性）----
  await card.getByTestId('sk-filter').click(); await page.getByTestId('sk-pop').waitFor()
  const opts = await page.getByTestId('sk-pop').locator('.sk-opt').allInnerTexts()
  check('▿ 下拉按顺序列：全部 · 只看熟练项 · 六个属性', JSON.stringify(opts.map((x) => x.trim())) === JSON.stringify(['全部', '只看熟练项', '力量', '敏捷', '体质', '智力', '感知', '魅力']), JSON.stringify(opts))
  check('下拉里没有勾选框', (await page.getByTestId('sk-pop').locator('.trpg-check, input[type=checkbox]').count()) === 0)
  await page.getByTestId('sk-opt-int').click(); await settle(page, 300)
  check('点一下「智力」：下拉自己收起', (await page.getByTestId('sk-pop').count()) === 0)
  const intRows = await rows(card).evaluateAll((els) => els.map((e) => e.querySelector('.ps-skill-ab')?.textContent?.trim()))
  check('只剩智力技能', intRows.length > 0 && intRows.length < 18 && new Set(intRows).size === 1, JSON.stringify(intRows))
  check('筛选按钮标出现在的筛选「智力」', /智力/.test(await text(card.getByTestId('sk-filter'))))
  check('筛选后侧栏不受影响（各管各的，不持久）', (await rows(side).count()) === 18)
  await card.getByTestId('sk-filter').click(); await page.getByTestId('sk-opt-prof').click(); await settle(page, 300)
  const profRows = await rows(card).evaluateAll((els) => els.map((e) => e.querySelector('.ps-prof')?.dataset.level))
  check('点「只看熟练项」：每行都有熟练', profRows.length > 0 && profRows.every((l) => Number(l) > 0), JSON.stringify(profRows))
  await card.getByTestId('sk-filter').click(); await page.getByTestId('sk-opt-all').click(); await settle(page, 300)
  check('点「全部」：18 个回来', (await rows(card).count()) === 18)
  await card.getByTestId('sk-search').fill('奥'); await settle(page, 300)
  check('搜「奥」：只剩奥秘', (await rows(card).count()) === 1 && /奥秘/.test(await text(rows(card).first())), await text(card))
  await card.getByTestId('sk-search').fill('不存在的技能'); await settle(page, 300)
  check('搜不到：写「没有符合的技能」+ 清除筛选', (await card.getByTestId('sk-empty').count()) === 1)
  await card.getByTestId('sk-empty').getByRole('button', { name: '清除筛选' }).click(); await settle(page, 300)
  check('清除筛选连搜索一起清', (await rows(card).count()) === 18 && (await card.getByTestId('sk-search').inputValue()) === '')
  // 不持久：筛一下，切走再回来
  await card.getByTestId('sk-filter').click(); await page.getByTestId('sk-opt-str').click(); await settle(page, 300)
  await page.getByTestId('ps-tab-bag').click(); await settle(page, 600); await page.getByTestId('ps-tab-attr').click(); await settle(page, 900)
  check('切页再回来：筛选不记（18 个）', (await rows(page.getByTestId('ps-attr-skills')).count()) === 18)

  // ---- 熟练加值来源说明 ----
  check('熟练加值旁写来源「由总等级 N 得出」', /熟练加值由总等级 \d+ 得出/.test(await text(page.getByTestId('ps-prof-note'))), await text(page.getByTestId('ps-level')))

  // ---- 单技能窗口 ----
  check('没改过的时候没有 ↺', (await card.getByTestId('sk-revert-all').count()) === 0 && (await card.locator('[data-testid^=ps-revert-]').count()) === 0)
  await card.locator('.ps-skills li[data-key=arc]').hover()
  await card.getByLabel('奥秘设置').click(); await page.getByTestId('skill-dialog').waitFor(); await settle(page, 1200)
  const dlg = page.getByTestId('skill-dialog')
  const titles = await dlg.locator('.pf-sec-title').allInnerTexts()
  check('四栏标题按顺序：熟练与属性 · 调整值 · 掷骰范围与优势 · 全局调整值', JSON.stringify(titles.slice(0, 4)) === JSON.stringify(['熟练与属性', '调整值', '掷骰范围与优势', '全局调整值']), JSON.stringify(titles))
  const dtext = await text(dlg)
  check('文字改成「技能熟练等级」「技能检定调整值」「被动调整值」，没有「技能价值」折叠', /技能熟练等级/.test(dtext) && /技能检定调整值/.test(dtext) && /被动调整值/.test(dtext) && !/技能价值/.test(dtext) && !/(^|[^局])技能检定加值/.test(dtext) && !/被动加值/.test(dtext), dtext.slice(0, 300))
  const labels = await dlg.locator('.pf-label').allInnerTexts()
  check('被动调整值在最下面', /被动调整值/.test(labels[labels.length - 1] ?? ''), JSON.stringify(labels))
  check('顶上有「总 = 属性 + 熟练 + 调整值」', /总\s*\+?\d+\s*=/.test(await text(dlg.getByTestId('skill-sum'))), await text(dlg.getByTestId('skill-sum')))
  const border = await dlg.locator('.pf-sec + .pf-sec').first().evaluate((e) => getComputedStyle(e).borderTopWidth)
  check('栏与栏之间有细线', parseFloat(border) > 0, border)
  const ph = await dlg.locator('.pf-adjust-in').evaluateAll((els) => els.map((e) => e.placeholder))
  check('调整值输入框都是「不填」占位', ph.length >= 3 && ph.every((x) => x === '不填'), JSON.stringify(ph))
  await shot('02-技能窗口')
  const bonus = dlg.locator('#pf-system-skills-arc-roll-bonus')
  await bonus.locator('xpath=following-sibling::span//button').first().click(); await settle(page, 200)
  check('点上箭头：空 → 1', (await bonus.inputValue()) === '1')
  await bonus.locator('xpath=following-sibling::span//button').first().click(); await settle(page, 200)
  check('再点：1 → 2', (await bonus.inputValue()) === '2')
  await bonus.fill('1d4'); await settle(page, 200)
  check('仍可直接敲公式；公式时步进键不可用', (await bonus.inputValue()) === '1d4' && await bonus.locator('xpath=following-sibling::span//button').first().isDisabled())
  await bonus.fill('3')
  await dlg.locator('#pf-system-skills-arc-bonuses-passive').fill('2')
  await dlg.getByTestId('skill-save').click(); await page.getByTestId('skill-dialog').waitFor({ state: 'detached' }); await settle(page, 1800)
  const arc = await sk('arc')
  check('保存：检定调整值 3、被动调整值 2 写进官方数据，总 +3、被动 15', arc.roll.bonus === '3' && arc.bonuses.passive === '2' && arc.total === 3 && arc.passive === 15, JSON.stringify({ b: arc.roll.bonus, p: arc.bonuses.passive, t: arc.total, ps: arc.passive }))

  // ---- 用回自动 ----
  check('改过之后：卡片右侧出现 ↺（全部），奥秘那一行齿轮右边出现 ↺', (await card.getByTestId('sk-revert-all').count()) === 1 && (await card.getByTestId('ps-revert-arc').count()) === 1)
  check('只有改过的那一行有 ↺', (await card.locator('[data-testid^=ps-revert-]').count()) === 1)
  check('侧栏同样出现（同一个组件）', (await side.getByTestId('sk-revert-all').count()) === 1 && (await side.getByTestId('ps-revert-arc').count()) === 1)
  await shot('03-改过的技能')
  // 再改两项：熟练圈、关联属性
  const ath0 = (await sk('ath')).value; const ins0 = (await sk('ins')).ability
  await card.getByTestId('ps-prof-ath').click(); await settle(page, 1800)
  await card.locator('.ps-skills li[data-key=ins] .ps-skill-ab button').first().click(); await page.getByRole('menuitem', { name: '力量' }).click(); await settle(page, 1800)
  check('熟练圈、换属性后：运动、洞悉也有 ↺', (await card.getByTestId('ps-revert-ath').count()) === 1 && (await card.getByTestId('ps-revert-ins').count()) === 1)
  // 单条用回自动
  await card.getByTestId('ps-revert-arc').click(); await settle(page, 1800)
  const arc2 = await sk('arc')
  check('点奥秘的 ↺：只回奥秘（调整值、被动调整值都回去），其他两条还在', !arc2.roll.bonus && !arc2.bonuses.passive && arc2.total === 0 && (await card.getByTestId('ps-revert-ath').count()) === 1 && (await card.getByTestId('ps-revert-ins').count()) === 1 && (await card.getByTestId('ps-revert-arc').count()) === 0, JSON.stringify({ b: arc2.roll.bonus, p: arc2.bonuses.passive }))
  check('运动、洞悉还是改过的样子', (await sk('ath')).value !== ath0 && (await sk('ins')).ability === 'str')
  await page.getByTestId('ps-undo').click(); await settle(page, 1800)
  check('撤销：奥秘的改动又回来（3 / 2）', (await sk('arc')).roll.bonus === '3')
  // 总的用回自动
  await card.getByTestId('sk-revert-all').click(); await settle(page, 2200)
  const [a3, t3, i3] = [await sk('arc'), await sk('ath'), await sk('ins')]
  check('点总的 ↺：全部技能回到自动（熟练、属性、调整值都回去）', !a3.roll.bonus && !a3.bonuses.passive && t3.value === ath0 && i3.ability === ins0, JSON.stringify({ ath: [t3.value, ath0], ins: [i3.ability, ins0] }))
  check('全部回到自动后 ↺ 都消失', (await card.getByTestId('sk-revert-all').count()) === 0 && (await card.locator('[data-testid^=ps-revert-]').count()) === 0)
  await page.getByTestId('ps-undo').click(); await settle(page, 1800)
  check('撤销：全部回到自动 → 三处改动又回来', (await card.locator('[data-testid^=ps-revert-]').count()) === 3)
  await card.getByTestId('sk-revert-all').click(); await settle(page, 2200)

  // ---- 技能一览表 ----
  await card.getByTestId('sk-table-edit').click(); await page.getByTestId('pf-table').waitFor(); await settle(page, 1200)
  const trs = await page.locator('[data-testid=pf-table] .pf-table-row:not(.pf-table-head)').count()
  const heads = await text(page.locator('.pf-table-head'))
  check('一览表：18 行，列有熟练等级 / 属性 / 检定调整值 / 被动调整值', trs === 18 && /技能检定调整值/.test(heads) && /被动调整值/.test(heads), `${trs} ${heads}`)
  const order = await page.locator('.pf-table-row:not(.pf-table-head) .pf-table-name').allInnerTexts()
  const listOrder = await rows(card).locator('.ps-skill-name').allInnerTexts()
  check('一览表行的顺序和列表一样', JSON.stringify(order) === JSON.stringify(listOrder), JSON.stringify(order.slice(0, 4)))
  await shot('04-技能一览表')
  await page.locator('.pf-table-row[data-key=arc] input[id$=roll-bonus]').fill('2')
  await page.locator('.pf-table-row[data-key=his] input[id$=bonuses-passive]').fill('1')
  await page.getByTestId('pf-save').click(); await page.getByTestId('field-editor').waitFor({ state: 'detached' }); await settle(page, 2000)
  check('一次保存两个技能', (await sk('arc')).roll.bonus === '2' && (await sk('his')).bonuses.passive === '1')
  await page.getByTestId('ps-undo').click(); await settle(page, 1800)
  check('一条撤销：两处一起退回', !(await sk('arc')).roll.bonus && !(await sk('his')).bonuses.passive)

  console.log(`errors: ${JSON.stringify(errors)}`)
  check('没有页面报错', errors.filter((e) => !/gendata-nav/.test(e)).length === 0, JSON.stringify(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 技能卡')
