// P6 特征模块：统一特征行 + 8 类资料抽屉（2026-12-05）。
// 页头有值全露；属性页固定 14 行；抽屉熟练 / 防御可取下补回；勾选子页保存、改回自动、例外条件；怪物模板的伤害 / 状态免疫。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-traits-${engine}`
await mkdir(shots, { recursive: true })
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-traits'), {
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
const dialog = () => page.getByTestId('traits-dialog')
const traitPage = () => page.getByTestId('trait-page')
const openPerson = async (name) => {
  await page.getByTestId('pp-row').filter({ hasText: name }).first().click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 1100)
}
const openTraits = async () => { await page.getByTestId('ps-traits-edit').click(); await dialog().waitFor(); await settle(page, 700) }
const closeModal = async () => { if (await page.locator('.trpg-modal').count()) { await page.locator('.trpg-modal__close').last().click(); await settle(page, 300) } }
const openTrait = async (name) => { await page.getByRole('button', { name: `改${name}` }).click(); await traitPage().waitFor(); await settle(page, 600) }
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
    return { built: built.built?.status, mimic: template.made?.status, id: built.built?.id }
  }, pinia)
  check('造数据：牧师 + 拟身怪', made.built === 'complete' && made.mimic === 'complete', JSON.stringify(made))

  await nav().click()
  await page.waitForSelector('[data-testid=pp-row]')
  await openPerson('特征全测')
  const head = await text(page.getByTestId('ps-unit-traits'))
  check('页头：护甲训练、武器熟练、语言都露出来', /护甲训练/.test(head) && /武器熟练/.test(head) && /语言/.test(head), head)
  check('页头：体型和生物类型分两行', /体型/.test(head) && /生物类型/.test(head), head)
  const [o, tr, lv, vit, rs, rl] = await Promise.all([rect(page.getByTestId('ps-unit-origins')), rect(page.getByTestId('ps-unit-traits')), rect(page.getByTestId('ps-level')), rect(page.locator('.ps-vitals')), rect(page.getByTestId('ps-short-rest')), rect(page.getByTestId('ps-long-rest'))])
  check('排版：特征框在职业与出身右边', tr.x >= o.right - 1, JSON.stringify({ o, tr }))
  check('排版：特征框在等级卡下面、生命卡上面', tr.y >= lv.bottom - 1 && tr.bottom <= vit.y + 1, JSON.stringify({ lv, tr, vit }))
  check('排版：特征框和职业与出身底边对齐，和生命卡之间不留大空档', Math.abs(tr.bottom - o.bottom) <= 3 && vit.y - tr.bottom <= 20, JSON.stringify({ o: o.bottom, tr: tr.bottom, vit: vit.y }))
  check('排版：短休长休上下排、左边对齐', rl.y > rs.y && Math.abs(rl.x - rs.x) <= 2 && rs.height >= 40, JSON.stringify({ rs, rl }))
  await shot('00-head')
  await page.getByTestId('ps-tab-attr').click(); await page.getByTestId('ps-attr').waitFor(); await settle(page, 500)
  const card = await text(page.getByTestId('ps-attr-traits'))
  const allTitles = ['体型', '生物类型', '速度', '感官', '阵营', '护甲训练', '武器熟练', '工具熟练', '语言', '伤害抗性', '伤害免疫', '伤害易伤', '伤害修正', '状态免疫']
  check('属性页：14 类固定顺序都在', allTitles.every((title) => card.includes(title)), card.slice(0, 400))
  check('属性页：空项写 —，没有底部加号按钮', (card.match(/—/g) ?? []).length >= 3 && await page.locator('.ps-trait-add').count() === 0)
  await shot('01-attribute')
  await page.getByTestId('ps-attr-traits').scrollIntoViewIfNeeded(); await settle(page, 300); await shot('01b-attribute-card')

  await openTraits()
  check('抽屉：熟练 / 防御两块', await page.getByTestId('traits-proficiency').isVisible() && await page.getByTestId('traits-defense').isVisible())
  const armor = await text(page.getByTestId('traits-row-armor'))
  check('抽屉：护甲来自职业，来源常显', /职业-牧师/.test(armor), armor)
  const lang = await text(page.getByTestId('traits-row-languages'))
  check('抽屉：语言来自种族，来源常显', /种族-龙裔/.test(lang), lang)
  await shot('02-drawer')
  await page.getByTestId('traits-defense').scrollIntoViewIfNeeded(); await settle(page, 300); await shot('02b-drawer-defense')

  await page.getByTestId('traits-edit-dr').click(); await traitPage().waitFor(); await settle(page, 600)
  check('抽屉「选择」进同一窗口的伤害抗性子页', await page.getByTestId('trait-group-dr').isVisible())
  const drText = await text(traitPage())
  check('伤害抗性分组名已有中文「特殊类型」，不再是 Unique Types', /特殊类型/.test(drText) && !/Unique Types/.test(drText), drText.slice(0, 300))
  await page.getByTestId('trait-group-dr').getByRole('checkbox', { name: '火焰' }).check()
  await page.getByTestId('trait-group-dr').getByRole('checkbox', { name: '挥砍' }).check(); await settle(page, 300)
  check('伤害抗性：勾了物理伤害才出现例外条件', await page.getByTestId('trait-bypasses').isVisible())
  await page.getByTestId('trait-bypasses').getByRole('checkbox', { name: '镀银' }).check(); await settle(page, 200)
  await shot('03-resistance-editor')
  await page.getByTestId('trait-save').click(); await settle(page, 1600)
  check('伤害抗性保存：火焰、挥砍、镀银写入人物', /fire/.test(await S('JSON.stringify(s.system.traits.dr.value)')) && /slashing/.test(await S('JSON.stringify(s.system.traits.dr.value)')) && /sil/.test(await S('JSON.stringify(s.system.traits.dr.bypasses)')))
  const card2 = await text(page.getByTestId('ps-attr-traits'))
  check('属性页显示物理伤害例外句', /非镀银类型攻击所造成的挥砍/.test(card2), card2.slice(0, 500))
  check('页头跟着显示伤害抗性', /伤害抗性/.test(await text(page.getByTestId('ps-unit-traits'))))

  await closeModal()
  await openTraits()
  await page.getByTestId('traits-row-dr').getByRole('button', { name: '删除火焰' }).click(); await settle(page, 1400)
  check('总览手动项可以 × 删除', !/fire/.test(await S('JSON.stringify(s.system.traits.dr.value)')))
  check('总览手动项有「改回自动」', await page.getByTestId('traits-reset-dr').count() > 0)
  await page.getByTestId('traits-reset-dr').click(); await settle(page, 1400)
  check('总览「改回自动」去掉手加项', !/slashing/.test(await S('JSON.stringify(s.system.traits.dr.value)')))
  const common = page.getByTestId('traits-row-languages').locator('.tr-trait-chip').filter({ hasText: '通用语' }).first()
  await common.getByRole('button', { name: '取下通用语' }).click(); await settle(page, 1400)
  check('总览自动项可以取下，虚线留在原位', !/common/.test(await S('JSON.stringify(s.system.traits.languages.value)')) && await page.getByTestId('traits-row-languages').getByRole('button', { name: '补回通用语' }).count() > 0)
  await page.getByTestId('traits-row-languages').getByRole('button', { name: '补回通用语' }).click(); await settle(page, 1400)
  check('总览自动项可以补回', /common/.test(await S('JSON.stringify(s.system.traits.languages.value)')))
  await page.locator('.trpg-modal__close').last().click(); await settle(page, 300)

  await openTrait('语言')
  await page.getByTestId('trait-communication').getByRole('spinbutton', { name: '心灵感应距离' }).fill('60')
  await page.getByTestId('trait-save').click(); await settle(page, 1600)
  const cardLang = await text(page.getByTestId('ps-attr-traits'))
  check('语言交流方式带单位（心灵感应 60 尺）', /心灵感应 60 尺/.test(cardLang) && /心灵感应 60 尺/.test(await text(page.getByTestId('ps-unit-traits'))), cardLang.slice(0, 600))

  await openTrait('护甲训练')
  const armorGroup = page.getByTestId('trait-group-armor:lgt')
  check('勾选子页：整类来源是职业', /职业-牧师/.test(await text(armorGroup)))
  check('折叠：已选的类别默认展开，标题带已选数', await armorGroup.getByRole('checkbox').count() > 1 && /(已选|共) \d+/.test(await text(armorGroup.locator('.pf-group-toggle'))), await text(armorGroup))
  const heavy = page.getByTestId(/^trait-group-armor:/).filter({ hasText: '重型' }).first()
  check('折叠：没选过的类别默认收起，只剩整类那一个勾选', await heavy.getByRole('checkbox').count() === 1 && /共 \d+ 项/.test(await text(heavy.locator('.pf-group-toggle'))), await text(heavy))
  await shot('03b-collapse-armor')
  await heavy.locator('.pf-group-toggle').click(); await settle(page, 200)
  check('折叠：点「共 N 项」展开子项', await heavy.getByRole('checkbox').count() > 1)
  await heavy.locator('.pf-group-toggle').click(); await settle(page, 200)
  check('折叠：再点一次收起', await heavy.getByRole('checkbox').count() === 1)
  await armorGroup.getByRole('checkbox', { name: '轻型' }).uncheck(); await settle(page, 200)
  await page.getByTestId('trait-save').click(); await settle(page, 1600)
  check('勾选子页取消自动项：记取下并写人物', !/lgt/.test(await S('JSON.stringify(s.system.traits.armorProf.value)')) && /armor:lgt/.test(await S('JSON.stringify((s.off ?? []).map(o => o.part))')))
  await openTrait('护甲训练')
  check('再次打开：已取下的整类可以补回', await page.getByTestId('trait-group-armor:lgt').getByRole('button', { name: /补回/ }).count() > 0)
  await page.getByTestId('trait-group-armor:lgt').getByRole('button', { name: /补回/ }).first().click(); await settle(page, 200)
  await page.getByTestId('trait-save').click(); await settle(page, 1600)
  check('补回整类后人物恢复', /lgt/.test(await S('JSON.stringify(s.system.traits.armorProf.value)')))

  await openTrait('伤害修正')
  await page.getByTestId('trait-amount-add').click(); await settle(page, 300)
  await page.getByRole('option', { name: '火焰', exact: true }).click(); await settle(page, 300)
  await page.getByTestId('trait-amount-dm:fire').locator('input').fill('-3'); await settle(page, 200)
  await page.getByTestId('trait-save').click(); await settle(page, 1600)
  check('伤害修正：公式 -3 保存并显示结算值', await S('s.system.traits.dm.amount.fire') === '-3' && /伤害修正 火焰 −3/.test(await text(page.getByTestId('ps-attr-traits'))))

  // 人物直属效果给的抗性：没有取下目标，抽屉里用效果开关管（关掉后值消失、开关还在，能再打开）
  const made2 = await page.evaluate(async (P) => {
    const ps = eval(P)
    return await ps._s.get('person').edit('加测试火抗效果', [{ kind: 'effectCreate', data: { name: '测试火抗', type: 'base', transfer: false, system: { changes: [{ key: 'system.traits.dr.value', type: 'add', value: 'fire', priority: 0 }] } } }])
  }, pinia)
  await settle(page, 1400)
  check('造数据：人物直属效果给火焰抗性', made2 === true && /fire/.test(await S('JSON.stringify(s.system.traits.dr.value)')), String(made2))
  check('页头显示效果给的伤害抗性', /火焰/.test(await text(page.getByTestId('ps-trait-dr'))))
  await openTraits()
  const fxRow = page.getByTestId('traits-row-dr')
  check('抽屉：效果来源常显，有开关、没有取下按钮', /测试火抗/.test(await text(fxRow)) && await fxRow.getByRole('switch').count() === 1 && await fxRow.getByRole('button', { name: /^(取下|删除)火焰/ }).count() === 0, await text(fxRow))
  await fxRow.getByRole('switch').click(); await settle(page, 1400)
  check('关开关：效果停用、人物不再有火焰抗性', !/fire/.test(await S('JSON.stringify(s.system.traits.dr.value)')) && await S('s.effects.find(e => e.name === "测试火抗").disabled') === true)
  check('关开关后：抽屉里这一项还在，能再打开', await fxRow.getByRole('switch').count() === 1 && /已停用/.test(await text(fxRow)), await text(fxRow))
  check('关开关后：页头不再显示伤害抗性', await page.getByTestId('ps-trait-dr').count() === 0)
  await shot('06-effect-off')
  await fxRow.getByRole('switch').click(); await settle(page, 1400)
  check('再开开关：火焰抗性回来', /fire/.test(await S('JSON.stringify(s.system.traits.dr.value)')))
  await page.locator('.trpg-modal__close').last().click(); await settle(page, 300)

  await page.getByTestId('ps-back').click(); await settle(page, 600)
  await openPerson('拟身怪')
  const mimic = await text(page.getByTestId('ps-unit-traits'))
  check('拟身怪页头：伤害免疫 强酸', /伤害免疫/.test(mimic) && /强酸/.test(mimic), mimic)
  check('拟身怪页头：状态免疫 倒地', /状态免疫/.test(mimic) && /倒地/.test(mimic), mimic)
  check('拟身怪页头：阵营走作者阵营表，不再是英文 Neutral', /阵营 中立/.test(mimic) && !/Neutral/.test(mimic), mimic)
  await shot('04-mimic-head')

  await page.setViewportSize({ width: 430, height: 900 }); await settle(page, 700)
  check('窄屏：页头特征仍显示', await page.getByTestId('ps-unit-traits').isVisible())
  const [nlv, ntr] = await Promise.all([rect(page.getByTestId('ps-level')), rect(page.getByTestId('ps-unit-traits'))])
  check('窄屏：特征框接在等级卡下面，同宽同左边', ntr.y >= nlv.bottom - 1 && Math.abs(ntr.x - nlv.x) <= 2 && Math.abs(ntr.width - nlv.width) <= 2, JSON.stringify({ nlv, ntr }))
  await shot('05-mimic-narrow')
  const relevant = errors.filter((error) => !/gendata-nav-adventure-book-index/.test(error))
  check('没有页面报错', relevant.length === 0, relevant.join(' | '))
} finally {
  await ctx.close(); server.close()
}
if (failures.length) {
  console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`)
  process.exit(1)
}
console.log('PASS 特征模块：统一行、抽屉、取下补回、勾选子页、例外条件、伤害修正、怪物模板、窄屏')
