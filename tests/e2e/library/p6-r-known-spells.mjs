// P6-R 职业 / 等级出题缺「已学法术」（驾驶员 12-06 报告：邪术士 1 级选不了 1 环法术）：
//   作者的职业导入只问戏法，不问已学法术；frame/known-spells.ts 照作者自己的「选戏法」那一步补上这一步（作者的法术组件算数 + 作者原来的写入）。
//   逐个职业真点：魔契师 1 级 / 升到 2 级、术士 3 级、法师 1 级、游侠 2 级（没有戏法的施法职业）、牧师 1 级（准备法术职业，不该多问）。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-known-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-known'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const J = (x) => JSON.stringify(x)
const dlg = () => page.getByTestId('origins-dialog')
const openOrigins = async () => { if (!await dlg().isVisible()) { await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400) } }
const titles = []
const answer = async (tag) => {
  titles.length = 0
  const log = await answerImport(page, { onStep: async (n, title) => { titles.push(title); if (/已学法术/.test(title)) await page.screenshot({ path: `${shots}/${tag}-known.png` }) } })
  await settle(page, 1800)
  return log
}
const pickClassRow = async (query, name) => {
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill(query); await settle(page, 500)
  await page.getByTestId('ip-row').filter({ hasText: name }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
}
const newBlank = async (name) => {
  if (await page.getByTestId('ps-head').isVisible()) { await page.locator('.trpg-modal__close').first().click({ timeout: 2000 }).catch(() => {}); await page.getByTestId('ps-back').click(); await settle(page, 600) }
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill(name); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
}
/** 加职业到几级（子职业到门槛就选第一个）→ 答完。 */
const addClass = async (query, name, level, tag) => {
  await openOrigins(); await dlg().getByTestId('ps-build-add-class').click()
  await pickClassRow(query, name); await page.getByTestId('ip-add').click()
  await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId(`prep-level-${level}`).click(); await page.getByTestId('prep-level-next').click(); await settle(page, 1200)
  if (await page.getByTestId('ip-title').count()) { await page.getByTestId('ip-row').first().click(); await settle(page, 400); await page.getByTestId('ip-add').click(); await settle(page, 900) }
  await page.getByTestId('import-ask').waitFor()
  return answer(tag)
}
const levelUp = async (level, tag) => {
  await openOrigins(); await dlg().getByTestId('ps-build-class').first().getByTestId('ps-build-level').click()
  await page.getByRole('menuitem', { name: new RegExp(`^${level} 级`) }).click(); await settle(page, 900)
  await page.getByTestId('import-ask').waitFor()
  return answer(tag)
}
const spellsByLevel = () => S(`s.items.filter((i) => i.type === 'spell').reduce((m, i) => { m[i.system.level] = (m[i.system.level] ?? 0) + 1; return m }, {})`)
/** 1 环以上的法术：施法方式与准备状态（作者组件按职业施法类型写：契约魔法 → pact，准备型施法者 → 可准备）。 */
const spellModes = () => S(`s.items.filter((i) => i.type === 'spell' && i.system.level > 0).map((i) => i.system.method + ':' + i.system.prepared)`)
const asked = () => titles.filter((t) => /已学法术/.test(t)).length

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '已学法术', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)

  // ① 魔契师 1 级：戏法 2 + 已学法术 2 个 1 环
  await newBlank('邪术士')
  await addClass('魔契师', '魔契师', 1, 'warlock1')
  let by = await spellsByLevel()
  check('① 魔契师 1 级：作者多问了「选择已学法术」一题', asked() === 1, J(titles))
  check('① 魔契师 1 级：人物里有 2 个 1 环法术（已学），戏法也在', (by[1] ?? 0) === 2 && (by[0] ?? 0) >= 2, J(by))
  await page.screenshot({ path: `${shots}/warlock1-spells.png` })
  let modes = await spellModes()
  check('① 魔契师 1 级：已学的 1 环法术都是契约魔法（pact），归进「契约魔法」组而不是「1 环」', modes.length === 2 && modes.every((m) => m.startsWith('pact:')), J(modes))

  // ② 升到 2 级：已学法术 2 → 3，只问还差的 1 个
  await levelUp(2, 'warlock2')
  by = await spellsByLevel()
  check('② 魔契师升 2 级：又问了一次已学法术，1 环法术变成 3 个', asked() === 1 && (by[1] ?? 0) === 3, `${J(titles)} ${J(by)}`)
  // ③ 升到 3 级：已学法术 4（契约法术位变 2 环）
  modes = await spellModes()
  check('② 魔契师升 2 级后新学的也是 pact', modes.length === 3 && modes.every((m) => m.startsWith('pact:')), J(modes))
  await levelUp(3, 'warlock3')
  by = await spellsByLevel()
  check('③ 魔契师升 3 级：已学法术共 4 个（作者的数）', asked() === 1 && ((by[1] ?? 0) + (by[2] ?? 0)) === 4, `${J(titles)} ${J(by)}`)

  // ④ 术士 3 级、法师 1 级（法术书 6 个）、游侠 2 级（没有戏法也要问）、牧师 1 级（不该多问）
  await newBlank('术士'); await addClass('术士', '术士', 3, 'sorcerer3'); by = await spellsByLevel()
  check('④ 术士 3 级：问了已学法术，1 环 + 2 环合计 4 个（作者的数）', asked() === 1 && ((by[1] ?? 0) + (by[2] ?? 0)) >= 4, `${J(titles)} ${J(by)}`)
  modes = await spellModes()
  check('④ 术士 3 级：已学法术用普通法术位（spell）', modes.length >= 4 && modes.every((m) => m.startsWith('spell:')), J(modes))
  await newBlank('法师'); await addClass('法师', '法师', 1, 'wizard1'); by = await spellsByLevel()
  modes = await spellModes()
  check('④ 法师 1 级：本书法术不是「始终准备」（能准备 / 取消），不然准备按钮全灰', modes.length === 6 && modes.every((m) => m.startsWith('spell:') && m !== 'spell:2'), J(modes))
  check('④ 法师 1 级：法术书里 6 个 1 环法术', asked() === 1 && (by[1] ?? 0) === 6, `${J(titles)} ${J(by)}`)
  await newBlank('游侠'); await addClass('游侠', '游侠', 2, 'ranger2'); by = await spellsByLevel()
  check('④ 游侠 2 级（作者没有戏法这一步也问）：2 个已学 1 环法术', asked() === 1 && (by[1] ?? 0) === 2, `${J(titles)} ${J(by)}`)
  await newBlank('牧师'); await addClass('牧师', '牧师', 1, 'cleric1'); by = await spellsByLevel()
  check('④ 牧师 1 级（准备法术职业）：不多问已学法术，题目和以前一样', asked() === 0, J(titles))
  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 已学法术出题')
