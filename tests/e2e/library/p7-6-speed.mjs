// P7-6 体感提速（真实插件 + 真实库 + 真实结算小窗）：
//   A 头像进图片表：上传截取 → 存档里只有图片表地址、页头能显示 → 重新截取能读 → 导出再导入图片还在 → 旧存档（内嵌 data:image）刷新后自动迁移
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
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 300)}`) })
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const s = p._s.get('app').svc(); const be = s.backend; return (${code}) })()`)
const boot = async () => { await page.goto(url); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`) }
const openPeople = async () => {
  if (!(await page.locator('.trpg-window').count())) await page.locator('.trpg-ball').click()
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
  await page.getByTestId('ps-portrait').click(); await page.getByTestId('avatar-menu').waitFor()
  const chooser = page.waitForEvent('filechooser'); await page.getByTestId('avatar-upload').click()
  await (await chooser).setFiles({ name: 'two.png', mimeType: 'image/png', buffer: png })
  await page.getByTestId('avatar-crop').locator('.av-stage').waitFor(); await settle(page, 300)
  await page.getByTestId('avatar-apply').click()
  await page.getByTestId('avatar-crop').waitFor({ state: 'detached' }); await settle(page, 800); await shot('a1-avatar-set')
  const st = await storedPortrait()
  check('A1 头像存成图片表地址，存档里没有内嵌图片，图片在图片表', !st.inline && !!st.path && st.blob, JSON.stringify(st))
  check('A2 页头头像能显示（本页地址）', /^blob:/.test(await headImage() ?? ''), String(await headImage()))
  const roster = await ev(`p._s.get('person').sheet?.img ?? null`)
  check('A3 小窗交回的头像地址就是图片表地址（Foundry 接受）', /^trpg-asset\//.test(roster ?? ''), String(roster))
  await page.getByTestId('ps-portrait').click(); await page.getByTestId('avatar-recrop').click()
  await page.getByTestId('avatar-crop').locator('.av-stage').waitFor(); await settle(page, 300)
  check('A4 重新截取：原图从图片表读得出来', await page.getByTestId('avatar-apply').isEnabled())
  await page.locator('.trpg-modal__close').click(); await settle(page, 300)

  // 导出 → 新战役导入：图片随文件走
  await ev(`camp.save()`)
  const exported = await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js'); const id = camp.workspace.currentSaveId
    const out = await h.exportSaves({ db: s.db, appVersion: 'e2e', now: () => Date.now() }, { type: 'save', saveId: id })
    return [...out.bytes]
  })()`)
  const reimported = await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    const rec = h.readSaveFile(new Uint8Array(${JSON.stringify(exported)}))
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
} catch (e) {
  check('测试流程没中断', false, String(e?.stack ?? e).slice(0, 900))
  await shot('99-crash').catch(() => undefined)
} finally {
  const bad = errors.filter((e) => !/gendata-nav-adventure-book-index|plutonium|net::ERR|Failed to load resource|requires usable window dimensions/.test(e))
  check('没有未解释的页面报错', bad.length === 0, bad.join(' | ').slice(0, 600))
  clearTimeout(killer); await ctx.close(); server.close()
  console.log(failures.length ? `FAILED ${failures.length}` : 'ALL PASS')
  process.exit(failures.length ? 1 : 0)
}
