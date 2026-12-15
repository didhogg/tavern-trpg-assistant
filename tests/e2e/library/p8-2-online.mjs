// P8-2 第二步 在线来源（Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档）：
//   用真的浏览器联网（插件默认的 analyzeFrom 取法，不注入模拟），对一台本机受控服务器（另一个端口 = 跨站）测：
//     在线文件 → 同一个读取器、同一个哈希；相对依赖（3D Tiles 的 tileset.json → 两个 .glb）按入口写明的引用补取；
//     跳转、404、限流、登录页伪成功、对方不许跨站、断网、取消，各报各的原因；
//     地址里的假令牌（FAKE-SECRET）不进分析结果、存档、书架、地图包、报错和控制台；
//     在线瓦片（XYZ + TileJSON）：只取要的范围、瓦片内容和编号对得上（每块瓦片带自己的 z/x/y 标记）、TMS 行序、署名、
//     重开不联网、离线只给缓存里有的、缺块写原因；
//   外网（EXTERNAL=0 关掉）：公开无凭据的 GeoJSON 与 OSM 瓦片各取一次，证据单独记，不和本机受控服务器混。
//   预期按这里放进去的东西手写，不拿读取结果自己当答案。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-2-online.mjs   （ENGINE=webkit；SKIP_BUILD=1；EXTERNAL=0）
import { unzipSync } from 'fflate'
import { createServer } from 'node:http'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const external = process.env.EXTERNAL !== '0'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-2/online`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

// ───── 本机受控服务器（跨站：和插件页面不同端口） ─────
const TOWNS = JSON.stringify({ type: 'FeatureCollection', features: [
  { type: 'Feature', id: 't1', properties: { name: '甲镇' }, geometry: { type: 'Point', coordinates: [1, 1] } },
  { type: 'Feature', id: 't2', properties: { name: '乙镇' }, geometry: { type: 'Point', coordinates: [2, 2] } },
  { type: 'Feature', id: 't3', properties: { name: '丙镇' }, geometry: { type: 'Point', coordinates: [3, 1] } },
] })
const T3D = `${root}work/p8-f/f2/samples/3dtiles/`
// 1×1 PNG，后面接上「TILE z/x/y」标记（PNG 在 IEND 之后的字节不影响解码），用来核对取到的是哪一块
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
const hits = []
let slowRelease = null
const ctl = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x')
  hits.push(u.pathname + u.search)
  const cors = { 'access-control-allow-origin': '*', 'access-control-expose-headers': 'retry-after' }
  const send = (status, body, type, extra = {}) => res.writeHead(status, { ...cors, ...(type ? { 'content-type': type } : {}), ...extra }).end(body)
  const p = u.pathname
  if (p === '/ok/towns.geojson') return send(200, TOWNS, 'application/geo+json')
  if (p === '/nocors/towns.geojson') return res.writeHead(200, { 'content-type': 'application/geo+json' }).end(TOWNS)
  if (p === '/redir/towns.geojson') return send(302, '', null, { location: '/ok/towns.geojson' })
  if (p === '/gone.geojson') return send(404, 'nope', 'text/plain')
  if (p === '/busy.geojson') return send(429, 'slow down', 'text/plain', { 'retry-after': '30' })
  if (p === '/login.geojson') return send(200, '<!doctype html><html><body><form>请登录</form></body></html>', 'text/html; charset=utf-8')
  if (p === '/slow.geojson') { await new Promise((r) => { slowRelease = r; setTimeout(r, 20_000) }); return send(200, TOWNS, 'application/geo+json') }
  if (p === '/secret/towns.geojson') return send(200, TOWNS, 'application/geo+json')
  if (p.startsWith('/t3d/')) { try { return send(200, await readFile(T3D + p.slice(5)), p.endsWith('.json') ? 'application/json' : 'model/gltf-binary') } catch { return send(404, '', null) } }
  const m = /^\/tiles\/(\d+)\/(\d+)\/(\d+)\.png$/.exec(p)
  if (m) return send(200, Buffer.concat([PNG, Buffer.from(`TILE ${m[1]}/${m[2]}/${m[3]}`)]), 'image/png')
  if (p === '/img/base.png' || p === '/img/late.png') return send(200, PNG, 'image/png')
  if (p === '/secret/emb.png' || p === '/secret/tile.png') return send(200, PNG, 'image/png')
  if (p === '/img/fake.png') return send(200, 'not an image', 'image/png')
  if (p === '/tiles/tilejson.json') return send(200, JSON.stringify({ tilejson: '3.0.0', tiles: [`${base}tiles/{z}/{x}/{y}.png`], minzoom: 0, maxzoom: 6, bounds: [-180, -85, 180, 85], attribution: '© 受控测试瓦片' }), 'application/json')
  send(404, '', null)
})
await new Promise((r) => ctl.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${ctl.address().port}/`
const SECRET = 'FAKE-SECRET-7f3a9c'

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-2-online'), { ...options, viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(90_000)
const pageErrors = [], consoleText = []
let offline = false
const offlineErrors = []
page.on('pageerror', (e) => (offline ? offlineErrors : pageErrors).push(String(e.message ?? e).slice(0, 300)))
page.on('console', (m) => consoleText.push(m.text()))
// 断网窗口里的页面报错单独记、带原因核对（首验 WebKit 报过）：Playwright 的 setOffline 在 WebKit 里连本机测试服务器也断了，
//   这时才启动的库 / 结算小窗取不到插件自带的作者脚本（p8-2-offline-probe.mjs 定位：requestfailed 在本机 /vendor/…，随后作者全局变量缺失 / 作者取 JSON 报网络错误）。
//   真机里插件文件由本机宿主提供，断外网不受影响。这里只认这一种来源：断网窗口里有页面报错、却没有本机文件取不到 = 别的原因，照样算失败。
const selfFails = []
page.on('requestfailed', (r) => { if (offline && r.url().startsWith(`http://127.0.0.1:${E2E_PORT}/`)) selfFails.push(r.url().replace(/\?.*/, '')) })
// 断网前先等本机插件文件都取完（复验时查明：重开后结算小窗还在加载作者 Plutonium，这时断网，小窗一直起不来，后面要用它的一项会等 30 秒超时）。
//   只等本机测试服务器的请求，不等受控服务器（那是要测的联网）
const localInFlight = new Map()
page.on('request', (r) => { if (r.url().startsWith(`http://127.0.0.1:${E2E_PORT}/`)) localInFlight.set(r, Date.now()) })
page.on('requestfinished', (r) => localInFlight.delete(r))
page.on('requestfailed', (r) => localInFlight.delete(r))
const offlineWaits = []
async function goOffline() {
  const t0 = Date.now()
  let quietSince = Date.now()
  while (Date.now() - t0 < 20_000) {
    // 15 秒前发起还没结束的不算（长连接 / 换页丢了结束事件的请求），只等正在加载的
    const live = [...localInFlight.values()].filter((t) => Date.now() - t < 15_000).length
    if (live) quietSince = Date.now(); else if (Date.now() - quietSince > 1500) break
    await page.waitForTimeout(200)
  }
  offlineWaits.push(Date.now() - t0)
  offline = true; await ctx.setOffline(true)
}
const results = []
const evidence = { controlled: {}, external: {} }
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
const settle = (ms = 400) => page.waitForTimeout(ms)
const tid = (id) => page.getByTestId(id)
const boot = async () => { await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`); await page.locator('.trpg-ball').click(); await settle(800) }
const toMap = async () => { await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800) }
const brief = `(a) => ({ readers: a.docs.map(d => d.reader), entries: a.docs.map(d => d.entry), deps: a.docs.map(d => d.deps), hashes: a.docs.map(d => d.files.map(f => f.hash)), locations: a.docs.map(d => d.location ?? null), fresh: a.fresh.length, read: a.states.map(s => s.read), count: a.states.map(s => s.items.map(i => i.count)), problems: a.problems })`
const from = (loc) => J(`(async () => { try { const a = await map.analyzeFrom(${JSON.stringify(loc)}); window.__last = a; return (${brief})(a) } catch (e) { return { error: e.message, kind: e.location ? 'AccessError' : 'other', loc: e.location ?? null } } })()`)

try {
  await page.goto(url)
  await boot()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'P8-2 在线来源', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await toMap()

  // ───── 在线文件：同一个读取器、同一个哈希 ─────
  const local = await J(`(async () => { const a = await map.analyzeFiles([{ path: 'towns.geojson', file: new Blob([${JSON.stringify(TOWNS)}]) }]); window.__local = a; return (${brief})(a) })()`)
  const web = await from({ kind: 'url', url: `${base}ok/towns.geojson` })
  evidence.controlled.file = web
  check('在线文件（真联网，受控服务器）：GeoJSON 读取器读出 3 个镇子', web.readers?.[0] === 'geojson' && web.count?.[0]?.[0] === 3, JSON.stringify(web))
  check('在线文件：原件哈希和本机那份一样，资产库不重复存', web.hashes?.[0]?.[0] === local.hashes[0][0] && web.fresh === 0, JSON.stringify([local.hashes, web.hashes, web.fresh]))
  const redir = await from({ kind: 'url', url: `${base}redir/towns.geojson` })
  check('跳转：跟随到真实文件，来源记的仍是用户给的地址', redir.readers?.[0] === 'geojson' && redir.locations?.[0]?.url === `${base}redir/towns.geojson`, JSON.stringify(redir))

  // ───── 相对依赖 ─────
  hits.length = 0
  const t3d = await from({ kind: 'url', url: `${base}t3d/tileset.json` })
  evidence.controlled.deps = { ...t3d, requests: [...hits] }
  check('相对依赖：3D Tiles 入口写明的两个 .glb 按相对地址补取，归到同一条来源', t3d.readers?.[0] === 'tileset3d' && [...(t3d.deps?.[0] ?? [])].sort().join() === 'planePoints.glb,planeTriangles.glb' && hits.includes('/t3d/planePoints.glb') && hits.includes('/t3d/planeTriangles.glb'), JSON.stringify({ t3d, hits }))

  // ───── 各种失败：各报各的原因 ─────
  const fails = {}
  for (const [k, path] of Object.entries({ gone: 'gone.geojson', busy: 'busy.geojson', login: 'login.geojson', nocors: 'nocors/towns.geojson' })) fails[k] = await from({ kind: 'url', url: base + path })
  evidence.controlled.failures = fails
  check('404：访问失败，写明 HTTP 404', fails.gone.kind === 'AccessError' && /HTTP 404/.test(fails.gone.error), JSON.stringify(fails.gone))
  check('限流：写明 429 和要等多久', fails.busy.kind === 'AccessError' && /429/.test(fails.busy.error) && /30/.test(fails.busy.error), JSON.stringify(fails.busy))
  check('登录页伪成功（HTTP 200 网页）：不当原件，写明拿到的是网页', fails.login.kind === 'AccessError' && /网页/.test(fails.login.error), JSON.stringify(fails.login))
  check('对方不许跨站读取：访问失败，写明连不上或不许跨站，带浏览器原话', fails.nocors.kind === 'AccessError' && /跨站/.test(fails.nocors.error), JSON.stringify(fails.nocors))
  const cancel = await J(`(async () => {
    const p = map.analyzeFrom({ kind: 'url', url: '${base}slow.geojson' }).then(() => 'done', (e) => 'rejected: ' + e.message)
    await new Promise((r) => setTimeout(r, 500)); map.cancelImport()
    return await p
  })()`)
  slowRelease?.()
  check('取消：正在下载的请求停下、这次分析作废', /rejected/.test(cancel) && /取消|abort/i.test(cancel), cancel)
  await goOffline()
  const off = await from({ kind: 'url', url: `${base}ok/towns.geojson` })
  await ctx.setOffline(false); offline = false
  check('断网：访问失败，写明这台设备没联网', off.kind === 'AccessError' && /没联网|连不上/.test(off.error), JSON.stringify(off))

  // ───── 假令牌：哪里都不出现 ─────
  const sec = await from({ kind: 'url', url: `${base}secret/towns.geojson?token=${SECRET}` })
  check('带令牌的地址：照样取到原件，但来源不记地址、写明原因', sec.readers?.[0] === 'geojson' && sec.locations?.[0] === null && /没有记下这个地址/.test(sec.problems?.[0] ?? ''), JSON.stringify(sec))
  const placed = await J(`(async () => { const r = await map.placePlan(window.__last, map.autoPlan(window.__last, { mode: 'new', atlas: { name: '在线集' }, parent: null, name: '令牌图' })); await camp.flush(); await camp.save(); return r.first })()`)
  await settle(1200)
  const svcSecret = await from({ kind: 'service', protocol: 'xyz', url: `${base}tiles/{z}/{x}/{y}.png?access_token=${SECRET}` })
  check('带令牌的瓦片服务：拒收（服务没有原件可留），报错里没有令牌', !!svcSecret.error && /临时授权/.test(svcSecret.error) && !svcSecret.error.includes(SECRET), JSON.stringify(svcSecret))
  const errSecret = await from({ kind: 'url', url: `${base}gone.geojson?weird=${SECRET}` })
  check('没登记的参数里的秘密：报错和错误对象里的位置也不带', !JSON.stringify(errSecret).includes(SECRET), JSON.stringify(errSecret))
  await J(`map.adoptIntoLibrary([${JSON.stringify(placed)}], '令牌测试')`); await ev('camp.flush()'); await settle(800)
  const dump = await J(`(async () => {
    const pkg = await map.exportCampaign([{ id: ${JSON.stringify(placed)}, base: true, notes: true, state: false }])
    let s = ''; for (const x of pkg) s += String.fromCharCode(x)
    const db = app.svc().db
    const tables = {}
    for (const t of db.tables) { try { tables[t.name] = JSON.stringify(await t.toArray()).length } catch { tables[t.name] = -1 } }
    const all = []
    for (const t of db.tables) { try { all.push(JSON.stringify(await t.toArray())) } catch {} }
    return { work: JSON.stringify(camp.workspace.data), pkg: s, db: all.join('\\n'), analysis: JSON.stringify(window.__last) }
  })()`)
  const leaks = Object.entries({ ...dump, console: consoleText.join('\n'), errors: pageErrors.join('\n') }).filter(([, v]) => v.includes(SECRET)).map(([k]) => k)
  check('假令牌不在：分析结果、存档、用户数据库（含书架、原件表）、地图包、控制台、页面报错', !leaks.length, leaks.join('、'))

  // ───── 在线瓦片 ─────
  hits.length = 0
  const xyz = await from({ kind: 'service', protocol: 'xyz', url: `${base}tiles/{z}/{x}/{y}.png`, options: { maxzoom: 6, attribution: '© 受控测试瓦片' } })
  check('XYZ 服务：瓦片读取器认得，建目录不下载任何瓦片', xyz.readers?.[0] === 'tiles' && xyz.read?.[0]?.ok === true && hits.length === 0, JSON.stringify({ xyz, hits }))
  const tileMap = await J(`(async () => { const r = await map.placePlan(window.__last, map.autoPlan(window.__last, { mode: 'new', atlas: { name: '在线集' }, parent: null, name: '瓦片图' })); await camp.flush(); return { id: r.first, src: r.sources[0] } })()`)
  await settle(1000)
  const read = (view, z, opts = {}) => J(`(async () => { const r = await map.serviceTiles(${JSON.stringify(tileMap.src)}, ${JSON.stringify(view)}, ${z}, ${JSON.stringify(opts)}); const t = await Promise.all(r.tiles.map(async (x) => ({ id: x.id, state: x.state, reason: x.reason ?? null, mark: x.bytes ? (await x.bytes.text()).split('TILE ')[1] ?? null : null }))); return { attribution: r.attribution, tiles: t, problems: r.problems } })()`)
  hits.length = 0
  const ne = await read({ west: 10, south: 10, east: 20, north: 20 }, 3)
  evidence.controlled.tiles = { first: ne, requests: [...hits] }
  // 经度 10–20、纬度 10–20 在缩放 3：x = floor((lon+180)/360·8) = 4；y 按墨卡托 = 3（手算：纬 20° → 3.55，纬 10° → 3.77）
  check('按范围取：缩放 3 下这片区域只要 3/4/3 一块，只发了这一个请求', ne.tiles.map((t) => t.id).join() === '3/4/3' && hits.length === 1 && hits[0] === '/tiles/3/4/3.png', JSON.stringify({ ne, hits }))
  check('瓦片内容和编号对得上（瓦片里的标记 = 3/4/3），署名带上', ne.tiles[0]?.mark === '3/4/3' && ne.attribution === '© 受控测试瓦片', JSON.stringify(ne))
  hits.length = 0
  const again = await read({ west: 10, south: 10, east: 20, north: 20 }, 3)
  check('再取同一块：从读取缓存拿，不联网', again.tiles[0]?.state === 'cached' && hits.length === 0, JSON.stringify({ again, hits }))
  const wide = await read({ west: -180, south: -85, east: 180, north: 85 }, 2, { offline: true })
  check('离线：缓存里有的给、没有的列成缺块并写原因', wide.tiles.length === 16 && wide.tiles.filter((t) => t.state === 'missing').length === 16 && /离线/.test(wide.tiles[0].reason), JSON.stringify(wide).slice(0, 300))
  const tooBig = await J(`map.serviceTiles(${JSON.stringify(tileMap.src)}, { west: -180, south: -85, east: 180, north: 85 }, 6).then(() => null, (e) => e.message)`)
  check('没有范围限制的大请求：拒绝（不整站抓），写明上限', /上限/.test(tooBig ?? ''), String(tooBig))
  await goOffline()
  const offRead = await read({ west: 10, south: 10, east: 20, north: 20 }, 3)
  const offMiss = await read({ west: -20, south: -20, east: -10, north: -10 }, 3)
  await ctx.setOffline(false); offline = false
  check('真断网：缓存过的一块照样有，没缓存的缺块写明没联网', offRead.tiles[0]?.state === 'cached' && offMiss.tiles[0]?.state === 'missing' && /没联网|连不上/.test(offMiss.tiles[0].reason), JSON.stringify([offRead, offMiss]))

  hits.length = 0
  const tj = await from({ kind: 'service', protocol: 'tilejson', url: `${base}tiles/tilejson.json` })
  check('TileJSON：描述文档取一次、按原件保存，瓦片一块没下', tj.readers?.[0] === 'tiles' && tj.hashes?.[0]?.length === 1 && hits.join() === '/tiles/tilejson.json', JSON.stringify({ tj, hits }))
  const tms = await from({ kind: 'service', protocol: 'tms', url: `${base}tiles/{z}/{x}/{y}.png`, options: { attribution: 'tms' } })
  const tmsMap = await J(`(async () => { const r = await map.placePlan(window.__last, map.autoPlan(window.__last, { mode: 'new', atlas: { name: '在线集' }, parent: null, name: 'TMS 图' })); await camp.flush(); return r.sources[0] })()`)
  await settle(800)
  const tmsRead = await J(`(async () => { const r = await map.serviceTiles(${JSON.stringify(tmsMap)}, { west: 10, south: 10, east: 20, north: 20 }, 3); return Promise.all(r.tiles.map(async (x) => (await x.bytes.text()).split('TILE ')[1])) })()`)
  check('TMS 行序：同一片区域要的是南起第 4 行（3/4/4），不是 XYZ 的 3/4/3', tms.readers?.[0] === 'tiles' && tmsRead.join() === '3/4/4', JSON.stringify({ tms: tms.readers, tmsRead }))

  // ───── 重开：不联网、瓦片缓存还在 ─────
  await page.reload(); await boot(); await toMap()
  hits.length = 0
  await J(`(async () => { map.open(${JSON.stringify(tileMap.id)}); await new Promise((r) => setTimeout(r, 1500)); return true })()`)
  const reopened = await read({ west: 10, south: 10, east: 20, north: 20 }, 3)
  check('刷新后打开瓦片图：不联网，之前取过的瓦片从缓存拿', hits.length === 0 && reopened.tiles[0]?.state === 'cached', JSON.stringify({ hits, reopened }))

  // ───── 链接底图：确认导入不取图，用的时候才取、缓存、离线可用（驾驶员 12-15） ─────
  const scene = (id, src) => ({ _id: id, name: `链接底图 ${id}`, width: 1000, height: 800, grid: { size: 100 }, levels: [{ _id: `lvl${id}`.padEnd(16, '0').slice(0, 16), name: '一层', background: { src } }] })
  const LINK = JSON.stringify([scene('scnLinkA00000000', `${base}img/base.png`), scene('scnLinkB00000000', `${base}img/late.png`), scene('scnLinkC00000000', `${base}img/fake.png`)])
  // 只量后端：导入期间切到别的页（地图树缩略图是界面在「用」图，P8-4 再核对）
  await page.locator('.trpg-window nav').getByRole('button', { name: '库', exact: true }).click(); await settle(600)
  hits.length = 0
  const linked = await J(`(async () => {
    const a = await map.analyzeFiles([{ path: 'linked-scenes.json', file: new Blob([${JSON.stringify(LINK)}]) }])
    const r = await map.placePlan(a, map.autoPlan(a, { mode: 'new', atlas: { name: '链接底图' }, parent: null, name: '' }))
    await camp.flush()
    const ids = Object.values(r.maps)
    const sc = ids.map((id) => map.scenes.find((x) => x._id === id))
    return sc.map((s) => ({ id: s._id, name: s.name, level: s.levels[0]._id, src: s.levels[0].background?.src ?? null, w: s.width }))
  })()`)
  const byName = (n) => linked.find((x) => x.name === n)
  const A = byName('链接底图 scnLinkA00000000'), B = byName('链接底图 scnLinkB00000000'), C = byName('链接底图 scnLinkC00000000')
  check('链接底图直接导入：底图就是网址，场景尺寸照原件，分析到确认落地原图请求 0 次', linked.length === 3 && A?.src === `${base}img/base.png` && A.w === 1000 && !hits.some((h) => h.startsWith('/img/')), JSON.stringify({ linked, hits }))
  const img = (s, opts = {}) => J(`map.levelImage(${JSON.stringify(s.id)}, ${JSON.stringify(s.level)}, ${JSON.stringify(opts)}).then(async (r) => ({ state: r.state, size: r.blob?.size ?? null, type: r.blob?.type ?? null, reasons: r.reasons ?? null }))`)
  hits.length = 0
  const first = await img(A)
  check('第一次使用：自动联网取图（1 次请求），确认是图片后进缓存', first.state === 'fetched' && first.type === 'image/png' && hits.filter((h) => h === '/img/base.png').length === 1, JSON.stringify({ first, hits }))
  hits.length = 0
  const again2 = await img(A)
  const many = await J(`Promise.all([1, 2, 3].map(() => map.levelImage(${JSON.stringify(B.id)}, ${JSON.stringify(B.level)}))).then((rs) => rs.map((r) => r.state))`)
  check('再用：从缓存拿不联网；同一张图同时要三次只取一次', again2.state === 'cached' && hits.filter((h) => h === '/img/base.png').length === 0 && hits.filter((h) => h === '/img/late.png').length === 1 && many.filter((x) => x === 'fetched').length >= 1, JSON.stringify({ again2, many, hits }))
  const fake = await img(C)
  check('返回的不是图片：不存，写明原因（下次再要会重试）', fake.state === 'missing' && /不是图片/.test(fake.reasons?.join() ?? ''), JSON.stringify(fake))
  // 断网重开：缓存过的照样有；没缓存的写明缺，联网后重试取到
  const D = linked.length ? await J(`(async () => { const a = await map.analyzeFiles([{ path: 'late.json', file: new Blob([${JSON.stringify(JSON.stringify([scene('scnLinkD00000000', `${base}img/late.png?v=d`)]))}]) }]); const r = await map.placePlan(a, map.autoPlan(a, { mode: 'new', atlas: { name: '链接底图' }, parent: null, name: '' })); await camp.flush(); const s = map.scenes.find((x) => x._id === r.first); return { id: s._id, level: s.levels[0]._id } })()`) : null
  await page.reload(); await boot()
  await goOffline()
  await toMap()
  const offA = await img(A)
  const offD = await img(D)
  await ctx.setOffline(false); offline = false
  const onD = await img(D)
  check('断网重开：取过的底图从缓存显示；没取过的写明缺（地图还在），联网后再要就取到', offA.state === 'cached' && offD.state === 'missing' && onD.state === 'fetched', JSON.stringify({ offA, offD, onD }))
  const stillThere = await J(`map.scenes.some((x) => x._id === ${JSON.stringify(D.id)})`)
  check('取图失败不影响地图本身', stillThere)
  // 导出：只有链接的底图和在线服务如实列出，包里不带它们的图片字节，不算离线完整
  const exp = await J(`(async () => {
    const picks = [${JSON.stringify(A.id)}, ${JSON.stringify(tileMap.id)}].map((id) => ({ id, base: true, notes: true, state: false }))
    const report = await map.exportLinkReport('campaign', picks)
    const pkg = await map.exportCampaign(picks)
    let s = ''; for (const x of pkg.slice(0, 4)) s += String.fromCharCode(x)
    return { report, size: pkg.length, zip: s }
  })()`)
  evidence.controlled.export = exp.report
  check('导出前报告：链接底图、瓦片服务都列成「只有链接」，离线不完整；包照样能导出', exp.report.offlineComplete === false && exp.report.links.some((x) => x.url === `${base}img/base.png`) && exp.report.services.length === 1 && exp.zip.startsWith('PK'), JSON.stringify(exp.report))

  // ───── 确认落地后清理失败：地图已写好，结果写明「不要重试」，不抛错 ─────
  const png = (tag) => Buffer.concat([PNG, Buffer.from(`${tag}-${Date.now()}-${Math.random()}`)]).toString('base64')
  const cleanup = await J(`(async () => {
    const files = [['keep.png', '${png('keep')}'], ['drop.png', '${png('drop')}']].map(([path, b]) => ({ path, file: new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], { type: 'image/png' }) }))
    const a = await map.analyzeFiles(files)
    const plan = map.autoPlan(a, { mode: 'new', atlas: { name: '清理测试' }, parent: null, name: '' })
    const dropSrc = a.docs.find((d) => d.entry === 'drop.png').id
    const lv = plan.levels.find((l) => l.base === dropSrc)
    plan.levels = plan.levels.filter((l) => l !== lv); plan.maps = plan.maps.filter((m) => m.key !== lv.map.key)
    const blobs = app.svc().db.blobs
    const orig = blobs.bulkDelete
    blobs.bulkDelete = async () => { throw new Error('模拟：删原件失败') }
    let r = null, err = null
    try { r = await map.placePlan(a, plan) } catch (e) { err = e.message } finally { blobs.bulkDelete = orig }
    await camp.flush()
    return { err, cleanup: r?.cleanup ?? null, problems: r?.problems ?? [], maps: r ? Object.values(r.maps).filter((id) => map.scenes.some((x) => x._id === id)).length : 0 }
  })()`)
  check('确认落地后清理原件失败：不抛错（免得重试重复），地图照样在，结果写明「不要重新导入」', !cleanup.err && cleanup.cleanup === 'failed' && cleanup.maps === 1 && /不要重新导入/.test(cleanup.problems.join()), JSON.stringify(cleanup))

  // ───── 场景里内嵌的地址带令牌（首验退回问题一）：不进存档、报告、导出包；原件自带令牌 = 不许带出去 ─────
  const embSrc = `${base}secret/emb.png?access_token=${SECRET}`
  const EMB = JSON.stringify([{ _id: 'scnEmbed00000000', name: '内嵌令牌图', width: 1000, height: 800, grid: { size: 100 }, background: { src: embSrc },
    levels: [{ _id: 'lvlEmbed00000000', name: '一层', background: { src: embSrc } }],
    tiles: [{ _id: 'tilEmbed00000000', x: 0, y: 0, width: 100, height: 100, texture: { src: `${base}secret/tile.png?X-Amz-Signature=${SECRET}` } }] }])
  hits.length = 0
  const emb = await J(`(async () => {
    const a = await map.analyzeFiles([{ path: 'embedded-secret.json', file: new Blob([${JSON.stringify(EMB)}]) }])
    const plan = map.autoPlan(a, { mode: 'new', atlas: { name: '内嵌令牌' }, parent: null, name: '' })
    let r = null, err = null
    try { r = await map.placePlan(a, plan) } catch (e) { err = String(e.message ?? e) }
    await camp.flush(); await camp.save()
    const s = r ? map.scenes.find((x) => x._id === r.first) : null
    const picks = s ? [{ id: s._id, base: true, notes: true, state: false }] : []
    let report = null, reportErr = null, zip = null, zipErr = null
    try { report = await map.exportLinkReport('campaign', picks) } catch (e) { reportErr = String(e.message ?? e) }
    try { const pkg = await map.exportCampaign(picks); let t = ''; for (const x of pkg) t += String.fromCharCode(x); zip = btoa(t) } catch (e) { zipErr = String(e.message ?? e) }
    return { err, problems: r?.problems ?? [], analysis: JSON.stringify({ states: a.states, problems: a.problems, vtt: a.vtt }), scene: s ? JSON.stringify(s) : null,
      bg: s?.levels?.[0]?.background?.src ?? null, tile: s?.tiles?.[0]?.texture?.src ?? null, work: JSON.stringify(camp.workspace.data),
      report: JSON.stringify(report), reportErr, zip, zipErr }
  })()`)
  // 包解压后逐个成员（含原件和嵌套内容）查令牌：压缩后的字节里直接搜不到
  if (emb.zip) { const members = unzipSync(Buffer.from(emb.zip, 'base64')); emb.zip = Object.entries(members).map(([n, b]) => `${n}\n${Buffer.from(b).toString('latin1')}`).join('\n') }
  const embLeaks = ['analysis', 'scene', 'work', 'report', 'reportErr', 'zip', 'zipErr', 'err'].filter((k) => String(emb[k] ?? '').includes(SECRET))
  evidence.controlled.embedded = { err: emb.err, problems: emb.problems, bg: emb.bg, tile: emb.tile, reportErr: emb.reportErr, zipErr: emb.zipErr, zip: emb.zip ? emb.zip.length : null, leaks: embLeaks, hits: hits.map((h) => h.split('?')[0]) }
  check('内嵌带令牌的底图 / 图块地址：导入时取一次存成本机原件，场景里改指本机原件，不留带令牌的地址', !emb.err && /^trpg-asset\//.test(emb.bg ?? '') && /^trpg-asset\//.test(emb.tile ?? '') && hits.some((h) => h.startsWith('/secret/emb.png')) && hits.some((h) => h.startsWith('/secret/tile.png')), JSON.stringify(evidence.controlled.embedded))
  check('内嵌地址不泄漏凭据：分析结果、场景、战役存档、导出报告、报错都没有令牌', !embLeaks.length, embLeaks.join('、'))
  check('原件自己写着令牌：导出拒绝带出，说明是哪个原件、为什么（不出包）', emb.zip === null && /令牌|临时授权|密钥/.test(emb.zipErr ?? '') && /embedded-secret/.test(emb.zipErr ?? ''), JSON.stringify({ zipErr: emb.zipErr, zip: emb.zip?.length ?? null }))

  // ───── 普通存档 / 完整备份（复验阻断）：走存档抽屉里真的「导出…」页，和地图包同一道检查 ─────
  //   同一份写着令牌的原件还在本战役里；两种范围都应拒绝、不出文件，报错说清是哪个原件、不带令牌
  async function exportFromSaves(range) {
    await tid('save-chip').click()
    await tid('save-drawer').getByText('导出…', { exact: true }).first().click()
    await settle(800)
    if (range === 'backup') { await page.locator('.trpg-modal').getByText('全部（完整备份）', { exact: true }).click(); await settle(800) }
    for (let i = 0; i < 10 && await page.locator('.trpg-toast').count(); i++) { await page.locator('.trpg-toast').first().click().catch(() => {}); await settle(300) }
    // 提示条会自动消失：点之前就开始等，下载和「导出失败 / 已导出」提示条哪个先来都记下
    let file = null, toast = ''
    const download = page.waitForEvent('download', { timeout: 30_000 }).then(async (d) => { file = await readFile(await d.path()) }, () => {})
    const note = page.locator('.trpg-toast', { hasText: /导出失败|已导出/ }).first()
    const shown = note.waitFor({ timeout: 30_000 }).then(async () => { toast = await note.innerText() }, () => {})
    await page.locator('.trpg-modal').getByRole('button', { name: '导出', exact: true }).click()
    await shown
    if (/已导出/.test(toast)) await download
    if (await page.locator('.trpg-modal').count()) { await page.locator('.trpg-modal__close').last().click(); await settle(300) }
    const text = file ? Object.entries(unzipSync(file)).map(([n, b]) => `${n}\n${Buffer.from(b).toString('latin1')}`).join('\n') : ''
    return { file: file ? file.length : null, toast, leak: text.includes(SECRET) || toast.includes(SECRET), names: file ? Object.keys(unzipSync(file)) : [], b64: file ? file.toString('base64') : null }
  }
  const saveExp = await exportFromSaves('save')
  const backupExp = await exportFromSaves('backup')
  evidence.controlled.saveExports = { save: { ...saveExp, b64: undefined }, backup: { ...backupExp, b64: undefined } }
  check('普通存档导出：写着令牌的原件不带出去，拒绝导出、说明哪个原件，报错不带令牌', saveExp.file === null && !saveExp.leak && /embedded-secret/.test(saveExp.toast) && /存档文件/.test(saveExp.toast), JSON.stringify(evidence.controlled.saveExports.save))
  check('完整备份导出：同上，拒绝导出、说明哪个原件，报错不带令牌', backupExp.file === null && !backupExp.leak && /embedded-secret/.test(backupExp.toast) && /完整备份/.test(backupExp.toast), JSON.stringify(evidence.controlled.saveExports.backup))

  // 正常原件不受影响：删掉那张写着令牌的图后，这个存档照样能导出，正常原件（towns.geojson 等）随档带上，读档校验通过
  const kept = await J(`(async () => {
    const s = map.scenes.find((x) => x.name === '内嵌令牌图')
    if (s) await map.remove(s._id)
    await camp.flush(); await camp.save()
    const db = app.svc().db
    const f = await import('/work/e2e-lib/harness.js')
    const hashes = (await db.blobs.toArray()).map((b) => b.hash)
    return { removed: !!s, hashes, towns: ${JSON.stringify(local?.hashes?.[0]?.[0] ?? null)} }
  })()`)
  const okExp = await exportFromSaves('save')
  const reread = okExp.b64 ? await J(`(async () => { const h = await import('/work/e2e-lib/harness.js'); const bin = atob(${JSON.stringify(okExp.b64 ?? '')}); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i)
    try { const r = h.readSaveFile(u); return { ok: true, saves: r.saves.length, blobs: [...r.blobs.keys()] } } catch (e) { return { ok: false, err: String(e.message ?? e) } } })()`) : null
  evidence.controlled.saveExports.clean = { removed: kept.removed, file: okExp.file, toast: okExp.toast, leak: okExp.leak, reread }
  check('正常原件照样随存档导出：删掉写着令牌的那张图后单档能导出，正常原件在包里，读档校验通过，没有令牌', kept.removed && okExp.file > 0 && !okExp.leak && reread?.ok && reread.saves === 1 && !!kept.towns && reread.blobs.includes(kept.towns), JSON.stringify(evidence.controlled.saveExports.clean).slice(0, 600))

  // ───── 外网（公开、无凭据） ─────
  if (external) {
    const pub = await from({ kind: 'url', url: 'https://raw.githubusercontent.com/johan/world.geo.json/master/countries/ITA.geo.json' })
    evidence.external.file = pub
    check('外网公开 GeoJSON（raw.githubusercontent.com，无凭据）：同一个 GeoJSON 读取器读出 1 个国家', pub.readers?.[0] === 'geojson' && pub.count?.[0]?.[0] === 1, JSON.stringify(pub))
    const osm = await from({ kind: 'service', protocol: 'xyz', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', options: { maxzoom: 19, attribution: '© OpenStreetMap contributors' } })
    const osmMap = await J(`(async () => { const r = await map.placePlan(window.__last, map.autoPlan(window.__last, { mode: 'new', atlas: { name: '外网集' }, parent: null, name: 'OSM' })); await camp.flush(); return r.sources[0] })()`)
    await settle(800)
    const osmRead = await J(`(async () => { const r = await map.serviceTiles(${JSON.stringify(osmMap)}, { west: 12.4, south: 41.85, east: 12.55, north: 41.95 }, 10); return { tiles: await Promise.all(r.tiles.map(async (x) => ({ id: x.id, state: x.state, type: x.bytes?.type ?? null, size: x.bytes?.size ?? 0, reason: x.reason ?? null }))), attribution: r.attribution } })()`)
    evidence.external.tiles = { osm, osmRead }
    // 罗马城区在缩放 10：x = floor((12.4+180)/360·1024) = 547，y 按墨卡托手算 = 380
    check('外网 OSM 瓦片：罗马城区缩放 10 只取 547/380 附近几块，都是 PNG，署名带上', osm.readers?.[0] === 'tiles' && osmRead.tiles.length >= 1 && osmRead.tiles.length <= 4 && osmRead.tiles.some((t) => t.id === '10/547/380') && osmRead.tiles.every((t) => t.state === 'fetched' && /png/.test(t.type)) && /OpenStreetMap/.test(osmRead.attribution), JSON.stringify(osmRead))
  }
  // WebKit 会把故意测的「对方不许跨站」那一次请求另记成页面报错（插件已接住并如实报告），只排除这一条
  const unexpected = pageErrors.filter((e) => !(/nocors\/towns\.geojson/.test(e) && /access control/i.test(e)))
  evidence.offlineWindow = { pageErrors: offlineErrors, selfFails: [...new Set(selfFails)].slice(0, 30), waits: offlineWaits }
  check('断网窗口里的页面报错都来自本机测试服务器也被断开（插件自带的作者脚本取不到），没有别的原因', !offlineErrors.length || selfFails.length > 0, JSON.stringify(evidence.offlineWindow).slice(0, 600))
  check('没有中途出错', !unexpected.length, unexpected.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 800))
  await page.screenshot({ path: `${out}/${engine}-error.png` }).catch(() => {})
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, external, pass, total: results.length, results, evidence, offlineErrors }, null, 1))
  console.log(`${engine} 在线来源：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); slowRelease?.(); await ctx.close(); server.close(); ctl.close(); process.exit(pass === results.length ? 0 : 1)
}
