// P6-R 职业变更后的状态收尾（驾驶员 12-06 报告）：换职业 / 重选第 1 级 / 降级之后，生命值已经回到满，不能留着没人选过的「浴血」；
//   换成别的职业后，旧职业的契约魔法位不能还显示一格；法术位按新职业算。
//   魔契师 1 级 → 重选第 1 级 → 更换成术士 3 级 → 降回 1 级，每一步读：状态、生命值、法术位行。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-classstate-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-class-state'), { ...options, viewport: { width: 1280, height: 860 } })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const J = (x) => JSON.stringify(x)
const dlg = () => page.getByTestId('origins-dialog')
const openOrigins = async () => { if (!await dlg().isVisible()) { await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400) } }
const pickClassRow = async (query, name) => {
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill(query); await settle(page, 500)
  await page.getByTestId('ip-row').filter({ hasText: name }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
}
const state = () => S(`({ classes: s.items.filter((i) => i.type === 'class').map((i) => i.system.identifier + ':' + i.system.levels).join(), hp: [s.system.attributes.hp.value, s.system.attributes.hp.effectiveMax ?? s.system.attributes.hp.max], statuses: s.statuses, slots: (s.shellRows?.slots ?? []).map((x) => (x.pact ? 'pact' : 'L' + x.level) + ':' + x.value + '/' + x.max) })`)
const answer = async () => { await answerImport(page, {}); await settle(page, 1800) }
const shot = (n) => page.screenshot({ path: `${shots}/${n}.png` })

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '职业状态', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill('邪术士'); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)

  // ① 魔契师 1 级
  await openOrigins(); await dlg().getByTestId('ps-build-add-class').click()
  await pickClassRow('魔契师', '魔契师'); await page.getByTestId('ip-add').click()
  await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId('prep-level-1').click(); await page.getByTestId('prep-level-next').click()
  await page.getByTestId('ip-title').waitFor(); await page.getByTestId('ip-row').first().click(); await settle(page, 400); await page.getByTestId('ip-add').click()
  await page.getByTestId('import-ask').waitFor(); await answer()
  let st = await state()
  check('① 魔契师 1 级：生命满、没有浴血、有契约魔法位', st.classes === 'warlock:1' && st.hp[0] === st.hp[1] && st.hp[1] > 0 && !st.statuses.includes('bloodied') && st.slots.some((x) => /^pact:/.test(x)), J(st))
  await shot('01-warlock1')

  // ② 重选第 1 级
  await openOrigins(); await dlg().getByTestId('origins-tab-growth').click(); await dlg().getByTestId('level-group-1').waitFor()
  await dlg().getByTestId('level-group-1').getByTestId('origins-redo-level').click(); await page.getByTestId('import-ask').waitFor(); await answer()
  st = await state()
  check('② 重选第 1 级后：生命满，没有留下浴血', st.classes === 'warlock:1' && st.hp[0] === st.hp[1] && !st.statuses.includes('bloodied'), J(st))

  // ③ 更换成术士 3 级
  await openOrigins(); await dlg().getByTestId('ps-build-class').first().locator('.trpg-more').click()
  await page.getByRole('menuitem', { name: /更换该职业/ }).click(); await settle(page, 800)
  await pickClassRow('术士', '术士'); await page.getByTestId('ip-add').click()
  await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId('prep-level-3').click(); await page.getByTestId('prep-level-next').click()
  await page.getByTestId('ip-title').waitFor(); await page.getByTestId('ip-row').first().click(); await settle(page, 400); await page.getByTestId('ip-add').click()
  await page.getByTestId('import-ask').waitFor(); await answer()
  st = await state()
  check('③ 换成术士 3 级：生命满、没有浴血', st.classes === 'sorcerer:3' && st.hp[0] === st.hp[1] && !st.statuses.includes('bloodied'), J(st))
  check('③ 法术位按术士算（1 环 4、2 环 2），旧职业的契约魔法位没有了', st.slots.join() === 'L1:4/4,L2:2/2', J(st.slots))
  await openOrigins(); await shot('02-sorcerer3')
  await page.locator('.trpg-modal__close').first().click(); await settle(page, 400)
  await page.getByTestId('ps-tab-spell').click(); await settle(page, 1200); await shot('03-spells-tab')

  // ④ 降回 1 级
  await openOrigins(); await dlg().getByTestId('ps-build-class').first().getByTestId('ps-build-level').click()
  await page.getByRole('menuitem', { name: /^1 级/ }).click(); await dlg().getByTestId('origins-level-down-ok').waitFor(); await dlg().getByTestId('origins-level-down-ok').click()
  for (let i = 0; i < 40 && (await state()).classes !== 'sorcerer:1'; i++) await page.waitForTimeout(300)
  await settle(page, 1500)
  st = await state()
  check('④ 降回 1 级：生命满、没有浴血，法术位按 1 级算（1 环 2）', st.classes === 'sorcerer:1' && st.hp[0] === st.hp[1] && !st.statuses.includes('bloodied') && st.slots.join() === 'L1:2/2', J(st))
  // ⑤ 生命值确实很低时浴血照旧（官方加的），之后做别的改动也不会被收尾拿掉
  await page.evaluate(`${pinia}._s.get('person').edit('受伤', [{ kind: 'set', path: 'system.attributes.hp.value', value: 2 }])`); await settle(page, 1800)
  check('⑤ 生命 2 / 6：官方加上了浴血', (await state()).statuses.includes('bloodied'), J(await state()))
  await page.evaluate(`${pinia}._s.get('person').edit('改个无关的', [{ kind: 'set', path: 'system.details.biography.public', value: '<p>x</p>' }])`); await settle(page, 1800)
  check('⑤ 之后做不相干的改动，浴血还在（收尾不会拿掉真的低生命）', (await state()).statuses.includes('bloodied'), J(await state()))
  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 职业变更后的状态收尾')
