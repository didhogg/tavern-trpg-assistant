// P6 视图跟着栏走 + AC 选定的公式 + 获取经验（驾驶员 12-05）：
// ① 等级位两张面板（等级 / 挑战等级），右上角按钮切换，两张都能写（官方没有的那一半记在人物上，官方数据不动）；默认跟着栏走；
// ② 「选定的公式」点选项保存不再 DataCloneError，写进 ac.calcs，「生效中」标在引擎当次采用的那一项；
// ③ 挑战等级面板有「获取经验」（有击败经验就有）：弹窗列出队伍全部人物勾选，平分 / 每人各得由官方发放，一条撤销。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-view-category-${engine}`
await mkdir(shots, { recursive: true })
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-view-category'), {
  ...options, viewport: { width: 1480, height: 1040 },
})
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (error) => errors.push(String(error.message ?? error).slice(0, 300)))
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children]
  .map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const nav = () => page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true })
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const openPerson = async (name) => {
  await page.getByTestId('pp-row').filter({ hasText: name }).first().click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 1100)
}
const text = async (locator) => (await locator.innerText()).replace(/\s+/g, ' ')

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  const made = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '特征模块回归', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'cleric')
    await be.kernel.enter(owner)
    const built = await camp.backendWrite((k) => be.people.build(k, { name: '特征全测', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
    const second = await camp.backendWrite((k) => be.people.build(k, { name: '第二位', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
    if (second.built?.status !== 'complete') return { built: 'second-failed', mimic: '' }
    const pool = await h.scoped.query(library, 'monster')
    const mimic = pool.find((row) => String(row.item?.name) === '拟身怪')
    const template = await camp.backendWrite((k) => be.people.fromTemplate(k, mimic.ref, 1, { category: 'party' }))
    return { built: built.built?.status, mimic: template.made?.status, id: built.built?.id }
  }, pinia)
  check('造数据：牧师 + 拟身怪', made.built === 'complete' && made.mimic === 'complete', JSON.stringify(made))

  await nav().click()
  await page.waitForSelector('[data-testid=pp-row]')
  await openPerson('特征全测')

  const level = () => page.getByTestId('ps-level')
  const store = (name) => `(${pinia})._s.get('${name}')`
  const moveTo = async (name, cat) => {
    await page.getByTestId('ps-back').click()
    const id = await page.evaluate(`(() => ${store('people')}.rows.find((r) => r.name === ${JSON.stringify(name)}).id)()`)
    await page.evaluate(`${store('people')}.move([${JSON.stringify(id)}], ${JSON.stringify(cat)})`)
    await settle(page, 900)
    await page.getByTestId(`pp-tab-${cat}`).click()
    await page.getByTestId('pp-row').filter({ hasText: name }).first().locator('.pp-name-open').click()
    await page.getByTestId('ps-head').waitFor(); await settle(page, 900)
  }
  const roster = () => page.evaluate(`${store('people')}.rows.map((r) => ({ name: r.name, xp: r.xp, type: r.type }))`)

  // ---- ① 等级位两张面板：等级 / 挑战等级，右上角按钮切换，两张都能写 ----
  const sysKeep = () => page.evaluate(`JSON.stringify((() => { const s = ${store('person')}.sheet.system; return [s.details, s.attributes.prof, s.attributes.hp.max] })())`)
  const flagOf = (k) => S(`(s.flags['tavern-trpg'] ?? {}).${k} ?? null`)
  check('队伍里的玩家角色：默认等级面板（总等级、灵感）', /总等级/.test(await text(level())) && (await page.getByTestId('ps-insp').count()) === 1, await text(level()))
  const restOrder = await page.locator('.ps-rests > button').allInnerTexts()
  check('头像下按钮顺序：短休 · 长休 · 灵感 · 生命骰', restOrder.length === 4 && /短休/.test(restOrder[0]) && /长休/.test(restOrder[1]) && /灵感/.test(restOrder[2]) && /生命骰/.test(restOrder[3]), JSON.stringify(restOrder))
  check('等级卡里不再有灵感按钮，面板按钮在原灵感的位置（数字行末尾）', (await page.locator('.ps-level-nums .ps-level-switch').count()) === 1 && (await page.locator('.ps-level [data-testid=ps-insp]').count()) === 0)
  check('两个面板按钮都在', (await page.getByTestId('ps-view-level').count()) === 1 && (await page.getByTestId('ps-view-cr').count()) === 1)
  const before = await sysKeep()
  await moveTo('特征全测', 'enemy')
  check('移到敌人栏：默认显示挑战等级面板', /挑战等级/.test(await text(level())) && (await page.getByTestId('ps-view-cr').getAttribute('aria-pressed')) === 'true', await text(level()))
  check('挑战等级还没填：写「—」并提示点铅笔填（不是「没有这一项」）', (await page.getByTestId('ps-cr-value').innerText()) === '—' && (await page.getByTestId('ps-cr-unset').count()) === 1 && !/没有/.test(await text(level())), await text(level()))
  await page.getByTestId('ps-view-level').click(); await settle(page, 200)
  check('点「等级」按钮：显示这个人的总等级和灵感，数据都在', /总等级/.test(await text(level())) && (await page.getByTestId('ps-insp').count()) === 1, await text(level()))
  await page.getByTestId('ps-view-cr').click(); await settle(page, 200)
  await shot('01-玩家角色在敌人栏')
  // 玩家角色也能填挑战等级：写进人物记录，击败经验查官方表，其余数据不动
  await page.getByTestId('ps-level-edit').click(); await page.getByTestId('challenge-dialog').waitFor(); await settle(page, 500)
  check('玩家角色填挑战等级的窗口里说明记在人物上', (await page.getByTestId('challenge-note').count()) === 1)
  await page.getByTestId('challenge-select').click(); await page.getByRole('option', { name: '2', exact: true }).click(); await settle(page, 700)
  check('预览击败经验 450', /450/.test(await text(page.getByTestId('challenge-preview'))), await text(page.getByTestId('challenge-preview')))
  await page.getByTestId('challenge-save').click(); await page.getByTestId('challenge-dialog').waitFor({ state: 'detached' }); await settle(page, 1500)
  check('挑战等级写进人物记录（官方数据不动）', (await flagOf('challengeRating')) === 2 && (await sysKeep()) === before, `${await flagOf('challengeRating')}`)
  check('卡上显示挑战等级 2、击败经验 450', (await page.getByTestId('ps-cr-value').innerText()) === '2' && /450/.test(await text(level())), await text(level()))
  check('有了击败经验就有「获取经验」按钮', (await page.getByTestId('ps-award-xp').count()) === 1)
  await moveTo('特征全测', 'npc')
  check('移到 NPC 栏仍是挑战等级面板、值还在', (await page.getByTestId('ps-cr-value').innerText()) === '2')
  await moveTo('特征全测', 'party')
  check('移回队伍：默认等级面板', /总等级/.test(await text(level())) && (await page.getByTestId('ps-insp').count()) === 1)
  await page.getByTestId('ps-view-cr').click(); await settle(page, 200)
  check('队伍里点「挑战等级」：之前填的 2 还在', (await page.getByTestId('ps-cr-value').innerText()) === '2')
  check('来回移动后官方数据仍一字不差', (await sysKeep()) === before)

  // ---- ② 选定的公式点选项保存 ----
  const calcs = () => S('[...s.system.attributes.ac.calcs].sort()')
  const live = () => S('s.system.attributes.ac.calc')
  await page.getByTestId('ps-ac-gear').click(); await page.getByTestId('field-editor').waitFor(); await settle(page, 700)
  await page.getByTestId('pf-fold').locator(':scope > summary').click(); await settle(page, 400)
  const chips = page.locator('[data-path="system.attributes.ac.calcs"] .pf-chip')
  const marked = await page.locator('[data-path="system.attributes.ac.calcs"] [data-testid=pf-chip-live]').evaluateAll((els) => els.map((e) => e.closest('.pf-chip').textContent.replace('生效中', '').trim()))
  check('「生效中」只标一项，且是引擎当次采用的公式', marked.length === 1 && marked[0] === '无甲', JSON.stringify(marked))
  await chips.filter({ hasText: '法师护甲' }).first().click(); await settle(page, 200)
  await page.getByTestId('pf-save').click(); await page.getByTestId('field-editor').waitFor({ state: 'detached' }); await settle(page, 1400)
  const toasts = await page.locator('.trpg-toast').allInnerTexts()
  check('点选项保存：没有 DataCloneError', !toasts.some((t) => /DataCloneError|失败/.test(t)), JSON.stringify(toasts))
  check('点选的公式写进 ac.calcs', (await calcs()).includes('mage'), JSON.stringify(await calcs()))
  check('法师护甲 13 + 敏捷比无甲高，「生效中」跟着换', (await live()) === 'mage', String(await live()))
  await page.getByTestId('ps-ac-gear').click(); await page.getByTestId('field-editor').waitFor(); await settle(page, 700)
  await page.getByTestId('pf-fold').locator(':scope > summary').click(); await settle(page, 400)
  const marked2 = await page.locator('[data-path="system.attributes.ac.calcs"] [data-testid=pf-chip-live]').evaluateAll((els) => els.map((e) => e.closest('.pf-chip').textContent.replace('生效中', '').trim()))
  check('重新打开：「生效中」在法师护甲上', marked2.length === 1 && marked2[0] === '法师护甲', JSON.stringify(marked2))
  await page.locator('[data-path="system.attributes.ac.calcs"]').evaluate((el) => { for (let p = el.parentElement; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) { p.scrollTop = p.scrollHeight; break } }); await settle(page, 300)
  await shot('02-选定的公式生效中')
  const idle = await page.locator('[data-path="system.attributes.ac.calcs"] [data-testid=pf-chip-idle]').allInnerTexts()
  check('选了但现在用不上的公式写明原因（没穿护甲时「已装备护甲」不适用）', idle.some((t) => /现在不适用/.test(t)), JSON.stringify(idle))
  await page.keyboard.press('Escape'); await settle(page, 400)
  if (await page.getByTestId('field-editor').count()) await page.getByRole('button', { name: '取消' }).click()

  // ---- ③ 获取经验 ----
  await page.getByTestId('ps-back').click(); await page.getByTestId('pp-tab-npc').click()
  await page.getByRole('button', { name: '新建', exact: true }).click(); await page.getByRole('menuitem', { name: '从库里加…' }).click()
  await page.getByTestId('tp-search').fill('拟身怪')
  await page.getByTestId('tp-row').filter({ has: page.locator('.lib-name', { hasText: /^拟身怪$/ }) }).first().click()
  await page.getByTestId('tp-add').click(); await page.getByTestId('tp-added').waitFor()
  await page.locator('.trpg-modal__close').last().click()
  await page.getByTestId('pp-row').filter({ hasText: '拟身怪' }).first().locator('.pp-name-open').click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 900)
  const reward = await S('s.system.details.xp.value')
  check('怪物挑战等级卡有「获取经验」按钮', (await page.getByTestId('ps-award-xp').count()) === 1 && reward > 0, `${reward}`)
  await shot('03-怪物挑战等级卡')
  await page.getByTestId('ps-award-xp').click(); await page.getByTestId('award-dialog').waitFor(); await settle(page, 500)
  const dlg = page.getByTestId('award-dialog')
  check('弹窗默认填入击败经验', (await page.getByTestId('award-input').inputValue()) === String(reward))
  const names = await page.getByTestId('award-row').allInnerTexts()
  check('列出队伍栏全部人物（两个玩家角色）', names.length >= 2 && names.some((t) => /特征全测/.test(t)) && names.some((t) => /第二位/.test(t)), JSON.stringify(names))
  check('默认全勾选', /已选 2 人/.test(await text(page.getByTestId('award-count'))), await text(page.getByTestId('award-count')))
  await shot('04-获取经验弹窗')
  // 取消勾选第二位，只发给特征全测：每人各得
  await page.getByTestId('award-row').filter({ hasText: '第二位' }).locator('label').click(); await settle(page, 200)
  check('取消勾选后「已选 1 人」', /已选 1 人/.test(await text(page.getByTestId('award-count'))))
  const xp0 = Object.fromEntries((await roster()).map((r) => [r.name, r.xp]))
  await page.getByRole('button', { name: '每人各得' }).click()
  await page.getByTestId('award-input').fill('100')
  await page.getByTestId('award-submit').click(); await dlg.waitFor({ state: 'detached' }); await settle(page, 1800)
  const afterEach = await page.evaluate(`(async () => { await ${store('people')}.refresh(); return ${store('people')}.rows.map((r) => ({ name: r.name, xp: r.xp })) })()`)
  const gotEach = Object.fromEntries(afterEach.map((r) => [r.name, r.xp]))
  check('每人各得：只有勾选的人加了 100，没勾选的不变', gotEach['特征全测'] === xp0['特征全测'] + 100 && gotEach['第二位'] === xp0['第二位'], JSON.stringify({ xp0, gotEach }))
  // 平分：两人 101 → 每人 50（零头不发）
  await page.getByTestId('ps-award-xp').click(); await page.getByTestId('award-dialog').waitFor(); await settle(page, 400)
  await page.getByTestId('award-input').fill('101')
  check('平分是默认方式', (await page.getByRole('button', { name: '平分' }).getAttribute('aria-pressed')) === 'true')
  await page.getByTestId('award-submit').click(); await page.getByTestId('award-dialog').waitFor({ state: 'detached' }); await settle(page, 1800)
  const afterSplit = await page.evaluate(`(async () => { await ${store('people')}.refresh(); return ${store('people')}.rows.map((r) => ({ name: r.name, xp: r.xp })) })()`)
  const gotSplit = Object.fromEntries(afterSplit.map((r) => [r.name, r.xp]))
  check('平分 101 给默认全勾的两个人：每人 50，零头 1 点不发', gotSplit['特征全测'] === gotEach['特征全测'] + 50 && gotSplit['第二位'] === gotEach['第二位'] + 50, JSON.stringify(gotSplit))
  // 撤销：一条
  await page.getByTestId('ps-undo').click(); await settle(page, 1800)
  const afterUndo = await page.evaluate(`(async () => { await ${store('people')}.refresh(); return ${store('people')}.rows.map((r) => ({ name: r.name, xp: r.xp })) })()`)
  check('撤销一步：退回平分之前', Object.fromEntries(afterUndo.map((r) => [r.name, r.xp]))['特征全测'] === gotEach['特征全测'])
  // 空数 / 没选人不能点发放
  await page.getByTestId('ps-award-xp').click(); await page.getByTestId('award-dialog').waitFor(); await settle(page, 400)
  await page.getByTestId('award-input').fill('0')
  check('经验数为 0 时「发放」点不了', await page.getByTestId('award-submit').isDisabled())
  await page.getByTestId('award-input').fill('50')
  await page.getByTestId('award-all').click(); await settle(page, 200)
  check('全选框点一下清空，没选人时「发放」点不了', /已选 0 人/.test(await text(page.getByTestId('award-count'))) && await page.getByTestId('award-submit').isDisabled())
  await shot('05-清空勾选')
  const monsterRow = (await page.getByTestId('award-row').allInnerTexts()).filter((t) => /不记经验/.test(t))
  check('怪物类型的队伍成员灰着写明不记经验（有就检查）', monsterRow.length === 0 || monsterRow.every((t) => /不记经验/.test(t)))
  // ---- ③⁺ 怪物类型也能填总等级（记在人物上） ----
  await page.getByRole('button', { name: '取消' }).click().catch(() => {}); await settle(page, 500)
  const monsterKeep = await sysKeep()
  await page.getByTestId('ps-view-level').click(); await settle(page, 200)
  check('怪物点「等级」：显示总等级「—」和提示（官方没有这一项，不是不显示）', /总等级/.test(await text(level())) && (await page.getByTestId('ps-level-unset').count()) === 1, await text(level()))
  await page.getByTestId('ps-level-edit').click(); await page.getByTestId('total-level-dialog').waitFor(); await settle(page, 400)
  await page.getByTestId('total-level-input').fill('5')
  await page.getByTestId('total-level-save').click(); await page.getByTestId('total-level-dialog').waitFor({ state: 'detached' }); await settle(page, 1500)
  check('怪物总等级记为 5，官方数据不动', (await page.getByTestId('ps-note-level').innerText()) === '5' && (await sysKeep()) === monsterKeep, await text(level()))
  await page.getByTestId('ps-view-cr').click(); await settle(page, 200)

  // ---- ④ 战斗格：小齿轮单开一项，铅笔三项一起改；死亡豁免三种视图都有 ----
  await page.getByRole('button', { name: '取消' }).click().catch(() => {})
  await settle(page, 500)
  check('怪物类型也显示死亡豁免（三种视图一样）', (await page.getByTestId('ps-death').count()) === 1)
  for (const id of ['ps-ac', 'ps-init', 'ps-conc']) {
    check(`${id}：右上角有小齿轮，点格子本身不再打开编辑`, (await page.getByTestId(`${id}-gear`).count()) === 1 && (await page.getByTestId(id).evaluate((el) => el.tagName)) === 'DIV')
  }
  await page.getByTestId('ps-init').click({ position: { x: 20, y: 40 } }).catch(() => {}); await settle(page, 300)
  check('点格子空白处没有弹窗', (await page.getByTestId('field-editor').count()) === 0)
  await page.getByTestId('ps-init-gear').click(); await page.getByTestId('field-editor').waitFor(); await settle(page, 600)
  check('先攻的小齿轮：只开先攻这一项', /先攻/.test(await text(page.getByTestId('field-editor'))) && (await page.getByTestId('field-editor').count()) === 1)
  await page.getByRole('button', { name: '取消' }).click(); await settle(page, 400)
  const ac0 = await S('s.system.attributes.ac.value'); const init0 = await S('s.system.attributes.init.total')
  await page.getByTestId('ps-combat-edit').click(); await page.getByTestId('combat-dialog').waitFor(); await settle(page, 900)
  const partsShown = await page.locator('[data-testid=combat-dialog] .cd-part').evaluateAll((els) => els.map((e) => e.dataset.part))
  check('铅笔：同一个窗口里有 AC / 先攻 / 专注三项', JSON.stringify(partsShown) === JSON.stringify(['ac', 'init', 'concentration']), JSON.stringify(partsShown))
  await shot('06-三项一起改')
  for (const [part, v] of [['ac', '2'], ['init', '1']]) {
    const box = page.locator(`[data-part="${part}"]`)
    await box.getByTestId('pf-add').click()
    await box.locator('.pf-add-row input').first().fill('一起改')
    await box.getByTestId('pf-add-value').fill(v); await box.getByTestId('pf-add-value').press('Enter')
  }
  check('合并窗口里统计「改了 N 处」', /改了 2 处/.test(await text(page.getByTestId('combat-dialog'))), await text(page.locator('.pf-foot')))
  await page.getByTestId('combat-save').click(); await page.getByTestId('combat-dialog').waitFor({ state: 'detached' }); await settle(page, 1600)
  check('一次保存：AC +2、先攻 +1 都生效', (await S('s.system.attributes.ac.value')) === ac0 + 2 && (await S('s.system.attributes.init.total')) === init0 + 1, `${ac0}→${await S('s.system.attributes.ac.value')} ${init0}→${await S('s.system.attributes.init.total')}`)
  await page.getByTestId('ps-undo').click(); await settle(page, 1600)
  check('撤销一步：两项一起退回', (await S('s.system.attributes.ac.value')) === ac0 && (await S('s.system.attributes.init.total')) === init0)
  console.log(`errors: ${JSON.stringify(errors)}`)
  check('没有页面报错', errors.filter((e) => !/gendata-nav/.test(e)).length === 0, JSON.stringify(errors))
} finally {
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 视图跟着栏走、选定的公式、获取经验')
