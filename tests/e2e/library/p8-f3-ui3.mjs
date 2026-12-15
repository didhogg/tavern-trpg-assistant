// P8-F3 前端③（战役管理、书架版本、导出）真界面验收（Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档）：
//   地图管理本战役行展开 =「数据 | 版本」：数据页 = 和地图设置同一棵文件树，层级 [⋯] 搬层 / 拆图；底行 [改上级…] [并入其他地图…]；
//   存入书架后书架行展开 =「数据 | 版本」：数据页只读按版本看各层文件；原始文件 zip 与磁盘原件逐字节一致；刷新后一切还在。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-f3-ui3.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { unzipSync } from 'fflate'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-f/f3/ui3`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const F1 = `${root}work/p8-f/f1/samples/`, F2 = `${root}work/p8-f/f2/samples/`
const sha = (b) => createHash('sha256').update(b).digest('hex')

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-f3-ui3'), { ...options, viewport: { width: 1600, height: 1000 }, reducedMotion: 'reduce', acceptDownloads: true })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); const lib = p._s.get('mapLibrary'); return (${code}) })()`)
const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
const settle = (ms = 400) => page.waitForTimeout(ms)
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const shot = (name) => page.screenshot({ path: `${out}/${engine}-${name}.png` })
const menuPick = async (trigger, label) => { await trigger.click(); await settle(250); await page.getByRole('menuitem', { name: label }).first().click(); await settle(400) }
const mrow = (name) => tid('map-manage-row').filter({ has: page.locator('.map-mrow__name', { hasText: new RegExp(`^${name}$`) }) })
const srow = (name) => tid('map-shelf-row').filter({ has: page.locator('.map-mrow__name', { hasText: new RegExp(`^${name}$`) }) })
const scene = async (n) => J(`(() => { const s = map.scenes.find(x => x.name === ${JSON.stringify(n)}); return s ? { id: s._id, levels: (s.levels ?? []).map(l => l.name), parent: s.flags?.['trpg-assistant']?.parent ?? null } : null })()`)
async function importFiles(files, name, merge = false) {
  await tid('map-new-top').click(); await settle(250); await page.getByRole('menuitem', { name: '导入地图文件…' }).click(); await tid('map-import').waitFor()
  if (name) await tid('map-name').fill(name)
  await tid('map-file').setInputFiles(files); await tid('map-plan-summary').waitFor({ timeout: 120_000 }); await settle(500)
  if (merge) {
    // 两张图片：把第二张图拖进第一张合成两层（同①的拖放）
    const maps = tid('map-plan-map')
    const dt = await page.evaluateHandle(() => new DataTransfer())
    await maps.nth(1).locator('.map-tnode__grip').dispatchEvent('dragstart', { dataTransfer: dt }); await settle(100)
    await maps.nth(0).dispatchEvent('dragover', { dataTransfer: dt }); await settle(200)
    await maps.nth(0).locator('.map-tnode__zone', { hasText: '合成它的层级' }).dispatchEvent('drop', { dataTransfer: dt }); await settle(400)
    await tid('map-plan-map').first().locator('[data-testid="map-tnode-more"]').click(); await settle(200)
    await page.getByRole('menuitem', { name: '改名…' }).click(); await tid('map-plan-name').fill(name); await tid('map-plan-name-ok').click(); await settle(300)
    // 没法自动判断的 KML：[分配到…] 挂到这张图整张
    const kml = tid('map-plan-file').filter({ hasText: 'places.kml' }).first()
    await kml.locator('[data-testid="map-assign"]').click(); await settle(250)
    await page.getByRole('menuitem', { name: new RegExp(`${name}（挂到整张图）`) }).first().click(); await settle(400)
  }
  await tid('map-plan-place').click(); await tid('map-import').waitFor({ state: 'detached', timeout: 120_000 }); await settle(1500)
}
const openManage = async () => { if (!(await tid('map-manage').count())) { await tid('map-manage-btn').click(); await settle(900) } }
const closeModal = async () => { for (let i = 0; i < 4 && (await page.locator('.trpg-modal').count()); i++) { await page.locator('.trpg-modal__close').first().click(); await settle(400) } }

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1560, h: 960 })) })
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'F3 前端③', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)
  await tid('map-start-blank').click(); await tid('map-import').waitFor(); await tid('map-name').fill('世界'); await tid('map-submit').click(); await tid('map-import').waitFor({ state: 'detached' }); await settle(800)
  await importFiles([`${F1}town/Amzarbreach.png`, `${F2}height/heightmap.png`, `${F2}kml/places.kml`], '双层城', true)
  await importFiles([`${F2}geopng/geo.png`, `${F2}geopng/geo.wld`, `${F2}geopng/geo.png.aux.xml`], '单层图')
  check('准备：双层城 2 层、单层图 1 层', (await scene('双层城'))?.levels.length === 2 && (await scene('单层图'))?.levels.length === 1, JSON.stringify([await scene('双层城'), await scene('单层图')]))

  // ───── P09-A：本战役行展开 =「数据 | 版本」，数据页按层级列文件 ─────
  await openManage()
  await mrow('双层城').locator('.map-mrow__line').click(); await settle(600)
  check('P09-A 展开默认「数据」页签：和地图设置同一棵文件树', (await mrow('双层城').locator('[data-testid="map-files-tree"]').count()) === 1)
  const tree = await mrow('双层城').locator('[data-testid="map-files-tree"]').innerText()
  check('P09-A 数据页：底图、KML 挂在各自层级下（不混成一锅）', tree.includes('Amzarbreach.png') && tree.includes('heightmap.png') && tree.includes('places.kml'), tree.slice(0, 300))
  await shot('p09a-data')
  await mrow('双层城').locator('[data-testid="map-manage-tab"]').getByText('版本').click(); await settle(300)
  check('P09-A 版本页：仅本战役的图给 [存入地图库书架…]', (await mrow('双层城').locator('[data-testid="map-manage-push-new"]').count()) === 1)
  await mrow('双层城').locator('[data-testid="map-manage-tab"]').getByText('数据').click(); await settle(300)
  // A25：数据页的层级 [⋯] → 搬到其他地图
  const lvRow = mrow('双层城').locator('[data-testid="map-files-tree"] .map-tnode[data-kind="level"]', { hasText: 'heightmap' }).first()
  await menuPick(lvRow.locator('[data-testid="map-tnode-more"]'), '搬到其他地图…')
  await tid('map-pick-option').filter({ hasText: '单层图' }).click(); await settle(1500)
  check('A25 管理里层级 [⋯] 搬到「单层图」：单层图 2 层、双层城 1 层', (await scene('单层图'))?.levels.length === 2 && (await scene('双层城'))?.levels.length === 1, JSON.stringify([await scene('双层城'), await scene('单层图')]))
  await closeModal(); await openManage()
  // 底行 [改上级…] / [并入其他地图…]
  await mrow('双层城').locator('.map-mrow__line').click(); await settle(500)
  await mrow('双层城').locator('[data-testid="map-manage-parent"]').click(); await settle(300)
  await tid('map-pick-option').filter({ hasText: '世界' }).click(); await settle(1000)
  check('管理底行 [改上级…]：双层城挂到世界下面', (await scene('双层城'))?.parent === (await scene('世界'))?.id)
  await closeModal(); await openManage()
  await mrow('双层城').locator('.map-mrow__line').click(); await settle(500)
  await mrow('双层城').locator('[data-testid="map-manage-merge"]').click(); await settle(300)
  await tid('map-pick-option').filter({ hasText: '单层图' }).click(); await settle(400)
  await page.getByRole('button', { name: '并进去' }).click(); await settle(1500)
  check('管理底行 [并入其他地图…]（只剩一层的图才有）：双层城整张并成单层图的一层后移除', !(await scene('双层城')) && (await scene('单层图'))?.levels.length === 3, JSON.stringify(await scene('单层图')))
  await closeModal()

  // ───── 存入书架 → 书架行展开 =「数据 | 版本」，数据只读按版本看 ─────
  await openManage()
  await mrow('单层图').locator('.map-mrow__line').click(); await settle(500)
  await mrow('单层图').locator('[data-testid="map-manage-tab"]').getByText('版本').click(); await settle(300)
  await mrow('单层图').locator('[data-testid="map-manage-push-new"]').click(); await settle(900)
  for (let i = 0; i < 3; i++) { await tid('push-next').click(); await settle(1000) }
  await page.waitForFunction(`(${pinia})._s.get('mapLibrary').bases.some(b => b.name === '单层图')`, null, { timeout: 60_000 }); await settle(800)
  await closeModal(); await openManage()
  await tid('map-manage-switch').getByRole('button', { name: '地图库书架', exact: true }).click(); await settle(1200)
  await srow('单层图').locator('.map-mrow__line').click(); await settle(800)
  await page.locator('[data-testid="map-version-tree"]').waitFor({ timeout: 60_000 }); await settle(600)
  const vtree = await srow('单层图').locator('[data-testid="map-version-files"]').innerText()
  check('P09-B 书架行展开默认「数据」：只读按版本看各层文件（geo.png、Amzarbreach.png、heightmap.png、places.kml 都在）', ['geo.png', 'Amzarbreach.png', 'heightmap.png', 'places.kml'].every((n) => vtree.includes(n)), vtree.slice(0, 400))
  check('P09-B 数据页没有改动类按钮（只读）', (await srow('单层图').locator('[data-testid="map-version-files"] [data-testid="map-tnode-more"]').count()) === 0)
  await shot('p09b-shelf-data')
  await srow('单层图').locator('[data-testid="map-shelf-tab"]').getByText('版本').click(); await settle(300)
  check('P09-B 版本页列出 v1', (await srow('单层图').locator('[data-testid="map-shelf-versions"]').innerText()).includes('v1'))
  await closeModal()

  // ───── 原始文件 zip：和磁盘原件逐字节一致（导入→落地→下载，哈希不变）─────
  await page.locator('[data-testid="map-tree"] .map-tnode[data-kind="map"]', { hasText: '单层图' }).first().locator('[data-testid="map-row-more"]').click(); await settle(200)
  await page.getByRole('menuitem', { name: /地图设置/ }).click(); await tid('map-files').waitFor(); await settle(600)
  const dl = page.waitForEvent('download', { timeout: 60_000 })
  await tid('map-files-download-all').click()
  const zip = unzipSync(new Uint8Array(await readFile(await (await dl).path())))
  const want = { 'geo.png': sha(await readFile(`${F2}geopng/geo.png`)), 'places.kml': sha(await readFile(`${F2}kml/places.kml`)), 'heightmap.png': sha(await readFile(`${F2}height/heightmap.png`)) }
  const got = Object.fromEntries(Object.entries(zip).map(([k, v]) => [k.split('/').pop(), sha(v)]))
  check('原始文件 zip：每个原件和磁盘上的原文件哈希一致（不含修改）', Object.entries(want).every(([k, h]) => got[k] === h), JSON.stringify(Object.keys(got)))
  await closeModal()

  // ───── 刷新后：结构和书架都在 ─────
  await ev('camp.save?.()').catch(() => {})
  await settle(1500)
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`); await page.locator('.trpg-ball').click(); await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(1500)
  const re = await J(`(() => ({ s: map.scenes.find(x => x.name === '单层图')?.levels?.length, gone: !map.scenes.some(x => x.name === '双层城'), shelf: p._s.get('mapLibrary').bases.some(b => b.name === '单层图') }))()`)
  check('刷新后：单层图 3 层、双层城已并入、书架上有单层图', re.s === 3 && re.gone && re.shelf, JSON.stringify(re))
  check('页面无异常', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  console.error(e); check('跑完没有报错', false, String(e?.message ?? e).slice(0, 400)); await shot('error').catch(() => {})
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, pass, total: results.length, results }, null, 1))
  console.log(`${engine} 前端③：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); await ctx.close(); server.close(); process.exit(pass === results.length ? 0 : 1)
}
