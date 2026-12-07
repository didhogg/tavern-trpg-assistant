// (本场景) 职业缺陷修复（2026-12-05）：更换职业保留等级、逐级选成长；删 / 换职业连子职业一起；种族背景不丢；主职排第一；兼职门槛三档。
// 底座 P6-R 职业流程（驾驶员 11-25 评测：主职业、目标等级、子职业、兼职是同一次人物变更，照作者自己的升级）：
//   空白人物 → 选德鲁伊 → 先选目标等级 2 → 同一流程里只列德鲁伊的子职业，选月亮结社 → 作者问答（不再问等级）→ 一次确认
//   → 德鲁伊 2 级 + 月亮结社紧贴在下；等级下拉升到 3 级（不再问子职业、不问等级）；兼职只列别的职业、从 1 级加、不问等级；
//   再加一个战士 2 级前不到门槛不问子职业。另起一个空白人物：德鲁伊 2 级「稍后再选」→ 职业下面留「选子职业」→ 补选只问作者的题，职业仍 2 级。
// 截图 work/p6-ui/shots-classfix-<内核>/。
import { rm, mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-classfix-${engineName}`
await rm(shots, { recursive: true, force: true }); await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-class-fix'), { ...options, viewport: { width: 1280, height: 860 } })
const page = await ctx.newPage()
page.setDefaultTimeout(90_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 300)}`) })
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const dlg = () => page.getByTestId('origins-dialog')
const openOrigins = async () => { if (!await dlg().isVisible()) { await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400) } }
/** 问答里每道题的题目（检查有没有再问等级）。 */
const titles = []
/** 答完、确认后等人物读数换成新的（记下从确认到画面换好的毫秒）。 */
const shown = []
const answer = async (tag, opts = {}) => {
  // opts.onReady：确认前看一眼清单
  const sig = `JSON.stringify(s.items.map((i) => i.id + (i.system?.levels ?? '')))`
  const before = await S(sig)
  const steps = await answerImport(page, { ...opts, onStep: async (n, title) => { titles.push(title); return shot(`${tag}-q${n}`) } })
  const t0 = Date.now()
  await page.waitForFunction(`(() => { const s = ${pinia}._s.get('person').sheet; return ${sig} !== ${JSON.stringify(before)} })()`, null, { timeout: 30000 }).catch(() => {})
  shown.push(`${tag} ${steps.at(-1)?.ms ?? '?'}+${Date.now() - t0}ms`)
  await settle(page, 300)
  return steps
}
/** PHB 职业行：排除同名 XPHB 复刻（两者都含「PHB」字样，不能只按 PHB 搜索）。 */
const pickClassRow = async (query, name) => {
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill(query); await settle(page, 500)
  await page.getByTestId('ip-row').filter({ hasText: name }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
}
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async () => { const h = await import('/work/e2e-lib/harness.js'); for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) } })
  const made = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '职业缺陷修复', codeSet: 'cn' }))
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

  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.waitForSelector('[data-testid=pp-row]')
  await page.getByTestId('pp-row').filter({ hasText: '特征全测' }).first().click(); await page.getByTestId('ps-head').waitFor(); await settle(page, 1100)
  const snap = () => S(`({ classes: s.items.filter((i) => i.type === 'class').map((i) => i.system.identifier + ':' + i.system.levels), subs: s.items.filter((i) => i.type === 'subclass').map((i) => i.system.identifier + '@' + i.system.classIdentifier), race: s.items.filter((i) => i.type === 'race').length, bg: s.items.filter((i) => i.type === 'background').length, dRace: s.system.details.race, dBg: s.system.details.background, original: s.system.details.originalClass, max: s.system.attributes.hp.max, eff: s.system.attributes.hp.effectiveMax, value: s.system.attributes.hp.value, level: s.system.details.level })`)
  const growth = async () => { await page.evaluate(`${pinia}._s.get('person').loadLevels()`); await settle(page, 1500); return S(`(() => { const g = s.originGrowth ?? {}; return Object.fromEntries(Object.entries(g).map(([k, rows]) => [k, rows.filter((r) => r.hp).map((r) => r.level).sort()])) })()`) }

  // ---- 牧师选子职业（奥秘领域）→ 升到 3 级 ----
  await openOrigins()
  await dlg().getByTestId('ps-build-pick-sub').click()
  await dlg().getByTestId('origins-subclasses').waitFor(); await settle(page, 600)
  await dlg().getByTestId('origins-subclasses').locator('.osc-pick').first().locator('input').check()
  await dlg().locator('[data-testid^="origins-choose-subclass-"]:not([disabled])').first().click()
  await page.getByTestId('import-ask').waitFor(); titles.length = 0; await answer('01-domain')
  await openOrigins(); await dlg().getByTestId('ps-build-class').first().getByTestId('ps-build-level').click(); await page.getByRole('menuitem', { name: /^3 级/ }).click()
  await page.getByTestId('import-ask').waitFor(); await answer('02-lv3')
  const s3 = await snap()
  check('准备：牧师 3 级 + 子职业，种族背景在', s3.classes.join() === 'cleric:3' && s3.subs.length === 1 && s3.race === 1 && s3.bg === 1, JSON.stringify(s3))

  // ---- 更换职业：牧师 3 级 → 德鲁伊：默认保留 3 级，逐级选成长 ----
  await openOrigins()
  await dlg().getByTestId('ps-build-class').first().locator('.trpg-more').click()
  await page.getByRole('menuitem', { name: /更换该职业/ }).click(); await settle(page, 800)
  await pickClassRow('德鲁伊', '德鲁伊'); await page.getByTestId('ip-add').click(); await settle(page, 900)
  await page.getByTestId('class-prep-level').waitFor(); await shot('03-replace-level')
  check('更换：先问目标等级，默认就是被换掉的 3 级', await page.getByTestId('prep-replace-note').isVisible() && await page.getByTestId('prep-level-3').getAttribute('data-on') !== null && /保留原来的 3 级/.test(await page.getByTestId('prep-replace-note').innerText()))
  await page.getByTestId('prep-level-next').click(); await settle(page, 900)
  await page.getByTestId('ip-row').first().click(); await settle(page, 400); await page.getByTestId('ip-add').click(); await settle(page, 900)
  await page.getByTestId('import-ask').waitFor(); titles.length = 0; await shot('04-replace-ask')
  await answer('03-replace')
  const sr = await snap()
  check('更换后：德鲁伊 3 级（等级没丢）', sr.classes.join() === 'druid:3' && sr.level === 3, JSON.stringify(sr))
  check('更换后：旧子职业（奥秘领域）一起没了，只有德鲁伊自己的子职业', sr.subs.length === 1 && /@druid$/.test(sr.subs[0]), JSON.stringify(sr.subs))
  check('更换后：种族、背景还在', sr.race === 1 && sr.bg === 1, JSON.stringify(sr))
  check('更换后：最大生命由后端按新职业的逐级记录算出，当前生命不超过它', sr.max > 8 && sr.value <= sr.eff, JSON.stringify(sr))
  const gr = await growth()
  const druidId = await S(`s.items.find((i) => i.type === 'class').id`)
  check('更换后：成长里 1、2、3 级每一级都有生命记录（不是只剩首尾）', JSON.stringify(gr[druidId]) === JSON.stringify([1, 2, 3]), JSON.stringify(gr))
  const bk = await S('s.breakdown.hp')
  check('更换后：最大生命组成里德鲁伊 3 / 3 级都记了生命', bk.classes.length === 1 && bk.classes[0].recorded === 3 && bk.classes[0].levels === 3 && bk.classes[0].adjusted === bk.max, JSON.stringify(bk.classes))

  // ---- 删除职业：子职业一起删，种族背景不丢，生命跟着后端走 ----
  await openOrigins()
  await dlg().getByTestId('ps-build-class').first().locator('.trpg-more').click()
  await page.getByRole('menuitem', { name: /删除该职业/ }).click()
  await page.getByTestId('remove-confirm').waitFor({ timeout: 30000 }); await page.getByTestId('remove-confirm').getByText(/生命上限/).waitFor({ timeout: 60000 }); await settle(page, 400)
  check('删除预览写明子职业一起删除', /子职业[\s\S]*一起删除|一起删除/.test(await page.getByTestId('remove-confirm').innerText()), (await page.getByTestId('remove-confirm').innerText()).replace(/\s+/g, ' ').slice(-160))
  await page.getByTestId('remove-confirm-ok').click(); await settle(page, 2500)
  const sd = await snap()
  check('删除后：职业和子职业都没了，没有「对不上任何职业」的子职业', sd.classes.length === 0 && sd.subs.length === 0, JSON.stringify(sd))
  check('删除后：种族、背景还在', sd.race === 1 && sd.bg === 1, JSON.stringify(sd))
  check('删除后：最大生命 0，当前生命不超过最大生命', sd.max === 0 && sd.value <= Math.max(sd.eff, 0), JSON.stringify(sd))

  // ---- 兼职：设主职后换到第一位 ----
  await openOrigins(); await dlg().getByTestId('ps-build-add-class').click()
  await pickClassRow('德鲁伊', '德鲁伊'); await page.getByTestId('ip-add').click(); await settle(page, 900)
  await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId('prep-level-2').click(); await page.getByTestId('prep-level-next').click(); await settle(page, 900)
  await page.getByTestId('ip-later').click(); await settle(page, 600)
  await page.getByTestId('import-ask').waitFor(); await answer('05-druid2')
  await openOrigins(); await dlg().getByTestId('ps-build-multiclass').click()
  await page.getByTestId('ip-search').waitFor()
  const rawGate = await page.evaluate(async (P) => { const h = await import('/work/e2e-lib/harness.js'); const ps = eval(P); const app = ps._s.get('app'); const camp = ps._s.get('campaign'); const person = ps._s.get('person'); const library = await app.svc().backend.kernelSave.libraryOf(camp.owner.ownerKey); const pool = await h.scoped.query(library, 'class'); const refs = pool.slice(0, 6).map((r) => r.ref); const got = await person.multiclassGate(refs); return { names: pool.slice(0, 6).map((r) => `${r.item.name}:${r.item.source}`), got, abil: Object.fromEntries(Object.entries(person.sheet.system.abilities).map(([k, v]) => [k, v.value])) } }, pinia)
  console.log('GATE ' + JSON.stringify(rawGate))
  // 门槛三档：提示档写差在哪、严格档不能选、不检查不显示
  const t0 = Date.now(); await page.getByTestId('ip-gate-warn').click(); await page.getByTestId('ip-gate').first().waitFor({ timeout: 90000 }); console.log('GATE-UI-MS ' + (Date.now() - t0)); await settle(page, 500)
  const warnRows = await page.getByTestId('ip-gate').allInnerTexts()
  check('兼职门槛（提示档）：属性不够的职业那一行写「兼职要求 …（现在 N）」', warnRows.length > 0 && warnRows.every((t) => /兼职要求/.test(t) && /现在 \d+/.test(t)), warnRows.slice(0, 3).join(' | '))
  await shot('06-gate-warn')
  // 驾驶员 12-07：兼职列表行高固定，警告折成两行会压在上一行 / 下一行上 → 每行的字不能超出行框，相邻行不重叠，警告只占一行
  const layout = await page.evaluate(() => {
    const rows = [...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('[data-testid=ip-row]')]
    const over = []; const overlap = []; const wrapped = []
    rows.forEach((r, i) => {
      const b = r.getBoundingClientRect(); const next = rows[i + 1]?.getBoundingClientRect()
      if (r.scrollHeight > r.clientHeight + 1) over.push(r.querySelector('.lib-name')?.firstChild?.textContent)
      if (next && b.bottom > next.top + 1) overlap.push(i)
      const g = r.querySelector('[data-testid=ip-gate]'); if (g && g.getBoundingClientRect().height > 20) wrapped.push(g.textContent)
    })
    return { n: rows.length, over, overlap, wrapped }
  })
  check('兼职列表：每行的字都在行框里、相邻行不重叠、「兼职要求」只占一行', layout.n > 0 && layout.over.length === 0 && layout.overlap.length === 0 && layout.wrapped.length === 0, JSON.stringify(layout))
  const blockedRow = page.getByTestId('ip-row').filter({ has: page.getByTestId('ip-gate') }).first()
  await blockedRow.click(); await settle(page, 500)
  check('提示档：不满足的仍可选', await page.getByTestId('ip-add').isEnabled())
  await page.getByTestId('ip-gate-strict').click(); await settle(page, 600)
  check('严格档：不满足的那行变红、写「不满足兼职要求」', /不满足兼职要求/.test(await blockedRow.innerText()))
  check('严格档：选中不满足的职业，「加这个职业」灰着并写明原因', await page.getByTestId('ip-add').isDisabled() && await page.getByTestId('ip-gate-why').isVisible())
  await shot('07-gate-strict')
  await page.getByTestId('ip-gate-off').click(); await settle(page, 600)
  check('不检查档：不显示门槛，可以选', await page.getByTestId('ip-gate').count() === 0 && await page.getByTestId('ip-add').isEnabled())
  await page.getByTestId('ip-gate-warn').click(); await settle(page, 400)
  await page.getByTestId('ip-search').fill('魔契师'); await settle(page, 500)
  await page.getByTestId('ip-row').filter({ hasText: '魔契师' }).first().click(); await page.getByTestId('ip-add').click(); await settle(page, 900)
  if (await page.getByTestId('ip-later').isVisible().catch(() => false)) { await page.getByTestId('ip-add').click(); await settle(page, 900) }
  await page.getByTestId('import-ask').waitFor(); await answer('08-warlock')
  await openOrigins()
  const order0 = await dlg().getByTestId('ps-build-class').allInnerTexts()
  check('设主职前：主职德鲁伊在第一行', /主职/.test(order0[0] ?? '') && /德鲁伊/.test(order0[0] ?? ''), order0.map((t) => t.replace(/\s+/g, ' ').slice(0, 24)).join(' | '))
  await dlg().getByTestId('ps-build-class').filter({ hasText: '魔契师' }).locator('.trpg-more').click(); await page.getByRole('menuitem', { name: '设置为主职业' }).click(); await settle(page, 1500)
  const order1 = await dlg().getByTestId('ps-build-class').allInnerTexts()
  check('设魔契师为主职后：魔契师（主职）换到第一行，德鲁伊排第二', /主职/.test(order1[0] ?? '') && /魔契师/.test(order1[0] ?? '') && /兼职/.test(order1[1] ?? '') && /德鲁伊/.test(order1[1] ?? ''), order1.map((t) => t.replace(/\s+/g, ' ').slice(0, 24)).join(' | '))
  await page.locator('.trpg-modal__close').last().click(); await settle(page, 400)
  const head = await page.getByTestId('ps-unit-classes').innerText()
  check('页头的职业与出身框：主职也在第一位', head.replace(/\s+/g, ' ').indexOf('魔契师') < head.replace(/\s+/g, ' ').indexOf('德鲁伊'), head.replace(/\s+/g, ' '))
  const relevant = errors.filter((e) => !/gendata-nav-adventure-book-index|Failed to load resource/.test(e))
  check('没有页面报错', relevant.length === 0, relevant.join(' | '))
} finally { await ctx.close(); server.close(); clearTimeout(killer) }
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 职业缺陷修复：更换保留等级、子职业一起删、种族背景不丢、主职第一、兼职门槛三档')
