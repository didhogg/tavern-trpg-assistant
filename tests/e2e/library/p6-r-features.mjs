// P6-R 特性页（驾驶员 12-08）：来源列中文、职业特性挂库条目（链接 + 中文说明）、种族特性中文说明、列贴近名字、新建特性按钮在「从库里加」旁、
//   快捷新建小窗（放哪一组 → advancementRoot）、特性卡四页签且没有载具字段。魔契师 1 级 + 人类（变体）+ 侍僧。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-features-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-features'), { ...options, viewport: { width: 1900, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(45_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const dlg = () => page.getByTestId('origins-dialog')
const closeModals = async () => { for (let i = 0; i < 4; i++) { const b = page.locator('.trpg-modal__close').last(); if (!(await b.count())) break; await b.click({ timeout: 2000 }).catch(() => {}); await settle(page, 300) } }
const pickRow = async (query) => {
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill(query); await settle(page, 500)
  if (await page.getByTestId('ip-gate-off').count()) { await page.getByTestId('ip-gate-off').click(); await settle(page, 300) }
  await page.getByTestId('ip-row').filter({ hasText: query }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
  await page.getByTestId('ip-add').click()
}
/** 点完「加」以后可能依次出现：选等级、选子职业、问答页；见到什么处理什么，直到问答页出来。 */
const through = async () => {
  for (let i = 0; i < 4; i++) {
    await page.waitForFunction(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; return !!r.querySelector('[data-testid=import-ask],[data-testid=class-prep-level],[data-testid=ip-title]') })
    if (await page.getByTestId('import-ask').count()) return
    if (await page.getByTestId('class-prep-level').count()) { await page.getByTestId('prep-level-1').click(); await page.getByTestId('prep-level-next').click(); await settle(page, 1200); continue }
    if (await page.getByTestId('ip-title').count()) { await page.getByTestId('ip-row').first().click(); await settle(page, 400); await page.getByTestId('ip-add').click(); await settle(page, 900) }
  }
}
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '特性页', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill('特性页'); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
  // 法师 1 级
  await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400)
  await dlg().getByTestId('ps-build-add-class').click(); await pickRow('魔契师'); await through(); await answerImport(page, {}); await settle(page, 2000)
  await closeModals(); await settle(page, 500)

  const addOrigin = async (kind, search, match) => {
    await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400)
    await dlg().getByTestId(`ps-build-pick-${kind}`).click()
    await page.getByTestId('ip-search').fill(search); await settle(page, 500)
    if (await page.getByTestId('ip-gate-off').count()) { await page.getByTestId('ip-gate-off').click(); await settle(page, 300) }
    await page.getByTestId('ip-row').filter({ hasText: match }).first().click(); await settle(page, 400)
    await page.getByTestId('ip-add').click()
    await page.getByTestId('import-ask').waitFor(); await answerImport(page, {}); await settle(page, 2000)
    await closeModals(); await settle(page, 500)
  }
  await addOrigin('race', '人类', /人类\s*\(变体\)/)
  await addOrigin('background', '侍僧', /侍僧/)
  // 把小窗拉宽（空位多时旧样子名字和列隔得最远）
  const handle = await page.locator('.trpg-resize').boundingBox()
  await page.mouse.move(handle.x + 10, handle.y + 10); await page.mouse.down(); await page.mouse.move(handle.x + 640, handle.y + 60, { steps: 6 }); await page.mouse.up(); await settle(page, 500)
  await page.getByTestId('ps-tab-feat').click(); await settle(page, 1500)
  await page.screenshot({ path: `${shots}/feat-1-top.png` })
  const rowsOf = async () => page.evaluate(() => {
    const r = document.querySelector('#trpg-assistant-root').shadowRoot
    return [...r.querySelectorAll('[data-testid=ps-feat] li.dt-row')].map((li) => {
      const cells = [...li.querySelectorAll('.dt-cell')]; const nm = li.querySelector('.dt-name')?.getBoundingClientRect(); const c0 = cells[0]?.getBoundingClientRect()
      const last = cells[cells.length - 1]?.getBoundingClientRect(); const acts = li.querySelector('.dt-acts')?.getBoundingClientRect()
      return { name: li.querySelector('.dt-title')?.textContent ?? '', link: !!li.querySelector('.dt-title--link'), source: cells[cells.length - 1]?.textContent.trim() ?? '', gapRem: nm && c0 ? (c0.left - nm.left) / 16 : null, tail: last && acts ? acts.left - last.right : null, h: li.getBoundingClientRect().height }
    })
  })
  const rows = await rowsOf()
  const row = (n) => rows.find((x) => x.name === n)
  check('来源列没有英文单词（职业特性、种族特性、背景特性都是中文）', rows.length >= 8 && rows.every((x) => !/[A-Za-z]{3,}/.test(x.source)), JSON.stringify(rows.map((x) => x.source)))
  check('魔契师特性的来源写「魔契师 1」；子职业特性带子职业名', row('契约魔法')?.source === '魔契师 1' && /^魔契师 1（.+）$/.test(row('历经死亡')?.source ?? ''), JSON.stringify([row('契约魔法')?.source, row('历经死亡')?.source]))
  check('种族特性来源是种族中文名、背景特性来源是背景中文名', /人类/.test(row('年龄')?.source ?? '') && /侍僧/.test(row('特性：信仰庇护')?.source ?? ''), JSON.stringify([row('年龄')?.source, row('特性：信仰庇护')?.source]))
  check('职业特性的名字是库资料链接', row('契约魔法')?.link === true && row('历经死亡')?.link === true)
  check('来源列紧挨着行按钮（中间没有空位列）、名字列只留到够用（不超过 24rem）', rows.every((x) => x.tail !== null && Math.abs(x.tail) <= 2 && x.gapRem !== null && x.gapRem <= 24), JSON.stringify(rows.map((x) => [x.tail, x.gapRem])))
  check('每一行一行放得下（行高不超过 64px，来源不再挤成两行）', rows.every((x) => x.h <= 64), JSON.stringify(rows.map((x) => x.h)))
  // 展开：职业特性 = 库里中文；种族特性 = 后端按条目位置取的中文
  const li = (n) => page.locator('[data-testid=ps-feat] li.dt-row').filter({ has: page.locator('.dt-title', { hasText: n }) }).first()
  await li('契约魔法').getByTestId('ps-row-expand').click(); await settle(page, 900)
  const d1 = await li('契约魔法').locator('.dt-detail').innerText()
  check('展开契约魔法：库里的中文原文，没有英文说明', /魔契师/.test(d1) && !/Your arcane research/.test(d1), d1.slice(0, 120))
  await li('年龄').getByTestId('ps-row-expand').click(); await settle(page, 900)
  const d2 = await li('年龄').locator('.dt-detail').innerText()
  check('展开种族特性「年龄」：中文说明，不露英文原文', /[一-鿿]{4,}/.test(d2) && !/Humans reach adulthood/.test(d2), d2.slice(0, 160))
  // 点「调整这条特性」：卡里说明页签也是同一份中文（驾驶员 12-08：外面中文、进去英文）
  await li('年龄').getByTestId('ps-adjust').click(); await settle(page, 1200)
  const cardDesc = await page.getByTestId('ic-desc-body').innerText()
  check('特性卡「说明」页签：种族特性「年龄」和外面一样是中文，不是英文原文', /[一-鿿]{4,}/.test(cardDesc) && !/Humans reach adulthood/.test(cardDesc), cardDesc.slice(0, 120))
  await page.getByTestId('ic-desc-edit').click(); await settle(page, 400)
  const draftText = await page.getByTestId('ic-desc-text').inputValue()
  check('点「编辑说明」：输入框起点也是中文', /[一-鿿]{4,}/.test(draftText) && !/Humans reach adulthood/.test(draftText), draftText.slice(0, 120))
  await page.getByTestId('ic-desc-cancel').click(); await settle(page, 300)
  await page.locator('.trpg-modal__close').last().click(); await settle(page, 500)
  await page.screenshot({ path: `${shots}/feat-2-expanded.png` })
  check('展开里的按钮写「调整这条特性」', (await li('契约魔法').getByTestId('ps-adjust').innerText()).includes('调整这条特性'))
  // 新建特性按钮在「从库里加」旁边，页底没有
  const add = await page.getByTestId('ps-features-add').boundingBox(); const create = await page.getByTestId('ps-features-create').boundingBox()
  check('「新建特性」按钮和「从库里加专长 / 特性」在同一排、紧挨着，页底没有另一个', !!add && !!create && Math.abs(add.y - create.y) < 6 && create.x > add.x && await page.getByTestId('ps-features-create').count() === 1 && await page.locator('.dt-foot').count() === 0, JSON.stringify([add, create]))
  // 组头 ＋ 带上这一组
  await page.locator('[data-testid=ps-feat-species]').getByTestId('ps-group-add').click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '新建特性' }).click(); await settle(page, 700)
  check('点「种族特性」组的 ＋：快捷新建小窗，预选「种族特性」', await page.getByTestId('new-feature').count() === 1 && (await page.getByTestId('nf-place').locator('option:checked').innerText()) === '种族特性')
  await page.screenshot({ path: `${shots}/feat-3-new.png` })
  await page.getByTestId('new-feature').getByRole('button', { name: '取消' }).click(); await settle(page, 500)
  // 页上按钮：默认放「其他特性」，改放魔契师特性
  await page.getByTestId('ps-features-create').click(); await settle(page, 700)
  check('点「新建特性」：预选「其他特性」；放哪一组候选 = 魔契师 / 种族 / 背景 / 其他特性', (await page.getByTestId('nf-place').locator('option:checked').innerText()) === '其他特性' && JSON.stringify(await page.getByTestId('nf-place').locator('option').allInnerTexts()) === JSON.stringify(['魔契师特性', '种族特性', '背景特性', '其他特性']), JSON.stringify(await page.getByTestId('nf-place').locator('option').allInnerTexts()))
  await page.getByTestId('nf-name').fill('龙之祝福'); await page.getByTestId('nf-place').selectOption({ label: '魔契师特性' }); await page.getByTestId('nf-text').fill('你在水下可以呼吸。'); await page.getByTestId('nf-save').click(); await settle(page, 1800)
  check('建好直接打开特性卡（标题「调整这条特性」，名字已填）', await page.getByTestId('ic-name').inputValue() === '龙之祝福')
  const made = await page.evaluate((P) => { const it = eval(P)._s.get('person').sheet.items.find((i) => i.name === '龙之祝福'); return it && { type: it.type, root: it.flags?.dnd5e?.advancementRoot, cls: eval(P)._s.get('person').sheet.items.find((c) => c.type === 'class')?.id, desc: it.system?.description?.value, named: it.flags?.['tavern-trpg']?.named } }, pinia)
  check('新条目是官方特性，写了官方「授予者」标记 = 魔契师职业，说明按官方格式存', made?.type === 'feat' && made.root === made.cls && made.desc === '<p>你在水下可以呼吸。</p>' && made.named === true, JSON.stringify(made))
  check('特性卡有 说明 / 详情 / 活动 / 效果 四页签', await page.getByTestId('ic-tab-desc').count() === 1 && await page.getByTestId('ic-tab-detail').count() === 1 && await page.getByTestId('ic-tab-acts').count() === 1 && await page.getByTestId('ic-tab-effects').count() === 1)
  await page.getByTestId('ic-tab-detail').click(); await page.getByTestId('ic-detail').getByText('特征词条').waitFor(); await settle(page, 800)
  await page.getByTestId('ic-detail').getByText('次数').first().scrollIntoViewIfNeeded()
  const detail = await page.getByTestId('ic-detail').innerText()
  check('详情页：有「特性」「次数」栏，没有载具的「掩护 / crewed」，没有英文字段名', /特性/.test(detail) && /次数/.test(detail) && !/crewed|掩护|bonus|spent|\bmax\b|recovery/.test(detail), detail.slice(0, 300))
  await page.screenshot({ path: `${shots}/feat-4-card.png` })
  await closeModals(); await settle(page, 600)
  const rows2 = await rowsOf()
  const mine = rows2.find((x) => x.name === '龙之祝福')
  check('新特性出现在「魔契师特性」组里，来源写「魔契师」', !!mine && mine.source === '魔契师' && (await page.locator('[data-testid=ps-feat-warlock] li.dt-row .dt-title', { hasText: '龙之祝福' }).count()) === 1, JSON.stringify(mine))
  await page.screenshot({ path: `${shots}/feat-5-after.png` })
  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, JSON.stringify(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 特性页')
