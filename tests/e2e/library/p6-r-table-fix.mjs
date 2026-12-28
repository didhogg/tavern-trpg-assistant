// P6-R 表格五处修订（驾驶员 12-08）：魔契师 + 背包物品，逐项真点：
// ① 表头右边按钮格和每行一样高（盖住的列一致）；② 组头最右上角「＋」点开下拉（从库添加按这一组过滤 / 新建）；③ 旧存档里记成普通法术位的契约魔法法术一键归位；
// ④ 手动排序时每行左边一根竖线、没有 ▲▼，按住拖动换位；⑤ 置顶 = 本组第一行，页头没有药丸条。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-table-fix-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-tablefix'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(45_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const J = (x) => JSON.stringify(x)
const dlg = () => page.getByTestId('origins-dialog')
const closeModals = async () => { for (let i = 0; i < 4; i++) { const b = page.locator('.trpg-modal__close').last(); if (!(await b.count())) break; await b.click({ timeout: 2000 }).catch(() => {}); await settle(page, 300) } }
const newBlank = async (name) => {
  if (await page.getByTestId('ps-head').isVisible()) { await closeModals(); await page.getByTestId('ps-back').click(); await settle(page, 600) }
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
  await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill(name); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
}
const addClass = async (query, hasSubclass, gateOff = false) => {
  await page.getByTestId('ps-origins-edit').click(); await dlg().waitFor(); await settle(page, 400)
  await dlg().getByTestId('ps-build-add-class').click()
  await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill(query); await settle(page, 500)
  if (gateOff && await page.getByTestId('ip-gate-off').count()) { await page.getByTestId('ip-gate-off').click(); await settle(page, 300) }
  await page.getByTestId('ip-row').filter({ hasText: query }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
  await page.getByTestId('ip-add').click()
  await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId('prep-level-1').click(); await page.getByTestId('prep-level-next').click(); await settle(page, 1200)
  if (hasSubclass || await page.getByTestId('ip-title').count()) { await page.getByTestId('ip-row').first().click(); await settle(page, 400); await page.getByTestId('ip-add').click(); await settle(page, 900) }
  await page.getByTestId('import-ask').waitFor()
  await answerImport(page, {}); await settle(page, 2000)
  await closeModals(); await settle(page, 500)
}
const openSpells = async () => { await page.getByTestId('ps-tab-spell').click(); await settle(page, 1200) }
const moreOf = (name) => page.getByRole('button', { name: new RegExp(`^${name} 的更多操作`) }).first()

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '表格五处', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)


  // ===== 魔契师 =====
  await newBlank('表格五处魔契师'); await addClass('魔契师', true); await openSpells()
  const grpOf = (key) => page.getByTestId(`ps-spell-${key}`)
  const rowNames = (key) => grpOf(key).getByTestId('ps-open-lib').allInnerTexts()
  const actsHeights = () => page.evaluate(() => {
    const root = document.querySelector('#trpg-assistant-root').shadowRoot
    return [...root.querySelectorAll('[data-testid=ps-spells] .dt-grp')].filter((g) => g.querySelector('.dt-row')).map((g) => ({ head: Math.round(g.querySelector('.dt-head .dt-acts-col').getBoundingClientRect().height), row: Math.round(g.querySelector('.dt-main .dt-acts').getBoundingClientRect().height) }))
  })
  const hs = await actsHeights()
  check('① 表头右边的按钮格和每一行的按钮格一样高（粘在右边盖住的列，表头和下面一致）', hs.length >= 2 && hs.every((h) => h.head >= h.row - 2 && h.head >= 24), J(hs))

  // ② 组头 ＋ 在最右上角、点开是下拉
  const plus = grpOf('spell0').getByTestId('ps-group-add')
  const pb = await plus.boundingBox(); const gb = await grpOf('spell0').boundingBox()
  check('② 组头的「＋」在这一组的最右上角（离右边缘不到 40px、在组头那一行里）', !!pb && !!gb && gb.x + gb.width - (pb.x + pb.width) < 40 && pb.y - gb.y < 44, J({ pb, gb }))
  await plus.click(); await settle(page, 400)
  const items = await page.getByRole('menuitem').allInnerTexts()
  check('② 点「＋」是下拉：从库添加 / 新建法术', items.includes('从库添加') && items.includes('新建法术'), J(items))
  await page.screenshot({ path: `${shots}/1-plus-menu.png` })
  await page.getByRole('menuitem', { name: '从库添加' }).click(); await settle(page, 1500)
  await page.getByTestId('item-pick').waitFor()
  check('② 从库添加：选择页写着「只看戏法」', /只看「戏法」/.test(await page.getByTestId('ip-scope').innerText()), await page.getByTestId('ip-scope').innerText())
  await page.getByTestId('ip-search').fill('火焰箭'); await settle(page, 600)
  const cantripHit = await page.getByTestId('ip-row').count()
  await page.getByTestId('ip-search').fill('魔法飞弹'); await settle(page, 600)
  const lvl1Hit = await page.getByTestId('ip-row').count()
  check('② 按这一组过滤：戏法里能搜到「火焰箭」、搜不到 1 环的「魔法飞弹」', cantripHit >= 1 && lvl1Hit === 0, J({ cantripHit, lvl1Hit }))
  await page.getByTestId('ip-scope-clear').click(); await settle(page, 600)
  check('② 点「看全部」后搜得到「魔法飞弹」', await page.getByTestId('ip-row').count() >= 1)
  await page.screenshot({ path: `${shots}/2-pick-scope.png` })
  await closeModals(); await settle(page, 400)
  await grpOf('spell0').getByTestId('ps-group-add').click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '新建法术' }).click(); await settle(page, 1500)
  check('② 新建法术：进库里同一套新建条目流程（不另开入口）', await page.locator('.trpg-modal').last().innerText().then((t) => /新建|起点|条目/.test(t)), (await page.locator('.trpg-modal').last().innerText()).slice(0, 60))
  await closeModals(); await settle(page, 400)

  // ③ 旧存档：把契约法术改回「普通法术位」（12-07 以前作者写的样子），法术页认出来、一键归位
  const spellIds = await S(`s.items.filter((i) => i.type === 'spell' && Number(i.system.level) >= 1).map((i) => i.id)`)
  await page.evaluate(async ([P, ids]) => {
    const ps = eval(P); const person = ps._s.get('person')
    await person.edit('测试：还原成旧存档的写法', ids.map((id) => ({ kind: 'item', itemId: id, path: 'system.method', value: 'spell' })))
  }, [pinia, spellIds]); await settle(page, 1800)
  const pactBefore = await grpOf('pact').count() ? await grpOf('pact').getByTestId('ps-row').count() : 0
  check('③ 旧存档的样子：「契约魔法」组是空的（法术落在普通 1 环）', pactBefore === 0 && await grpOf('spell1').getByTestId('ps-row').count() >= 2, J({ pactBefore }))
  const banner = page.getByTestId('ps-misfiled')
  await banner.waitFor()
  check('③ 法术页出现提示条，写出是哪几个法术', (await banner.innerText()).length > 20, await banner.innerText())
  await page.screenshot({ path: `${shots}/3-misfiled.png` })
  await page.getByTestId('ps-misfiled-fix').click(); await settle(page, 1800)
  const pactAfter = await grpOf('pact').getByTestId('ps-row').count()
  check('③ 点「归到契约魔法」：这些法术进了「契约魔法」组，提示条没了，写的是官方 method = pact', pactAfter === spellIds.length && await page.getByTestId('ps-misfiled').count() === 0 && (await S(`s.items.filter((i) => i.type === 'spell' && Number(i.system.level) >= 1).every((i) => i.system.method === 'pact')`)), J({ pactAfter, spellIds: spellIds.length }))

  // ④ 手动排序：竖线拖动，没有 ▲▼
  await page.getByRole('button', { name: '排序方式' }).click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '手动排序' }).click(); await settle(page, 900)
  const cantrips = grpOf('spell0')
  check('④ 手动排序：每行左边一根竖线，没有 ▲ ▼ 按钮', await cantrips.getByTestId('ps-row-grip').count() === await cantrips.getByTestId('ps-row').count() && await page.getByTestId('ps-spells').getByTestId('ps-row-up').count() === 0 && await page.getByTestId('ps-spells').locator('button[aria-label^="上移"], button[aria-label^="下移"]').count() === 0)
  const before = await rowNames('spell0')
  const g0 = await cantrips.getByTestId('ps-row-grip').nth(0).boundingBox(); const r1 = await cantrips.getByTestId('ps-row').nth(1).boundingBox()
  await page.mouse.move(g0.x + g0.width / 2, g0.y + g0.height / 2); await page.mouse.down()
  await page.mouse.move(g0.x + g0.width / 2, g0.y + g0.height / 2 + 20, { steps: 4 })
  await page.mouse.move(g0.x + g0.width / 2, r1.y + r1.height - 4, { steps: 6 }); await settle(page, 300)
  check('④ 拖动中：被拖的行变淡、落点有一道线', await cantrips.locator('[data-drag=moving]').count() === 1 && await cantrips.locator('[data-drag=after], [data-drag=before]').count() === 1)
  await page.screenshot({ path: `${shots}/4-dragging.png` })
  await page.mouse.up(); await settle(page, 1800)
  const after = await rowNames('spell0')
  check('④ 松手：第一行拖到第二行后面，两行换了位，其余不动', after[0] === before[1] && after[1] === before[0] && J(after.slice(2)) === J(before.slice(2)), `${before.join('|')} → ${after.join('|')}`)
  // 键盘：竖线上按 ↓ 挪回去
  await cantrips.getByTestId('ps-row-grip').nth(1).focus(); await page.keyboard.press('ArrowUp'); await settle(page, 1500)
  check('④ 键盘：竖线上按 ↑ 上移一位', J(await rowNames('spell0')) === J(before), J(await rowNames('spell0')))

  // ⑤ 置顶 = 本组第一行
  const second = before[1]
  await moreOf(second).click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '置顶', exact: true }).click(); await settle(page, 1500)
  const pinned = await rowNames('spell0')
  check('⑤ 置顶：这个法术排到「戏法」组的第一行，行上有小图钉', pinned[0] === second && await cantrips.getByTestId('ps-row').first().getByTestId('ps-row-pinned').count() === 1, J(pinned))
  check('⑤ 页头没有置顶药丸条', await page.getByTestId('ps-pins-spell').count() === 0)
  check('⑤ 置顶的行没有拖动竖线（永远在组首），别的行还有', await cantrips.getByTestId('ps-row').first().getByTestId('ps-row-grip').count() === 0 && await cantrips.getByTestId('ps-row-grip').count() === (await cantrips.getByTestId('ps-row').count()) - 1)
  await page.screenshot({ path: `${shots}/5-pinned.png` })
  await moreOf(second).click(); await settle(page, 300)
  check('⑤ 菜单变成「取消置顶」', await page.getByRole('menuitem', { name: '取消置顶' }).count() === 1)
  await page.getByRole('menuitem', { name: '取消置顶' }).click(); await settle(page, 1200)
  check('⑤ 取消置顶后回到原位', J(await rowNames('spell0')) === J(before), J(await rowNames('spell0')))

  // ===== 特性页 =====
  await page.getByTestId('ps-tab-feat').click(); await settle(page, 1200)
  const fgrp = page.getByTestId('ps-feat').locator('.dt-grp').first()
  await fgrp.getByTestId('ps-group-add').click(); await settle(page, 300)
  const fitems = await page.getByRole('menuitem').allInnerTexts()
  check('② 特性页组头的「＋」也是下拉：从库添加 / 新建特性', fitems.includes('从库添加') && fitems.includes('新建特性'), J(fitems))
  await page.getByRole('menuitem', { name: '新建特性' }).click(); await settle(page, 800)
  check('② 新建特性：打开快捷新建小窗', await page.getByTestId('new-feature').count() === 1)
  await closeModals(); await settle(page, 400)
  await fgrp.getByTestId('ps-group-add').click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '从库添加' }).click(); await settle(page, 1200)
  check('② 特性页：从库添加打开专长 / 特性的选择页', await page.getByTestId('item-pick').count() === 1)
  await closeModals(); await settle(page, 400)
  await page.getByRole('button', { name: '排序方式' }).click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '手动排序' }).click(); await settle(page, 900)
  const fRows = await page.getByTestId('ps-feat').getByTestId('ps-row').count()
  check('④ 特性页手动排序：每行都有竖线、没有 ▲ ▼', await page.getByTestId('ps-feat').getByTestId('ps-row-grip').count() === fRows && fRows >= 2 && await page.getByTestId('ps-feat').locator('button[aria-label^="上移"]').count() === 0)
  await page.screenshot({ path: `${shots}/6-features-grip.png` })

  // ===== 背包：按这一组过滤 =====
  const added = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app'); const person = ps._s.get('person'); const be = app.svc().backend
    const p = await h.service.parsed('cn-official', 'item')
    const got = []
    for (const re of [/^匕首$/, /^治疗药水$/, /^背包$/]) {
      const hits = []
      for (let i = 0; i < p.items.length; i++) if (re.test(String(p.items[i].name))) hits.push(i)
      const pick = hits.find((i) => p.sources[i] === 'PHB') ?? hits[0]
      if (pick === undefined) continue
      await camp.backendWrite((k) => be.people.add(k, person.id, [{ set: 'cn-official', prop: 'item', hash: p.hashes[pick] }]))
      got.push(String(p.items[pick].name))
    }
    await person.reload()
    return got
  }, pinia)
  check('造数据：匕首、治疗药水、背包', added.length === 3, J(added))
  await page.getByTestId('ps-tab-bag').click(); await page.getByTestId('ps-bag').waitFor(); await settle(page, 1800)
  const bagGrp = (label) => page.getByTestId('ps-bag-table').locator('.dt-grp').filter({ has: page.locator('.dt-fold b', { hasText: label }) })
  const wgrp = bagGrp('武器')
  await wgrp.getByTestId('ps-group-add').click(); await settle(page, 300)
  const bitems = await page.getByRole('menuitem').allInnerTexts()
  check('② 背包组头的「＋」：从库添加 / 自定义物品', bitems.includes('从库添加') && bitems.includes('自定义物品'), J(bitems))
  const t0 = Date.now()
  await page.getByRole('menuitem', { name: '从库添加' }).click(); await settle(page, 800)
  await page.getByTestId('item-pick').waitFor()
  // 第 2 批 §5.1：组头 ＋ 进来改为「大类」预选武器，不再用「只看武器」提示；算好前显示整理中，好了自动缩到武器
  await page.waitForFunction(() => /武器/.test([...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('[data-testid=ip-kind]')].pop()?.textContent ?? ''), null, { timeout: 60000 })
  check('② 背包：选择页大类预选「武器」', /武器/.test(await page.getByTestId('ip-kind').innerText()))
  const took = Date.now() - t0
  await page.getByTestId('ip-search').fill('匕首'); await settle(page, 700)
  const dag = await page.getByTestId('ip-row').count()
  await page.getByTestId('ip-search').fill('治疗药水'); await settle(page, 700)
  const pot = await page.getByTestId('ip-row').count()
  check(`② 按作者的物品类型过滤：武器里搜得到「匕首」、搜不到消耗品「治疗药水」（筛选用了 ${Math.round(took / 100) / 10} 秒）`, dag >= 1 && pot === 0, J({ dag, pot }))
  await page.screenshot({ path: `${shots}/7-bag-scope.png` })
  await closeModals(); await settle(page, 400)
  await bagGrp('武器').getByTestId('ps-group-add').click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '自定义物品' }).click(); await page.getByTestId('new-item').waitFor(); await settle(page, 800)
  check('② 背包：自定义物品小窗默认选中「武器」这一类', await page.getByTestId('new-kind').inputValue() === 'weapon')
  await closeModals(); await settle(page, 400)
  // 背包置顶
  await page.getByTestId('ps-bag-table').getByRole('button', { name: /^匕首 的更多操作/ }).first().click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '置顶', exact: true }).click(); await settle(page, 1200)
  check('⑤ 背包置顶：没有页头药丸条，行上有小图钉', await page.getByTestId('ps-pins-bag').count() === 0 && await page.getByTestId('ps-bag-table').getByTestId('ps-row-pinned').count() === 1)

  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 表格五处修订')
