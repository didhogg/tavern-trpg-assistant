// P6 特殊特质 / 全局调整值（驾驶员 12-06）：一个窗口三栏（特性 · 种族特质 · 全局调整值），卡头两个按钮各开相应的栏；「…加值」统一叫「…调整值」；
// 数字框显示官方默认值；特质卡有「特殊特质」摘要行；种族 / 专长带来的项（自动赋予）显示成开着、锁住并写来源，后端读得到、取下后消失。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-special-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-special'), { ...options, viewport: { width: 1480, height: 1040 } })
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
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '特殊特质', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'cleric')
    await be.kernel.enter(owner)
    const built = await camp.backendWrite((k) => be.people.build(k, { name: '特质全测', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
    return { built: built.built?.status }
  }, pinia)
  check('造数据：牧师', made.built === 'complete', JSON.stringify(made))
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.waitForSelector('[data-testid=pp-row]')
  await page.getByTestId('pp-row').first().click(); await page.getByTestId('ps-head').waitFor(); await settle(page, 1200)
  await page.getByTestId('ps-tab-attr').click(); await settle(page, 1200)
  await page.getByTestId('ps-tab-attr').click(); await settle(page, 1000)
  const card = page.getByTestId('ps-attr-traits')
  const dlg = () => page.getByTestId('special-traits')
  const hdr = () => page.getByTestId('fields-header')
  const closeAll = async () => { for (let i = 0; i < 4 && (await page.locator('.trpg-modal').count()); i++) { await page.keyboard.press('Escape'); await settle(page, 400) } }
  const flagRow = (label) => dlg().locator('.st-row').filter({ hasText: label }).first()
  const flip = (label) => flagRow(label).locator('button, [role=switch], input').first().click()
  const line = () => text(page.getByTestId('ps-special-line'))
  const FB = (k) => S(`s.flags?.dnd5e?.${k} ?? null`)

  // ---- 特质卡：摘要行、两个按钮 ----
  check('特质卡有「特殊特质」摘要行，还没开任何项时写 —', /特殊特质/.test(await text(card)) && (await line()).trim().startsWith('—'), await line())
  check('两个按钮：特殊特质 / 全局调整值（没有「全局加值」旧叫法）', (await card.getByTestId('ps-special-traits').count()) === 1 && /全局调整值/.test(await text(card.getByTestId('ps-global-bonuses'))) && !/全局加值/.test(await text(card)))

  // ---- 特殊特质窗口（前两栏）----
  await card.getByTestId('ps-special-traits').click(); await dlg().waitFor(); await settle(page, 900)
  const secs = (await dlg().locator('.pf-card h4').allInnerTexts()).map((x) => x.trim())
  check('「特殊特质」按钮只开前两栏：特性、种族特质（没有全局调整值）', JSON.stringify(secs) === JSON.stringify(['特性', '种族特质']), JSON.stringify(secs))
  check('标题栏右侧有 撤销 / 重做', (await hdr().getByTestId('fields-undo').count()) === 1 && (await hdr().getByTestId('fields-redo').count()) === 1)
  const row0 = flagRow('金刚魂')
  const geom = await row0.evaluate((e) => { const n = e.querySelector('.st-name').getBoundingClientRect(); const c = e.querySelector('.st-control').getBoundingClientRect(); const h = e.querySelector('.st-hint').getBoundingClientRect(); return { sameLine: Math.abs(n.top - c.top) < 20, hintBelow: h.top > n.bottom - 2, hintWide: h.width > e.getBoundingClientRect().width * 0.6 } })
  check('布局：名字和开关在同一行，说明在下面通栏', geom.sameLine && geom.hintBelow && geom.hintWide, JSON.stringify(geom))
  const ph = await dlg().locator('.st-row[data-kind=number] input').evaluateAll((els) => els.map((e) => e.placeholder))
  check('数字框显示官方默认值（重击阈值 20 / 20 / 近战重击伤害骰 0）', JSON.stringify(ph) === JSON.stringify(['20', '20', '0']), JSON.stringify(ph))
  await shot('01-特殊特质')
  const prc0 = await S('s.system.skills.prc.passive')
  await flip('观察者'); await flip('万事通')
  await flagRow('武器重击阈值').locator('input').fill('19')
  await dlg().getByTestId('special-save').click(); await settle(page, 2500)
  check('保存：观察者、万事通、武器重击阈值 19 写进官方 flags', (await FB('observantFeat')) === true && (await FB('jackOfAllTrades')) === true && (await FB('weaponCriticalThreshold')) === 19)
  check('后端真算进去：被动察觉提高（观察者 +5、万事通半熟练）', (await S('s.system.skills.prc.passive')) > prc0 + 4, `${prc0} → ${await S('s.system.skills.prc.passive')}`)
  const l1 = await line()
  check('特质卡摘要行跟着刷新：观察者（专长）· 万事通 · 武器重击阈值 19', /观察者/.test(l1) && /万事通/.test(l1) && /武器重击阈值 19/.test(l1), l1)
  await page.getByTestId('ps-special-line').scrollIntoViewIfNeeded(); await settle(page, 300); await shot('02-摘要行')

  // ---- 全局调整值（第三栏）----
  await card.getByTestId('ps-global-bonuses').click(); await dlg().waitFor(); await settle(page, 900)
  const gsecs = (await dlg().locator('.pf-card h4').allInnerTexts()).map((x) => x.trim())
  check('「全局调整值」按钮只开第三栏', JSON.stringify(gsecs) === JSON.stringify(['全局调整值']), JSON.stringify(gsecs))
  const names = (await dlg().locator('.st-name').allInnerTexts()).map((x) => x.trim())
  check('官方 addBonus 走法：14 项（法术 DC 1 + 检定 / 豁免 / 技能 / 工具 4 + 攻击 5 + 伤害 4）', names.length === 14, `${names.length}: ${names.join('｜')}`)
  check('每一项都叫「…调整值」，没有「加值」', names.every((n) => /调整值$/.test(n) && !/加值/.test(n)), names.join('｜'))
  const phs = await dlg().locator('.pf-adjust-in').evaluateAll((els) => els.map((e) => e.placeholder))
  check('都是「不填 + 步进」的框', phs.length === 14 && phs.every((x) => x === '不填'), String(phs.length))
  await shot('03-全局调整值')
  const mw = flagRow('近战武器攻击调整值').locator('.pf-adjust-step button').first()
  await mw.click(); await mw.click()
  await flagRow('全局法术DC调整值').locator('.pf-adjust-step button').first().click()
  const dc0 = await S('s.system.attributes.spelldc ?? s.system.attributes.spell?.dc ?? null')
  await dlg().getByTestId('special-save').click(); await settle(page, 2500)
  const rolls = await S('({ mw: s.system.rolls.attack.mwak.bonus, dc: s.system.bonuses.spell.dc })')
  check('保存：近战武器攻击调整值 2、全局法术DC调整值 1 写进官方字段', rolls.mw === '2' && rolls.dc === '1', JSON.stringify(rolls))
  const dc1 = await S('s.system.attributes.spelldc ?? s.system.attributes.spell?.dc ?? null')
  check('后端真算进去：法术豁免 DC 加了 1', dc0 === null || dc1 === dc0 + 1, `${dc0} → ${dc1}`)
  // 撤销
  await card.getByTestId('ps-global-bonuses').click(); await dlg().waitFor(); await settle(page, 700)
  await hdr().getByTestId('fields-undo').click(); await settle(page, 2500)
  const rolls2 = await S('({ mw: s.system.rolls.attack.mwak.bonus, dc: s.system.bonuses.spell.dc })')
  check('标题栏「撤销」：全局调整值回到没填', !rolls2.mw && !rolls2.dc, JSON.stringify(rolls2))
  await closeAll()

  // ---- 自动赋予：加一个带标志的专长（警觉），后端读得到 ----
  const added = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app'); const person = ps._s.get('person')
    const be = app.svc().backend
    const p = await h.service.parsed('cn-official', 'feat')
    for (let i = 0; i < p.items.length; i++) { if (p.sources[i] !== 'PHB' || !/警觉/.test(String(p.items[i].name))) continue; const r = await camp.backendWrite((k) => be.people.add(k, person.id, [{ set: 'cn-official', prop: 'feat', hash: p.hashes[i] }])); await person.reload(); return JSON.stringify(r).slice(0, 80) }
    return null
  }, pinia)
  check('造数据：加上「警觉」专长', !!added && /complete/.test(added), String(added))
  await settle(page, 2500)
  const l2 = await line()
  check('自动赋予 · 摘要行：警觉（专长）出现了（效果带来的，不是手拨的）', /警觉/.test(l2), l2)
  const srcAlert = await page.evaluate(async (P) => { const r = await eval(P)._s.get('person').specialTraits(); const f = r.sections.flatMap((x) => x.fields).find((x) => x.key === 'initiativeAlert'); return { value: f.value, granted: f.granted.length } }, pinia)
  check('自动赋予 · 后端：存的值（手拨的）没动，但「带来它的效果」读得到', srcAlert.value === null && srcAlert.granted === 1, JSON.stringify(srcAlert))
  await card.getByTestId('ps-special-traits').click(); await dlg().waitFor(); await settle(page, 900)
  const alert = flagRow('警觉（专长）')
  check('自动赋予 · 窗口：警觉一行开着、锁住，写着来自哪件东西', (await alert.getAttribute('data-granted')) !== null && /由「警觉」带来/.test(await text(alert)) && (await alert.locator('button, [role=switch], input').first().isDisabled()), await text(alert))
  const other = flagRow('金刚魂')
  check('自动赋予 · 别的项不受影响：金刚魂还是关的、可拨的', (await other.getAttribute('data-granted')) === null && !(await other.locator('button, [role=switch], input').first().isDisabled()))
  await shot('04-自动赋予')
  await closeAll()
  // 取下：删掉那件专长，赋予消失
  const gone = await page.evaluate(async (P) => {
    const ps = eval(P); const person = ps._s.get('person'); const feat = (person.sheet.items ?? []).find((i) => i.type === 'feat')
    return feat ? await person.edit('删专长', [{ kind: 'itemDelete', itemId: feat._id ?? feat.id }]) : null
  }, pinia)
  await settle(page, 2500)
  const l3 = await line()
  check('自动赋予 · 把专长取走（删除）后，摘要行里的警觉也没了', gone !== null && !/警觉/.test(l3), `${gone} | ${l3}`)
  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, JSON.stringify(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 特殊特质与全局调整值')
