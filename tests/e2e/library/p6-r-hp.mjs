// P6 生命模块前端（2026-12-05）：生命骰在长休下面、血量原地直接改新数字（红色、浅框、不飘字）、临时值按钮与弹窗、血量条红 + 黄、
// 三种页面宽度不遮挡不贴边、生命骰弹窗不再显示 dd8、最大生命弹窗（组成 / 调整值 / 高级折叠 / 数字加减框）。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-hp-${engine}`
await mkdir(shots, { recursive: true })
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-hp'), {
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
const closeModal = async () => { if (await page.locator('.trpg-modal').count()) { await page.locator('.trpg-modal__close').last().click(); await settle(page, 300) } }
const rect = async (loc) => { const b = await loc.boundingBox(); return b && { ...b, bottom: b.y + b.height, right: b.x + b.width } }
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
    const pool = await h.scoped.query(library, 'monster')
    const mimic = pool.find((row) => String(row.item?.name) === '拟身怪')
    const template = await camp.backendWrite((k) => be.people.fromTemplate(k, mimic.ref, 1, { category: 'party' }))
    for (let i = 0; i < 5; i += 1) await camp.backendWrite((k) => be.people.fromTemplate(k, mimic.ref, 1, { category: 'party' }))
    return { built: built.built?.status, mimic: template.made?.status, id: built.built?.id }
  }, pinia)
  check('造数据：牧师 + 拟身怪', made.built === 'complete' && made.mimic === 'complete', JSON.stringify(made))

  await nav().click()
  await page.waitForSelector('[data-testid=pp-row]')
  await openPerson('特征全测')

  const hpNow = () => page.getByTestId('ps-hp-now')
  const hpValue = () => S('s.system.attributes.hp.value')
  const hpMax = () => S('s.system.attributes.hp.max')
  const resolved = (variable) => page.evaluate((v) => { const host = [...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('.ps-vitals')][0]; const el = document.createElement('i'); el.style.color = `var(${v})`; host.appendChild(el); const c = getComputedStyle(el).color; el.remove(); return c }, variable)
  const colorOf = (loc, prop = 'color') => loc.evaluate((el, p) => getComputedStyle(el)[p], prop)
  const meet = (a, b) => a && b && a.x < b.right - 1 && b.x < a.right - 1 && a.y < b.bottom - 1 && b.y < a.bottom - 1
  await shot('00-vitals')

  // ---- 生命骰在短休 / 长休下面 ----
  const [rl, hd, vit] = await Promise.all([rect(page.getByTestId('ps-long-rest')), rect(page.getByTestId('ps-hd')), rect(page.locator('.ps-vitals'))])
  check('生命骰按钮在长休下面、左边对齐、宽度一样', hd.y >= rl.bottom - 1 && Math.abs(hd.x - rl.x) <= 2 && Math.abs(hd.width - rl.width) <= 2, JSON.stringify({ rl, hd }))
  check('生命骰按钮不在生命卡里了', !meet(hd, vit) && await page.locator('.ps-vitals').getByTestId('ps-hd').count() === 0)
  check('生命卡里原来生命骰的位置是「临时值」按钮', /临时值/.test(await text(page.locator('.ps-vital-rows > :first-child'))))

  // ---- 原地改数字：浅色框、大小不变、不飘小字 ----
  const maxHp = await hpMax()
  const cardBefore = await rect(page.locator('.ps-vitals'))
  const numBefore = await rect(hpNow())
  check('血量数字是红色（色板 --danger-text）', await colorOf(hpNow()) === await resolved('--danger-text'), await colorOf(hpNow()))
  await hpNow().click()
  const input = page.getByTestId('ps-hp-input')
  await input.waitFor()
  const numIn = await rect(input)
  check('点一下：数字原地变成输入框，里面是现在的数字', (await input.inputValue()) === String(maxHp), await input.inputValue())
  check('输入框和数字同位置同大小（±6px）', Math.abs(numIn.x - numBefore.x) <= 6 && Math.abs(numIn.y - numBefore.y) <= 6 && Math.abs(numIn.height - numBefore.height) <= 6 && Math.abs(numIn.width - numBefore.width) <= 10, JSON.stringify({ numBefore, numIn }))
  const cardDuring = await rect(page.locator('.ps-vitals'))
  check('编辑时生命卡高度不变（没有大框、没有飘出的小字）', Math.abs(cardDuring.height - cardBefore.height) <= 2 && await page.getByTestId('ps-hp-hint').count() === 0, JSON.stringify({ cardBefore, cardDuring }))
  check('输入框是浅色细框，不是金色粗边', await colorOf(input, 'borderTopWidth') === '1px' && await colorOf(input, 'borderTopColor') === await resolved('--line-ctrl'), `${await colorOf(input, 'borderTopWidth')} ${await colorOf(input, 'borderTopColor')}`)
  check('输入框里的数字也是红色', await colorOf(input) === await resolved('--danger-text'))
  await shot('01-editing')
  await input.fill('a8b'); await settle(page, 100)
  check('只收数字（字母被去掉）', (await input.inputValue()) === '8', await input.inputValue())
  await input.press('Enter'); await settle(page, 1400)
  check('回车：生命直接写成新数字 8', (await hpValue()) === 8 && (await text(hpNow())) === '8', String(await hpValue()))
  await hpNow().click(); await page.getByTestId('ps-hp-input').fill('5'); await page.getByTestId('ps-hp-input').press('Escape'); await settle(page, 600)
  check('Esc：不写入，回到原数字', (await hpValue()) === 8 && await page.getByTestId('ps-hp-input').count() === 0)
  await hpNow().click(); await page.getByTestId('ps-hp-input').fill('4'); await page.locator('.ps-card-label').filter({ hasText: '生命值' }).click(); await settle(page, 1400)
  check('点框外：写入新数字 4', (await hpValue()) === 4, String(await hpValue()))
  await hpNow().click(); await page.getByTestId('ps-hp-input').fill('999'); await page.getByTestId('ps-hp-input').press('Enter'); await settle(page, 1400)
  check('超过上限：收成上限', (await hpValue()) === maxHp, `${await hpValue()} / ${maxHp}`)
  await hpNow().click(); await page.getByTestId('ps-hp-input').fill(''); await page.getByTestId('ps-hp-input').press('Enter'); await settle(page, 600)
  check('空着回车：不写入', (await hpValue()) === maxHp)
  await hpNow().click(); await page.getByTestId('ps-hp-input').fill('3'); await page.getByTestId('ps-hp-input').press('Enter'); await settle(page, 1400)
  check('血量条红色那段变短了', (await rect(page.locator('.ps-hp-cur'))).width < (await rect(page.getByTestId('ps-hp-bar'))).width * 0.6)
  check('血量条红色用 --danger-text', await colorOf(page.locator('.ps-hp-cur'), 'backgroundColor') === await resolved('--danger-text'))

  // ---- 临时值：按钮 + 弹窗，写入后条和标记直接反馈 ----
  check('没有临时值时：没有标记、没有黄段', await page.getByTestId('ps-hp-temp').count() === 0 && await page.locator('.ps-hp-tmp').count() === 0)
  await page.getByTestId('ps-temp-btn').click(); await page.getByTestId('ps-temp-dialog').waitFor(); await settle(page, 400)
  await shot('02-temp-dialog')
  check('弹窗有临时生命、临时上限两项', await page.getByTestId('ps-temp-input').isVisible() && await page.getByTestId('ps-tempmax-input').isVisible())
  await page.getByTestId('ps-temp-input').fill('3'); await page.getByTestId('ps-tempmax-input').fill('-4')
  await page.getByTestId('ps-temp-save').click(); await page.getByTestId('ps-temp-dialog').waitFor({ state: 'detached' }); await settle(page, 1400)
  check('保存：人物临时生命 3、临时上限 −4', (await S('s.system.attributes.hp.temp')) === 3 && (await S('s.system.attributes.hp.tempmax')) === -4)
  check('数字旁出现标记「+3 临时」「上限 −4」', /\+3 临时/.test(await text(page.getByTestId('ps-hp-temp'))) && /上限 −4/.test(await text(page.getByTestId('ps-hp-tempmax'))))
  check('临时标记是金黄色（--accent）', await colorOf(page.getByTestId('ps-hp-temp'), 'backgroundColor') === await resolved('--accent'))
  check('血量条出现黄段和斜纹尾，黄段是金黄色', (await rect(page.locator('.ps-hp-tmp'))).width > 2 && (await rect(page.locator('.ps-hp-cut'))).width > 2 && await colorOf(page.locator('.ps-hp-tmp'), 'backgroundColor') === await resolved('--accent'))
  check('「临时值」按钮变金黄并显示数值', await page.getByTestId('ps-temp-btn').getAttribute('data-set') !== null && /\+3/.test(await text(page.getByTestId('ps-temp-btn'))) && /上限 −4/.test(await text(page.getByTestId('ps-temp-btn'))))
  await shot('03-temp-set')
  await page.getByTestId('ps-undo').click(); await settle(page, 1500)
  check('一次撤销：临时生命和临时上限一起回去（一条记录）', (await S('s.system.attributes.hp.temp')) === 0 && (await S('s.system.attributes.hp.tempmax')) === 0)
  await page.getByTestId('ps-redo').click(); await settle(page, 1500)

  // ---- 三种页面宽度：标记不被遮挡，血量条不贴边 ----
  const widths = [1480, 1100, 820, 560, 420]
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: 1040 }); await settle(page, 700)
    const card = await rect(page.locator('.ps-vitals'))
    const bar = await rect(page.getByTestId('ps-hp-bar'))
    const kids = []
    for (const loc of [page.locator('.ps-hp-line'), page.getByTestId('ps-hp-temp'), page.getByTestId('ps-hp-tempmax'), ...(await page.locator('.ps-vital-row').all())]) kids.push(await rect(loc))
    const overlap = []
    for (let i = 0; i < kids.length; i += 1) for (let j = i + 1; j < kids.length; j += 1) if (meet(kids[i], kids[j]) && !(i < 3 && j < 3)) overlap.push([i, j])
    check(`宽 ${w}：标记和那一排小按钮互不遮挡`, overlap.length === 0, JSON.stringify(overlap))
    check(`宽 ${w}：血量条左右离卡片边框 ≥ 12px`, bar.x - card.x >= 12 && card.right - bar.right >= 12, JSON.stringify({ card, bar }))
    check(`宽 ${w}：血量条和数字之间留得出空隙，下面也不贴卡片底边`, bar.y - (await rect(page.locator('.ps-hp-line'))).bottom >= 4 && card.bottom - Math.max(...kids.map((k) => k.bottom), bar.bottom) >= 8, JSON.stringify({ card, bar }))
    check(`宽 ${w}：生命卡里的东西都在卡片里（不溢出）`, kids.every((k) => k.x >= card.x - 1 && k.right <= card.right + 1) , JSON.stringify({ card }))
    if (w === 1100 || w === 420) await shot(`04-width-${w}`)
  }
  await page.setViewportSize({ width: 1480, height: 1040 }); await settle(page, 700)

  // ---- 生命骰弹窗：不再有 dd8 ----
  await page.getByTestId('ps-hd').click(); await page.getByTestId('ps-drawer-hitDice').waitFor(); await settle(page, 400)
  const hdText = await text(page.getByTestId('ps-drawer-hitDice'))
  check('生命骰弹窗：职业后面是 d8 这种写法，没有 dd8', /[\u4e00-\u9fa5]+ d\d+/.test(hdText) && !/dd\d/i.test(hdText), hdText)
  await shot('05-hd-drawer')
  await closeModal()

  // ---- 最大生命弹窗 ----
  await page.getByTestId('ps-hp-edit').click(); await page.getByTestId('field-editor').waitFor(); await settle(page, 900)
  const fe = page.getByTestId('field-editor')
  const feText = await text(fe)
  check('最大生命弹窗：组成里是职业合计，不是「浴血阈值」', await page.getByTestId('pf-hp-parts').isVisible() && !/浴血阈值/.test(feText) && /牧师/.test(await text(page.getByTestId('pf-hp-parts'))), await text(page.getByTestId('pf-hp-parts')))
  check('最大生命弹窗：卡片标题是「调整值」，不再是「条目」', /调整值/.test(await text(page.getByTestId('pf-effects'))) && !/^条目/.test(await text(page.getByTestId('pf-effects'))))
  check('最大生命弹窗：当前 HP / 临时 HP / 临时最大生命不重复出现', !/当前 HP|临时 HP|临时最大生命/.test(feText))
  check('最大生命弹窗：底值收在「高级」里，默认收起', await page.getByTestId('pf-fold').isVisible() && !(await page.getByTestId('pf-fold').evaluate((el) => el.open)))
  await page.getByTestId('pf-fold').locator('summary').click(); await settle(page, 400)
  const groups = await fe.locator('.pf-fold .pf-group[data-plain]').evaluateAll((els) => els.map((el) => getComputedStyle(el).borderLeftWidth))
  check('高级里：每级加值、全局加值不再被套进切边的盒子', groups.every((x) => x === '0px'), JSON.stringify(groups))
  await shot('06-maxhp-drawer')
  await page.getByTestId('pf-add').click()
  const add = page.getByTestId('pf-add-value')
  check('调整值：加多少是带加减箭头的数字框', await add.getAttribute('type') === 'number')
  check('调整值：数字是 0 时「加上」灰着', await fe.getByRole('button', { name: '加上' }).isDisabled())
  await add.fill('2'); check('调整值：填了数字「加上」才能点', await fe.getByRole('button', { name: '加上' }).isEnabled())
  await shot('07-add-row')
  await add.press('Enter'); await page.getByTestId('pf-save').click(); await page.getByTestId('field-editor').waitFor({ state: 'detached' }); await settle(page, 1400)
  check('加一条 +2：最大生命涨了 2', (await hpMax()) === maxHp + 2, `${await hpMax()} vs ${maxHp}`)
  const relevant = errors.filter((error) => !/gendata-nav-adventure-book-index/.test(error))
  check('没有页面报错', relevant.length === 0, relevant.join(' | '))
} finally {
  await ctx.close(); server.close()
}
if (failures.length) {
  console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`)
  process.exit(1)
}
console.log('PASS 生命模块：生命骰位置、原地改数字、临时值、血量条、三种宽度、dd8、最大生命弹窗')
