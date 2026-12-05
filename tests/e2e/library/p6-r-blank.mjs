// P6-R 从空白卡建一个完整人物（驾驶员 11-24：不用建卡器，空白卡里每一步都能建）——全部按用户点法：
//   新建 → 直接新建 → 名字框 ✎ 改名 → 页头填属性值 → 职业与出身框 ✎ → 选种族（半精灵）→ 选背景（侍僧）→ 选职业（牧师，选戏法）→ 选子职业（生命领域）
//   → 等级下拉选 2 级（右边答升级题） → 加专长 / 物品 → 逐页看（没有原始键、没有漏翻英文）→ 撤销最后一步。
// 每道题都走作者「导入到人物」问答（ask-helper.mjs 像用户一样答）；每步反馈要在 1 秒内（这个战役第一次启动规则引擎除外）。
// 截图 work/p6-ui/shots-blank-<内核>/。
import { rm, mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-blank-${engineName}`
await rm(shots, { recursive: true, force: true }); await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-blank'), { ...options, viewport: { width: 1280, height: 860 } })
const page = await ctx.newPage()
page.setDefaultTimeout(90_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 300)}`); else if (/用时/.test(m.text())) console.log(`[页面] ${m.text()}`) })
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const slow = []
/** 一道题从点下去到下一题出来；超过 1 秒记下（问答页本身另有 0.4 秒后的「正在准备」提示）。 */
const noteSteps = (tag, steps) => { for (const st of steps) if (st.ms > 1000) slow.push(`${tag}「${st.title ?? st.done}」${st.ms}ms`) ; return steps }
const fromLibrary = async (open, query, row, tag, opts = {}) => {
  await open(); await page.getByTestId('ip-search').waitFor()
  await page.getByTestId('ip-search').fill(query); await settle(page, 500)
  await page.getByTestId('ip-row').filter({ hasText: row }).first().click(); await settle(page, 500)
  await page.getByTestId('ip-add').click()
  await page.getByTestId('import-ask').waitFor()
  // 第一题停 2 秒：真人要读题，后台趁这时预读资料（ask-helper firstPause）
  const steps = noteSteps(tag, await answerImport(page, { firstPause: 2000, ...opts, onStep: async (n, title) => { await opts.onQuestion?.(n, title); return shot(`${tag}-q${n}`) } }))
  await settle(page, 1200)
  return steps
}
/** 职业与出身弹窗（页头框 ✎）：没开就先开，再点里面的按钮。 */
const originsDlg = () => page.getByTestId('origins-dialog')
const inOrigins = async (testid) => {
  if (!await originsDlg().isVisible()) { await page.getByTestId('ps-origins-edit').click(); await originsDlg().waitFor() }
  await originsDlg().getByTestId(testid).click()
}
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '空白卡建人', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)

  // ① 直接新建
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800); await shot('01-blank')
  if (await page.getByTestId('ps-reveal-origins').isVisible()) await page.getByTestId('ps-reveal-origins').click()
  check('① 直接新建：进了空白人物卡（等级 0，职业与出身框写着还没有）', (await S('s.system.details.level')) === 0 && await page.getByTestId('ps-unit-origins-empty').isVisible())

  // ② 改名 + 属性值（页头原地填）
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill('艾莉娅'); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
  for (const [k, v] of [['str', 8], ['dex', 14], ['con', 13], ['int', 10], ['wis', 15], ['cha', 12]]) {
    await page.getByTestId(`ps-ability-gear-${k}`).click(); await page.getByTestId('ability-dialog').waitFor(); await settle(page, 300)
    const ipt = page.getByTestId('ability-original'); await ipt.fill(String(v)); await ipt.press('Enter'); await settle(page, 1200)
    await page.locator('.trpg-modal__close').click(); await settle(page, 300)
  }
  check('② 改名、属性值写进人物', (await S('s.name')) === '艾莉娅' && (await S('s.system.abilities.wis.value')) === 15, JSON.stringify(await S('Object.fromEntries(Object.entries(s.system.abilities).map(([k, v]) => [k, v.value]))')))

  // ③ 种族 / 背景 / 职业 / 子职业（作者整路：特性、熟练、装备一起来）
  await page.getByTestId('ps-origins-edit').click(); await originsDlg().waitFor(); await settle(page, 500); await shot('02b-origins-empty')
  await fromLibrary(() => inOrigins('ps-build-pick-race'), '半精灵', /半精灵.*亚种/, '03-race', { prefer: { '技能熟练': ['洞悉', '察觉'] } })
  check('③ 种族：半精灵 + 种族特性', /半精灵/.test(await page.getByTestId('ps-unit-origin').innerText()) && (await S(`s.items.filter((i) => i.type === 'feat').length`)) >= 4)
  await fromLibrary(() => inOrigins('ps-build-pick-background'), '侍僧', /^侍僧/, '04-bg')
  check('③ 背景：侍僧 + 信仰庇护', /侍僧/.test(await page.getByTestId('ps-unit-origin').innerText()) && /庇护/.test(await S('JSON.stringify(s.shown?.items ?? [])')))

  // ③′ 特征单元（页头特征框 ✎）：选项从库取；种族给的黑暗视觉取下 / 补回（存档取下安排）；体型改了用回种族的；阵营九宫格；加一项速度
  if (await originsDlg().isVisible()) { await page.locator('.trpg-modal__close').click(); await settle(page, 400) }
  await page.getByTestId('ps-traits-edit').click(); await page.getByTestId('traits-dialog').waitFor(); await page.getByTestId('traits-size').getByRole('radio').first().waitFor(); await settle(page, 400); await shot('04b-traits')
  const td = () => page.getByTestId('traits-dialog')
  check('③′ 特征：体型选项是库里的中文（中型已选）', (await td().getByRole('radio', { name: '中型' }).getAttribute('aria-checked')) === 'true' && (await td().getByTestId('traits-size').getByRole('radio').count()) >= 4)
  const subtype = td().getByTestId('traits-subtype')
  check('③′ 生物子类型是可下拉选择，不是手填输入框', await subtype.evaluate((el) => el.tagName) === 'BUTTON' && await subtype.locator('input').count() === 0)
  await subtype.click(); await settle(page, 250)
  check('③′ 子类型下拉从后端给出选项', (await page.getByRole('option').allInnerTexts()).includes('半精灵'))
  await shot('04b2-subtype')
  await page.keyboard.press('Escape')
  await td().getByTestId('traits-speed-source-walk').click(); await settle(page, 350)
  check('③′ 速度来源是问号按钮，点开显示来源', /来源：种族-半精灵/.test(await page.locator('.trpg-tip__bubble').innerText()))
  await shot('04b3-speed-source')
  const dv = () => S('s.system.attributes.senses.ranges.darkvision')
  const dv0 = await dv()
  await td().getByTestId('traits-sense-darkvision').getByRole('button', { name: /取下/ }).click(); await settle(page, 1500)
  const dvOff = await dv()
  check('③′ 取下种族给的黑暗视觉：人物上变 0，虚线留着能补回', dv0 === 60 && dvOff === 0 && await td().getByTestId('traits-sense-gone-darkvision').isVisible(), `${dv0} → ${dvOff}`)
  await shot('04c-traits-off')
  await td().getByTestId('traits-sense-gone-darkvision').click(); await settle(page, 1500)
  check('③′ 补回黑暗视觉：回到 60', (await dv()) === 60)
  await td().getByTestId('traits-add-sense').click(); await page.getByRole('option', { name: '特殊感官', exact: true }).click()
  await td().getByTestId('traits-add-special').fill('能感知魔法'); await td().getByTestId('traits-add-ok').click(); await settle(page, 1500)
  check('③′ 特殊感官走同一个添加入口，并显示成药丸', /能感知魔法/.test(await S('s.system.attributes.senses.special')) && await td().getByTestId('traits-special-sense').isVisible())
  await shot('04b4-special-sense')
  await td().getByRole('radio', { name: '小型' }).click(); await settle(page, 1200)
  const small = await S('s.system.traits.size')
  await td().getByRole('button', { name: /用回种族给的/ }).click(); await settle(page, 1200)
  check('③′ 体型：改小型、再用回种族给的中型', small === 'sm' && (await S('s.system.traits.size')) === 'med', small)
  await td().getByRole('radio', { name: '守序善良' }).click(); await settle(page, 1200)
  check('③′ 阵营：九宫格点「守序善良」写进人物', (await S('s.system.details.alignment')) === '守序善良')
  await td().getByTestId('traits-add-speed').click(); await page.getByRole('option', { name: '飞行', exact: true }).click()
  await td().getByTestId('traits-add-value').fill('30'); await td().getByTestId('traits-add-value').press('Enter'); await settle(page, 1500)
  check('③′ 速度：从库里的速度种类加「飞行 30」', (await S('s.system.attributes.movement.speeds.fly')) === 30)
  await shot('04d-traits-done')
  await page.locator('.trpg-modal__close').click(); await settle(page, 400)
  if (await page.getByTestId('ps-reveal-traits').isVisible()) await page.getByTestId('ps-reveal-traits').click()
  const headTraits = await page.getByTestId('ps-unit-traits').innerText()
  check('③′ 页头特征框跟着变（守序善良、飞行）', /守序善良/.test(headTraits) && /飞行/.test(headTraits), headTraits.replace(/\s+/g, ' '))
  await page.getByTestId('ps-unit-senses').getByRole('button', { name: '查看黑暗视觉' }).click(); await settle(page, 800)
  check('③′ 页头感官是下划线术语：点黑暗视觉打开库里的资料', await page.locator('.trpg-modal__title').filter({ hasText: '黑暗视觉' }).isVisible())
  await page.locator('.trpg-modal__close').click(); await settle(page, 400)
  // 选条目页：中英文名都能搜、按来源筛选
  await inOrigins('ps-build-add-class'); await page.getByTestId('ip-search').waitFor()
  await page.getByTestId('ip-search').fill('Cleric'); await settle(page, 500)
  check('选条目：英文名 Cleric 搜得到牧师', /牧师/.test(await page.getByTestId('ip-row').first().innerText()))
  await page.getByTestId('ip-search').fill('')
  if (await page.getByTestId('ip-source').count()) {
    await page.getByTestId('ip-source').click(); await page.getByRole('option', { name: /PHB/ }).first().click(); await settle(page, 500)
    const srcs = [...new Set((await page.locator('[data-testid=ip-row] .lib-src').allInnerTexts()).map((x) => x.trim()))]
    check('选条目：按来源筛选只剩 PHB', srcs.length === 1 && srcs[0] === 'PHB', srcs.join('、'))
  } else check('选条目：有「按来源筛选」', false)
  await page.keyboard.press('Escape'); await settle(page, 400)
  // 职业（驾驶员 11-25 评测：目标等级、子职业和职业同一次进人物）：牧师 1 级就到子职业门槛 → 同一流程里选生命领域，不再另点「选子职业」
  await inOrigins('ps-build-add-class'); await page.getByTestId('ip-search').waitFor()
  await page.getByTestId('ip-search').fill('牧师'); await settle(page, 500)
  await page.getByTestId('ip-row').filter({ hasText: /^牧师\s*PHB/ }).first().click(); await settle(page, 400)
  await page.getByTestId('ip-add').click()
  await page.getByTestId('class-prep-level').waitFor(); await shot('05-class-level')
  await page.getByTestId('prep-level-next').click()
  await page.getByTestId('ip-title').waitFor(); await settle(page, 600); await shot('05-class-sub')
  const domains = await page.getByTestId('ip-row').allInnerTexts()
  check('③ 牧师 1 级：同一流程里接着选领域（只列牧师的）', domains.length >= 2 && domains.every((t) => /领域/.test(t)), domains.slice(0, 5).join(' | '))
  await page.getByTestId('ip-search').fill('生命'); await settle(page, 500)
  await page.getByTestId('ip-row').filter({ hasText: /生命/ }).first().click(); await settle(page, 400)
  await page.getByTestId('ip-add').click(); await page.getByTestId('import-ask').waitFor()
  noteSteps('05-class', await answerImport(page, { firstPause: 2000, prefer: { '技能熟练': ['医药', '宗教'], '选择戏法': ['圣火术', '神导术', '维生术'] }, onStep: (n) => shot(`05-class-q${n}`) }))
  await settle(page, 1200)
  check('③ 职业：牧师 1 级、生命 > 0、AC > 10', /牧师\s*1/.test(await page.getByTestId('ps-unit-classes').innerText()) && (await S('s.system.attributes.hp.max')) > 0 && (await S('s.system.attributes.ac.value')) > 10)
  const cantrips = await S(`s.items.filter((i) => i.type === 'spell' && i.system.level === 0).length`)
  check('③ 选的 3 个戏法进了人物', cantrips === 3, String(cantrips))
  check('③ 生命领域和牧师同一次进人物，紧贴在牧师下面', (await S(`s.items.filter((i) => i.type === 'subclass').length`)) === 1 && (await originsDlg().locator('[data-testid=ps-build-class] + [data-testid=ps-build-subclass]').count()) === 1)
  await settle(page, 400); await shot('06b-origins-built')

  // ④ 升级（职业与出身弹窗：牧师那一行的等级下拉选 2 级 → 右边答升级题，等级题已预选 2 级）
  await originsDlg().getByTestId('ps-build-class').first().click(); await originsDlg().getByTestId('origins-level-up').click()
  await page.getByTestId('import-ask').waitFor(); await shot('07-lv2-start')
  noteSteps('07-lv2', await answerImport(page, { firstPause: 2000, onStep: (n) => shot(`07-lv2-q${n}`) })); await settle(page, 1200)
  check('④ 升到 2 级（引导神力进特性）', (await S('s.system.details.level')) === 2 && /引导神力/.test(await S('JSON.stringify(s.shown?.items ?? [])')))
  check('④ 升完回到牧师的资料（弹窗还在，右边是资料卡）', await originsDlg().isVisible() && (await page.getByTestId('import-ask').count()) === 0)
  // ④″ 职业资料 → 成长：2 级那一组写着引导神力；取下作者授予 → 虚线 → 补回
  await originsDlg().getByTestId('ps-build-class').first().click(); await originsDlg().getByTestId('origins-tab-growth').evaluate((el) => el.click());
  const lv2 = originsDlg().getByTestId('level-group-2'); await lv2.waitFor()
  check('④″ 成长里 2 级写着引导神力', /引导神力/.test(await lv2.textContent() ?? ''), await lv2.textContent() ?? '')
  await settle(page, 600); await shot('07c-level-2')
  const lv2Titles = await originsDlg().getByTestId('level-parts').locator('h5').allInnerTexts()
  check('④″ 2 级各条成长标题是中文（引导神力，不是 Channel Divinity）', lv2Titles.length > 0 && lv2Titles.every((t) => !/[A-Za-z]{3,}/.test(t)) && /引导神力/.test(await lv2.textContent() ?? ''), lv2Titles.join(' / '))
  const cdName = () => S(`(s.shown?.items ?? []).some((x) => x.name === '引导神力')`)
  const take = originsDlg().getByTestId('level-parts').locator('li').filter({ hasText: /^\s*引导神力\s*取下\s*$/ }).getByRole('button', { name: '取下' })
  await take.evaluate((el) => el.click()); await settle(page, 1800)
  const goneNow = !(await cdName()) && await originsDlg().getByTestId('level-gone').first().isVisible()
  check('④″ 取下引导神力：人物上没了，虚线写着名字留在原位', goneNow && (await originsDlg().getByTestId('level-gone').first().innerText()).trim() === '引导神力', await originsDlg().getByTestId('level-gone').first().innerText().catch(() => '无'))
  await shot('07d-level-off')
  await originsDlg().getByTestId('level-gone').first().evaluate((el) => el.click()); await settle(page, 1800)
  check('④″ 补回引导神力：回到人物上', await cdName())
  await originsDlg().getByTestId('ps-build-race').evaluate((el) => el.click()); await settle(page, 600)
  const raceGrants = originsDlg().getByTestId('origins-grants')
  await raceGrants.getByTestId('origin-grant-take').first().waitFor()
  check('④″ 种族概览列出它带来的项目与取下操作', await raceGrants.isVisible())
  await shot('07e-race-parts')
  const keyTerm = raceGrants.getByTestId('origin-grant-proficiencies').locator('button.trpg-term').first()
  const keyTermName = (await keyTerm.innerText()).trim()
  check('④″ 种族带来的熟练 / 语言有可读的下划线术语', !!keyTermName, keyTermName)
  const abilityGrants = raceGrants.getByTestId('origin-grant-abilities')
  check('④″ 种族属性提升有具体数值和取下操作', /魅力 \+2/.test(await abilityGrants.innerText()) && await abilityGrants.getByTestId('origin-grant-take').first().isVisible(), await abilityGrants.innerText())
  // ④‴ 降级预览：下拉选 1 级 → 右边先演练，列出会收回的（引导神力）、生命上限变小；取消后人物还是 2 级（演练按存档退回了）
  await originsDlg().getByTestId('ps-build-class').first().click(); await originsDlg().getByTestId('origins-level-down').click()
  await originsDlg().getByTestId('origins-level-down-list').waitFor(); await settle(page, 600); await shot('07f-level-down-preview')
  const downList = await originsDlg().getByTestId('origins-level-down-list').innerText()
  check('④‴ 降级预览列出会收回引导神力', /引导神力/.test(downList), downList.replace(/\s+/g, ' '))
  await originsDlg().getByTestId('origins-level-down').getByRole('button', { name: '取消' }).click(); await settle(page, 800)
  check('④‴ 只预览不降：取消后还是 2 级、引导神力还在', (await S('s.system.details.level')) === 2 && await cdName())
  // ④⁗ 重新选最高一级：先降一级再按作者问答升回来（一条撤销）
  await originsDlg().getByTestId('ps-build-class').first().click(); await originsDlg().getByTestId('origins-tab-growth').evaluate((el) => el.click());
  await originsDlg().getByTestId('level-group-2').getByTestId('origins-redo-level').evaluate((el) => el.click()); await page.getByTestId('import-ask').waitFor(); await shot('07g-redo')
  noteSteps('07g-redo', await answerImport(page, { firstPause: 2000 })); await settle(page, 1500)
  check('④⁗ 重新选 2 级：答完还是 2 级、引导神力还在', (await S('s.system.details.level')) === 2 && await cdName() && (await page.getByTestId('import-ask').count()) === 0)
  const hpAt2 = await S('s.system.attributes.hp.max')
  // ④⁗′ 重新选中间一级：先升到 3 级，再重选 2 级 → 只问 2 级，3 级按原来的选择原样升回（成长记录编号不变）
  await originsDlg().getByTestId('ps-build-class').first().click(); await originsDlg().getByTestId('origins-level-up').click()
  await page.getByTestId('import-ask').waitFor()
  noteSteps('07h-lv3', await answerImport(page, { firstPause: 2000 })); await settle(page, 1500)
  check('④⁗′ 先升到 3 级', (await S('s.system.details.level')) === 3)
  await originsDlg().getByTestId('ps-build-class').first().click(); await originsDlg().getByTestId('origins-tab-growth').evaluate((el) => el.click());
  const lv3 = originsDlg().getByTestId('level-group-3')
  const lv3Before = (await lv3.textContent() ?? '').replace(/\s+/g, ' ')
  const itemsBefore = await S('s.items.length')
  await originsDlg().getByTestId('level-group-2').getByTestId('origins-redo-level').evaluate((el) => el.click()); await page.getByTestId('import-ask').waitFor()
  check('④⁗′ 重选 2 级时说明 3 级会按原样升回', /第 3 到 3 级按原来的选择原样升回/.test(await originsDlg().getByTestId('origins-redo-note').innerText().catch(() => '')))
  await shot('07h-redo-2-of-3')
  noteSteps('07h-redo-2', await answerImport(page, { firstPause: 2000 })); await settle(page, 1500)
  await originsDlg().getByTestId('ps-build-class').first().click(); await originsDlg().getByTestId('origins-tab-growth').evaluate((el) => el.click())
  const lv3After = await originsDlg().getByTestId('level-group-3').textContent().catch(() => '')
  const lv3AfterText = lv3After.replace(/\s+/g, ' ')
  check('④⁗′ 重选 2 级：答完还是 3 级、引导神力还在、3 级那行原样、物品数不变', (await S('s.system.details.level')) === 3 && await cdName() && lv3AfterText === lv3Before && (await S('s.items.length')) === itemsBefore && (await page.getByTestId('import-ask').count()) === 0, `${lv3Before} → ${lv3AfterText}；物品 ${itemsBefore} → ${await S('s.items.length')}`)
  await shot('07h-redo-2-done')
  // ④⁗″ 第 1 级也有自己的成长组；当前实现允许点“重新选这一级”
  await originsDlg().getByTestId('ps-build-class').first().click(); await originsDlg().getByTestId('origins-tab-growth').evaluate((el) => el.click());
  check('④⁗″ 成长里能看到 1 级组', await originsDlg().getByTestId('level-group-1').isVisible())
  // 降回 2 级（真点确认）：3 级得到的收回，物品数回到 2 级时
  await originsDlg().getByTestId('origins-level-down').click()
  await originsDlg().getByTestId('origins-level-down-list').waitFor(); await settle(page, 400)
  await shot('07i-down-3-2')
  await originsDlg().getByTestId('origins-level-down-ok').click()
  for (let i = 0; i < 20 && (await S('s.system.details.level')) !== 2; i++) await page.waitForTimeout(500)
  await settle(page, 800); await shot('07i-down-done')
  check('④⁗″ 降回 2 级（真点确认）：等级 2、生命上限回到 2 级时', (await S('s.system.details.level')) === 2 && (await S('s.system.attributes.hp.max')) === hpAt2, `等级 ${await S('s.system.details.level')}，生命上限 ${await S('s.system.attributes.hp.max')}（2 级时 ${hpAt2}）`)
  await shot('07-lv2-done')
  await page.locator('.trpg-modal__close').click(); await settle(page, 400)

  // ④′ 带「附带选择」的专长（2024 魔法学徒：作者组合组件 / 额外法术——选职业法表、戏法、1 环法术、施法属性），答完法术真的进人物
  await page.getByTestId('ps-tab-feat').click(); await settle(page, 700)
  const spellsBefore = await S(`s.items.filter((i) => i.type === 'spell').length`)
  const miSteps = await fromLibrary(() => page.getByRole('button', { name: /从库里加专长/ }).click(), '魔法学徒', /^魔法学徒\s*XPHB/, '07b-mi')
  check('④′ 组合题出现并答完（魔法学徒）', miSteps.some((st) => st.did === 'parts' || /法术/.test(st.title ?? '')) && miSteps.some((st) => st.done === 'confirmed'), JSON.stringify(miSteps))
  for (let i = 0; i < 40 && (await S(`s.items.filter((i) => i.type === 'spell').length`)) === spellsBefore; i++) await page.waitForTimeout(250)
  const spellsAfter = await S(`s.items.filter((i) => i.type === 'spell').length`)
  check('④′ 魔法学徒选的法术进了人物（至少 3 条）', spellsAfter - spellsBefore >= 3, `${spellsBefore} → ${spellsAfter}`)

  const levelBeforeAdds = await S('s.system.details.level')
  // ⑤ 加专长 / 物品（作者一题不问的直接写入）
  await fromLibrary(() => page.getByRole('button', { name: /从库里加专长/ }).click(), '警觉', /^警觉/, '08-feat')
  await page.getByTestId('ps-tab-bag').click(); await settle(page, 700)
  await fromLibrary(() => page.getByRole('button', { name: /从库里加物品/ }).click(), '治疗药水', /^治疗药水/, '09-item')
  check('⑤ 专长、物品都加上了', (await S(`s.items.some((i) => i.name === 'Alert')`)) && (await S(`s.items.some((i) => i.name === 'Potion of Healing')`)))

  // ⑥ 逐页看：没有原始键、没有漏翻英文（作者中文资料原文里本来带的英文词除外）
  const raw = (t) => /DND5E\.|EFFECT\.|TYPES\.|TRPGAssistant\.|undefined|\[object|NaN/.test(t)
  for (const tab of ['action', 'attr', 'bag', 'spell', 'feat', 'effect', 'bio']) {
    await page.getByTestId(`ps-tab-${tab}`).click(); await settle(page, 800); await shot(`10-${tab}`)
    const t = await page.locator('.ps-tab').innerText()
    const eng = [...new Set((t.match(/[A-Za-z][A-Za-z' ]{4,}/g) ?? []).map((w) => w.trim()))].filter((w) => !/^(PHB|XPHB|SRD|Traditions)$/.test(w))
    check(`⑥ ${tab} 页没有原始键、没有漏翻英文`, !raw(t) && !eng.length, eng.join('、'))
  }
  check('⑥ 背景页个性特征是中文（玩家看到并选中的那句）', /[一-龥]/.test(await S('s.system.details.trait')))

  // ⑦ 撤销最后一步（加物品）→ 再撤一步（加专长）：整步退回
  await page.getByTestId('ps-undo').click(); await settle(page, 2000)
  await page.getByTestId('ps-undo').click(); await settle(page, 2000)
  check('⑦ 撤销两步：物品、专长都退回，职业还在', !(await S(`s.items.some((i) => i.name === 'Potion of Healing')`)) && !(await S(`s.items.some((i) => i.name === 'Alert')`)) && (await S('s.system.details.level')) === levelBeforeAdds)
  // ⑧ 特征里的效果开关：加「灵活移动」专长（作者效果：步行速度 +10），特征弹窗速度一栏列出它，关掉 → 步行 -10，再开 → 回来
  await page.getByTestId('ps-tab-feat').click(); await settle(page, 700)
  const walkBase = await S('s.system.attributes.movement.walk')
  await fromLibrary(() => page.getByRole('button', { name: /从库里加专长/ }).click(), '灵活移动', /^灵活移动/, '11-mobile')
  // 加完人物页在后台重读：等步行速度变了再记（不读到加之前的数）
  for (let i = 0; i < 40 && (await S('s.system.attributes.movement.walk')) === walkBase; i++) await page.waitForTimeout(250)
  const walkOn = await S('s.system.attributes.movement.walk')
  await page.getByTestId('ps-traits-edit').click(); await page.getByTestId('traits-dialog').waitFor(); await settle(page, 800)
  const mobileRow = page.getByTestId('traits-movement').getByTestId('traits-effect').filter({ hasText: '灵活移动' })
  check('⑧ 特征的速度一栏列出灵活移动的效果（+10）', await mobileRow.isVisible() && /\+\s?10/.test(await mobileRow.innerText()), await mobileRow.innerText().catch(() => '没有这一行'))
  await shot('12-traits-effect')
  const tOff = Date.now(); await mobileRow.getByRole('switch').click()
  check('⑧ 点下去开关马上变关（不等写完）', (await mobileRow.getByRole('switch').getAttribute('aria-checked')) === 'false')
  for (let i = 0; i < 40 && (await S('s.system.attributes.movement.walk')) === walkOn; i++) await page.waitForTimeout(250)
  const offMs = Date.now() - tOff; await settle(page, 600)
  const walkOff = await S('s.system.attributes.movement.walk')
  check('⑧ 开关 2 秒内生效', offMs < 2000, `${offMs}ms`)
  await shot('12b-traits-effect-off')
  check('⑧ 关掉灵活移动的效果：步行速度少 10', walkOff === walkOn - 10, `${walkOn} → ${walkOff}`)
  check('⑧ 写完后开关仍显示为关', (await mobileRow.getByRole('switch').getAttribute('aria-checked')) === 'false')
  await mobileRow.getByRole('switch').click()
  for (let i = 0; i < 40 && (await S('s.system.attributes.movement.walk')) !== walkOn; i++) await page.waitForTimeout(250)
  check('⑧ 再打开：步行速度回来', (await S('s.system.attributes.movement.walk')) === walkOn, String(await S('s.system.attributes.movement.walk')))
  await page.locator('.trpg-modal__close').click(); await settle(page, 400)
  check('每道题反馈都在 1 秒内', !slow.length, slow.join('；'))
} catch (e) {
  check('测试流程没中断', false, String(e?.message ?? e).slice(0, 500))
  await shot('99-error').catch(() => undefined)
} finally {
  clearTimeout(killer)
  const known = errors.filter((e) => !/gendata-nav-adventure-book-index|404/.test(e))
  check('没有未解释的页面报错', !known.length, known.slice(0, 4).join(' | '))
  await ctx.close(); server.close()
}
console.log(failures.length ? `FAILED ${failures.length}` : 'ALL PASS'); process.exit(failures.length ? 1 : 0)
console.log('ALL PASS')
