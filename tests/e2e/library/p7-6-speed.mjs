// P7-6 体感提速（真实插件 + 真实库 + 真实结算小窗）：
//   A 头像进图片表：上传截取 → 存档里只有图片表地址、页头能显示 → 重新截取能读 → 导出再导入图片还在 → 旧存档（内嵌 data:image）刷新后自动迁移
//   B 读数缓存：刷新后名单卡片立刻有数、点人立刻出人物页且和现读一致；存档里被改过的人不用缓存（显示的第一眼就是新值）
//   C 库搜索：成批定位和逐条定位结果完全相同；搜索、打开全库搜索的用时
//   D 预热后第一次从库加物品：作者导入 ≤500 毫秒（合集包和作者查找表都已提前备好）
// 截图 work/p7-6/shots-<engine>/；界面验收只由驾驶员给。用法：ENGINE=chrome|webkit node tests/e2e/library/p7-6-speed.mjs
import { rm, mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p7-6/shots-${engineName}`
await rm(shots, { recursive: true, force: true }); await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p7-6-speed'), { ...options, viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
let warmed = 0
let importWarmed = 0
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 300)}`); if (m.text().includes('预热用时')) warmed++; if (m.text().includes('作者导入预读用时')) importWarmed++ })
/** 刷新前等这一轮预热做完（预热读文件时刷新页面，WebKit 会把被中断的读取记成报错）。 */
const warmDone = async (n) => { for (let i = 0; i < 200 && warmed < n; i++) await settle(page, 100) }
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const s = p._s.get('app').svc(); const be = s.backend; return (${code}) })()`)
let boots = 0
const boot = async () => { if (boots > 1) await warmDone(boots - 1); boots++; await page.goto(url); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`) }
const openPeople = async () => {
  if (!(await page.locator('.trpg-window:visible').count())) await page.locator('.trpg-ball').click()
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.waitForSelector('[data-testid=pp-row]')
}
const storedPortrait = () => ev(`(async () => {
  const ws = await s.db.workspaces.get(camp.owner.ownerKey); const text = JSON.stringify(ws.data.kernel)
  const path = (text.match(/trpg-asset\\/[0-9a-f]{64}\\.[a-z]+/) ?? [])[0] ?? null
  return { inline: text.includes('data:image'), path, blob: path ? !!(await s.db.blobs.get(path.slice(11, 75))) : false }
})()`)
const headImage = () => page.evaluate(() => document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid=ps-portrait] img')?.src ?? null)

try {
  await boot()
  await page.locator('.trpg-ball').click(); await settle(page, 400)
  const made = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign'); const be = ps._s.get('app').svc().backend
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '提速测试', codeSet: 'cn' }))
    const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'wizard')
    await be.kernel.enter(owner)
    const items = ['race', 'background', 'class'].map((key) => plan[key].ref)
    const ids = []
    for (const name of ['盖尔', '卡斯宾', '艾琳']) ids.push((await camp.backendWrite((k) => be.people.build(k, { name, items }, { category: 'party' }))).built.id)
    return ids
  }, pinia)
  check('造数据：建卡三人', made.length === 3, JSON.stringify(made))
  await ev(`camp.save()`)

  // ---- A 头像进图片表 ----
  await openPeople()
  await page.getByTestId('pp-row').filter({ hasText: '盖尔' }).first().click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 600)
  const png = Buffer.from(await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 300; c.height = 150
    const x = c.getContext('2d'); x.fillStyle = '#c00'; x.fillRect(0, 0, 150, 150); x.fillStyle = '#00c'; x.fillRect(150, 0, 150, 150)
    return [...new Uint8Array(await (await new Promise((r) => c.toBlob(r, 'image/png'))).arrayBuffer())]
  }))
  await page.getByTestId('ps-portrait-gear').click(); await page.getByTestId('avatar-menu').waitFor()
  const chooser = page.waitForEvent('filechooser'); await page.getByTestId('avatar-upload').click()
  await (await chooser).setFiles({ name: 'two.png', mimeType: 'image/png', buffer: png })
  await page.getByTestId('avatar-crop').locator('.av-stage').waitFor(); await settle(page, 300)
  await page.getByTestId('avatar-apply').click()
  await page.getByTestId('avatar-crop').waitFor({ state: 'detached' }); await page.locator('.trpg-modal__close').last().click(); await settle(page, 800); await shot('a1-avatar-set')
  const st = await storedPortrait()
  check('A1 头像存成图片表地址，存档里没有内嵌图片，图片在图片表', !st.inline && !!st.path && st.blob, JSON.stringify(st))
  check('A2 页头头像能显示（本页地址）', /^blob:/.test(await headImage() ?? ''), String(await headImage()))
  const roster = await ev(`p._s.get('person').sheet?.img ?? null`)
  check('A3 小窗交回的头像地址就是图片表地址（Foundry 接受）', /^trpg-asset\//.test(roster ?? ''), String(roster))
  await page.getByTestId('ps-portrait-gear').click(); await page.getByTestId('avatar-recrop').click()
  await page.getByTestId('avatar-crop').locator('.av-stage').waitFor(); await settle(page, 300)
  check('A4 重新截取：原图从图片表读得出来', await page.getByTestId('avatar-apply').isEnabled())
  await page.locator('.trpg-modal__close').click(); await settle(page, 300)

  // 导出 → 新战役导入：图片随文件走
  await ev(`camp.save()`)
  const exported = await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js'); const id = camp.workspace.currentSaveId
    const out = await h.exportSaves({ db: s.db, appVersion: 'e2e', now: () => Date.now() }, { type: 'save', saveId: id })
    return [...new Uint8Array(await out.blob.arrayBuffer())]
  })()`)
  const reimported = await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    const rec = await h.readSaveFile(new Uint8Array(${JSON.stringify(exported)}))
    const names = [...rec.blobs.keys()]
    await s.db.blobs.clear()
    await h.importSaves({ db: s.db, campaign: s.campaign, now: s.now, hasRule: (id) => s.rules.has(id) }, rec, { owner: camp.owner, selectedIds: rec.saves.map(x => x.id) })
    return { blobsInFile: names.length, blobsNow: await s.db.blobs.count() }
  })()`)
  check('A5 导出文件带上图片，导入后图片回到图片表', reimported.blobsInFile >= 1 && reimported.blobsNow >= 1, JSON.stringify(reimported))

  // 旧存档：把当前数据和存档里的头像换回内嵌 data:image（模拟旧版插件存的），刷新后自动迁移
  await ev(`(async () => {
    const key = camp.owner.ownerKey; const ws = await s.db.workspaces.get(key)
    const path = JSON.stringify(ws.data).match(/trpg-asset\\/([0-9a-f]{64})\\.[a-z]+/)
    const rec = await s.db.blobs.get(path[1])
    let bin = ''; for (const b of rec.bytes) bin += String.fromCharCode(b)
    const inline = 'data:' + rec.mime + ';base64,' + btoa(bin)
    const swap = (o) => JSON.parse(JSON.stringify(o).split(path[0]).join(inline))
    const save = await s.db.saves.get(ws.currentSaveId)
    await s.db.saves.put({ ...save, snapshot: swap(save.snapshot) })
    await s.db.workspaces.put({ ...ws, data: swap(ws.data) })
    await s.db.blobs.clear()
  })()`)
  check('A6 前提：已换回内嵌图片', (await storedPortrait()).inline)
  await boot(); await settle(page, 500)
  const migrated = await storedPortrait()
  const dirty = await ev(`camp.dirty`)
  check('A7 刷新后旧数据自动迁移：没有内嵌图片、图片在图片表', !migrated.inline && !!migrated.path && migrated.blob, JSON.stringify(migrated))
  check('A8 迁移不制造「未保存改动」', dirty === false, String(dirty))
  await openPeople()
  await page.getByTestId('pp-row').filter({ hasText: '盖尔' }).first().click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 600); await shot('a2-after-migrate')
  check('A9 迁移后页头头像照常显示', /^blob:/.test(await headImage() ?? ''), String(await headImage()))

  // ---- B 读数缓存 ----
  const ids = made
  for (const name of ['卡斯宾', '艾琳']) {
    if (await page.getByTestId('ps-back').count()) await page.getByTestId('ps-back').click()
    await page.getByTestId('pp-row').filter({ hasText: name }).first().click()
    await page.getByTestId('ps-head').waitFor(); await page.waitForFunction(`!${pinia}._s.get('person').loading`); await settle(page, 300)
  }
  await page.waitForFunction(`(async () => !!(await ${pinia}._s.get('app').svc().db.getMeta('view-cache:roster:' + ${pinia}._s.get('campaign').owner.ownerKey)))()`)
  await ev(`camp.save()`)
  // 刷新：卡片要在小窗装好人之前就有数
  await boot()
  const t0 = Date.now()
  await page.locator('.trpg-ball').click()
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  // 名单行第一次出现的那一刻，卡片上是不是已经有数（同一次检查里看，不受轮询间隔影响）
  const firstSeen = await (await page.waitForFunction(() => {
    const sr = document.querySelector('#trpg-assistant-root')?.shadowRoot
    const rows = sr ? sr.querySelectorAll('[data-testid=pp-row]').length : 0
    return rows ? { rows, cards: [...sr.querySelectorAll('[data-testid=pp-ac]')].filter((e) => /\d/.test(e.textContent)).length } : null
  }, null, { polling: 10 })).jsonValue()
  const rowsMs = Date.now() - t0
  const kernelLoaded = await ev(`Object.values(p._s.get('people').loaded).filter(x => x.status === 'complete').length`)
  // 后台分批装人、分批刷新卡片期间，有数的卡片一张也不能少
  const minCards = await page.evaluate(async (P) => {
    const ps = eval(P); const roster = ps._s.get('people'); const sr = document.querySelector('#trpg-assistant-root').shadowRoot
    const count = () => [...sr.querySelectorAll('[data-testid=pp-ac]')].filter((e) => /\d/.test(e.textContent)).length
    let min = count(); const t = performance.now()
    while ((roster.loading || performance.now() - t < 300) && performance.now() - t < 30000) { min = Math.min(min, count()); await new Promise((r) => setTimeout(r, 30)) }
    return { min, total: sr.querySelectorAll('[data-testid=pp-row]').length }
  }, pinia)
  check('B1b 后台装人、分批刷新期间卡片上的数一张不少', minCards.min === minCards.total, JSON.stringify(minCards))
  await shot('b1-roster-cached')
  check('B1 刷新后名单一出来卡片就有数（小窗还没装完人）', firstSeen.cards === firstSeen.rows && kernelLoaded < ids.length, JSON.stringify({ rowsMs, ...firstSeen, kernelLoaded }))
  const t1 = Date.now()
  await page.getByTestId('pp-row').filter({ hasText: '卡斯宾' }).first().click()
  await page.getByTestId('ps-hp-now').waitFor()
  const openMs = Date.now() - t1
  const firstHp = await page.getByTestId('ps-hp-now').innerText()
  await page.waitForFunction(`!${pinia}._s.get('person').loading`); await settle(page, 300)
  const freshHp = await page.getByTestId('ps-hp-now').innerText()
  await shot('b2-person-cached')
  check('B2 刷新后点人：人物页 ≤500 毫秒出现，和现读核对后一致', openMs <= 500 && firstHp === freshHp, JSON.stringify({ openMs, firstHp, freshHp }))

  // 存档里直接改艾琳的生命（模拟别处改过），刷新：她的指纹变了，第一眼就必须是新值
  await ev(`(async () => {
    const key = camp.owner.ownerKey; const ws = await s.db.workspaces.get(key)
    const a = ws.data.kernel.actors.find(x => x.name === '艾琳'); a.doc.system.attributes.hp.value = 1
    await s.db.workspaces.put(ws)
  })()`)
  await boot()
  await page.locator('.trpg-ball').click()
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.waitForSelector('[data-testid=pp-row]')
  await page.getByTestId('pp-row').filter({ hasText: '艾琳' }).first().click()
  await page.getByTestId('ps-hp-now').waitFor()
  const seen = await page.getByTestId('ps-hp-now').innerText()
  check('B3 存档被改过的人不用旧缓存：第一眼就是新生命值 1', seen.trim() === '1', seen)

  // ---- C 库搜索 ----
  const same = await ev(`(async () => {
    const links = be.library.scoped.links; const view = await be.library.currentView(); const out = {}
    for (const term of ['龙', '剑', '火球术', '治疗', '法师']) {
      const hits = (await be.library.service.search('cn-official', term, { view })).filter(h => h.prop && h.doc?.u)
      const items = hits.map(h => ({ prop: h.prop, hash: String(h.doc.u) }))
      const many = await links.locateMany('cn', items, view)
      const one = []; for (const it of items) one.push(await links.locate('cn', it.prop, it.hash, view))
      const strip = (l) => l && { kind: l.kind, set: l.set, prop: l.prop, hash: l.hash, source: l.source, id: l.id }
      out[term] = { n: items.length, diff: one.filter((l, i) => JSON.stringify(strip(l)) !== JSON.stringify(strip(many[i]))).length }
    }
    return out
  })()`)
  check('C1 成批定位和逐条定位结果完全相同', Object.values(same).every((x) => x.diff === 0) && Object.values(same).some((x) => x.n > 50), JSON.stringify(same))
  const timing = await ev(`(async () => {
    const c = await be.kernelSave.libraryOf(camp.owner.ownerKey); const r = {}
    for (const term of ['龙', '龙', '火球术', '剑']) { const t = performance.now(); const h = await be.library.scoped.search(c, term); r[term + (r[term] ? '2' : '')] = [h.length, Math.round(performance.now() - t)] }
    return r
  })()`)
  console.log('C 搜索用时', JSON.stringify(timing))
  if (await page.getByTestId('ps-back').count()) await page.getByTestId('ps-back').click()
  await warmDone(boots - 1) // 刷新后的启动预热做完（真人打开插件、看完名单再去库，也早就做完了）
  const tLib = Date.now()
  await page.locator('.trpg-window nav').getByRole('button', { name: '库', exact: true }).click()
  await page.waitForFunction(() => { const sr = document.querySelector('#trpg-assistant-root').shadowRoot; return !!sr.querySelector('[data-testid=library-view]') && !sr.querySelector('.lib-page .lib-skel') && !!sr.querySelector('.lib-page button, .lib-page [role=row]') }, null, { polling: 10 })
  const libTabMs = Date.now() - tLib
  check('C0 刷新后第一次进库 ≤500 毫秒', libTabMs <= 500, `${libTabMs}ms`) // 刷新后的启动预热做完（真人打开插件、看完名单再去库，也早就做完了）
  const openSearch = async () => {
    const t = Date.now(); await page.getByTestId('open-search').click()
    await page.locator('[data-testid=search-results] .lib-list__row').first().waitFor(); return Date.now() - t
  }
  const firstOpen = await openSearch() // 本页刷新后已预热过（启动预热最后把全部条目列好记住）
  await page.locator('.trpg-modal__close').click(); await settle(page, 300)
  const againOpen = await openSearch()
  const t2 = Date.now(); await page.locator('[data-testid=search-page] input[type=search]').fill('火球术')
  await page.waitForFunction(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('[data-testid=search-results] .lib-name')].some((e) => e.textContent.includes('火球')))
  const typeMs = Date.now() - t2
  await shot('c1-search')
  check('C2 打开全库搜索（第一次、再次）≤400 毫秒、输入后出结果 ≤500 毫秒', firstOpen <= 400 && againOpen <= 400 && typeMs <= 500, JSON.stringify({ firstOpen, againOpen, typeMs }))

  // ---- D 预热后第一次从库加物品 ----
  await page.locator('.trpg-modal__close').click().catch(() => undefined); await settle(page, 300)
  await boot(); await warmDone(boots - 1)
  // 打开人物后作者导入预读在空闲时跑（玩家挑物品的那几秒）；等它做完再加，和真人操作一样
  const before = importWarmed
  if (!(await page.locator('.trpg-window:visible').count())) await page.locator('.trpg-ball').click()
  await ev(`(async () => { const ps = p._s.get('person'); ps.open(${JSON.stringify(made[1])}); await new Promise(r => { const w = () => (ps.sheet && !ps.loading) ? r() : setTimeout(w, 20); w() }) })()`)
  for (let i = 0; i < 150 && importWarmed === before; i++) await settle(page, 100)
  const added = await ev(`(async () => {
    const lib = await be.kernelSave.libraryOf(camp.owner.ownerKey)
    const hit = (await be.library.scoped.search(lib, '长剑')).find(h => h.ref?.prop === 'item')
    const ps = p._s.get('person')
    const k0 = await be.kernelSave.read(camp.owner.ownerKey)
    const t = performance.now(); const st = await ps.importStep(JSON.parse(JSON.stringify(hit.ref)), [], undefined, {}); const step = performance.now() - t
    const ok = st?.status === 'ready' ? await ps.importConfirm('测速-加长剑', st.changes) : st?.status
    const k1 = await be.kernelSave.read(camp.owner.ownerKey)
    if (ok === true && k1.revision === k0.revision + 1) await ps.undo()
    return { step: Math.round(step), run: st?.split?.run, ok }
  })()`)
  check('D1 预热后第一次从库加物品：作者导入 ≤500 毫秒', added.ok === true && added.step <= 500, JSON.stringify(added))
} catch (e) {
  check('测试流程没中断', false, String(e?.stack ?? e).slice(0, 900))
  await shot('99-crash').catch(() => undefined)
} finally {
  const bad = errors.filter((e) => !/gendata-nav-adventure-book-index|plutonium|net::ERR|Failed to load resource|access control checks|请求 JSON 时发生网络错误|Network error during JSON request|requires usable window dimensions/.test(e))
  check('没有未解释的页面报错', bad.length === 0, bad.join(' | ').slice(0, 600))
  clearTimeout(killer); await ctx.close(); server.close()
  console.log(failures.length ? `FAILED ${failures.length}` : 'ALL PASS')
  process.exit(failures.length ? 1 : 0)
}
