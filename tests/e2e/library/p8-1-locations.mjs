// P8-1 数据位置（架构 §3 第 5、8 条）隔离验收（Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档，不联网）：
//   同一份 GeoJSON 从本机文件、在线地址（模拟）、资料库引用（模拟）进来：同一个读取器、同一个原件哈希、不重复保存、来源记录记下位置；
//   取不到 = 访问失败（写明位置和原话），和「没有读取器」分开；在线服务没有读取器时如实写、不下载；地址带用户名密码直接拒收；
//   放到图上后刷新页面，位置还在。
//   预期按这里放进去的东西手写（3 个地点），不拿读取结果自己当答案。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-1-locations.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-1/locations`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-1-locations'), { ...options, viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
const settle = (ms = 400) => page.waitForTimeout(ms)
const boot = async () => { await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`); await page.locator('.trpg-ball').click(); await settle(800) }

const towns = JSON.stringify({ type: 'FeatureCollection', features: [
  { type: 'Feature', id: 't1', properties: { name: '甲镇' }, geometry: { type: 'Point', coordinates: [1, 1] } },
  { type: 'Feature', id: 't2', properties: { name: '乙镇' }, geometry: { type: 'Point', coordinates: [2, 2] } },
  { type: 'Feature', id: 't3', properties: { name: '丙镇' }, geometry: { type: 'Point', coordinates: [3, 1] } },
] })
// 页面里用的：同一份字节、模拟的联网和资料库（不真的联网）
const helpers = `
  const bytes = () => new Blob([${JSON.stringify(towns)}], { type: 'application/json' })
  const netOk = { fetchFile: async (u) => { window.__fetched = [...(window.__fetched ?? []), u]; return bytes() } }
  const net404 = { fetchFile: async () => { throw new Error('HTTP 404 Not Found') } }
  const netJunk = { fetchFile: async () => new Blob([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])]) }
  const lib = { library: async (pack, ref) => (pack === 'adv-test' && ref === 'map-1' ? [{ path: 'maps/towns.geojson', file: bytes() }] : []) }
  const brief = (a) => ({ readers: a.docs.map(d => d.reader), hashes: a.docs.map(d => d.files.map(f => f.hash)), locations: a.docs.map(d => d.location ?? null), fresh: a.fresh.length, read: a.states.map(s => s.read), count: a.states.map(s => s.items.map(i => i.count)) })
`
const inPage = (code) => J(`(async () => { ${helpers}; return (${code}) })()`)

try {
  await page.goto(url)
  await boot()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'P8-1 数据位置', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)

  // ───── 同一份 GeoJSON 换三种位置 ─────
  const local = await inPage(`(async () => { const a = await map.analyzeFiles([{ path: 'towns.geojson', file: bytes() }]); window.__local = a; return brief(a) })()`)
  check('本机文件：GeoJSON 读取器读出 3 个地点，没有位置字段（= 本机资产库）', local.readers[0] === 'geojson' && local.count[0][0] === 3 && local.locations[0] === null, JSON.stringify(local))
  const web = await inPage(`(async () => { const a = await map.analyzeFrom({ kind: 'url', url: 'https://example.test/maps/towns.geojson' }, netOk); window.__web = a; return brief(a) })()`)
  check('在线文件（模拟）：同一个 GeoJSON 读取器、同样 3 个地点', web.readers[0] === 'geojson' && web.count[0][0] === 3, JSON.stringify(web))
  check('在线文件：原件哈希和本机那份一样，资产库不重复存（这批新存 0 份）', web.hashes[0][0] === local.hashes[0][0] && web.fresh === 0, JSON.stringify([local.hashes, web.hashes, web.fresh]))
  check('在线文件：来源记录写明从哪个地址来', web.locations[0]?.kind === 'url' && web.locations[0].url === 'https://example.test/maps/towns.geojson', JSON.stringify(web.locations))
  const fromLib = await inPage(`(async () => brief(await map.analyzeFrom({ kind: 'library', pack: 'adv-test', ref: 'map-1' }, lib)))()`)
  check('资料库引用（模拟）：同一个读取器、同一个哈希，位置写明包和条目', fromLib.readers[0] === 'geojson' && fromLib.hashes[0][0] === local.hashes[0][0] && fromLib.locations[0]?.pack === 'adv-test', JSON.stringify(fromLib))

  // ───── 访问失败 ≠ 没有读取器 ─────
  const e404 = await inPage(`(async () => { try { await map.analyzeFrom({ kind: 'url', url: 'https://example.test/gone.geojson' }, net404); return null } catch (e) { return { name: e.constructor?.name, message: e.message } } })()`)
  check('取不到：报访问失败，写明地址和原话（HTTP 404）', !!e404 && /gone\.geojson/.test(e404.message) && /HTTP 404/.test(e404.message) && /没取到/.test(e404.message), JSON.stringify(e404))
  const junk = await inPage(`(async () => brief(await map.analyzeFrom({ kind: 'url', url: 'https://example.test/blob.dat' }, netJunk)))()`)
  check('取到了但谁都不认得：没有读取器（原件已保存），不是访问失败', junk.readers[0] === 'none' && junk.read[0].ok === false && /没有能读/.test(junk.read[0].reason) && junk.locations[0]?.kind === 'url', JSON.stringify(junk))
  const noLib = await inPage(`(async () => { try { await map.analyzeFrom({ kind: 'library', pack: 'adv-test', ref: 'nope' }, lib); return null } catch (e) { return e.message } })()`)
  check('资料库里没有这一项：访问失败，写明包和条目', !!noLib && /adv-test/.test(noLib) && /nope/.test(noLib), String(noLib))
  const svc = await inPage(`(async () => { window.__fetched = []; const a = await map.analyzeFrom({ kind: 'service', protocol: 'xyz', url: 'https://tiles.example.test/{z}/{x}/{y}.png' }, netOk); return { ...brief(a), fetched: window.__fetched.length, files: a.docs[0].files.length } })()`)
  check('在线服务：还没有服务读取器 = 如实写「没有读取器」，不下载、不建原件', svc.readers[0] === 'none' && svc.fetched === 0 && svc.files === 0 && /在线服务的读取器/.test(svc.read[0].reason), JSON.stringify(svc))
  const secret = await inPage(`(async () => { try { await map.analyzeFrom({ kind: 'url', url: 'https://me:pw@example.test/a.geojson' }, netOk); return null } catch (e) { return e.message } })()`)
  check('地址里带用户名密码：拒收（不写进存档 / 地图包）', !!secret && /用户名或密码/.test(secret), String(secret))

  // ───── 放到图上，刷新后位置还在 ─────
  await ev(`map.placePlan(window.__web, map.autoPlan(window.__web, { mode: 'new', atlas: { name: '位置测试集' }, parent: null, name: '在线镇子' }))`)
  await settle(1500)
  await ev(`map.discardAnalysis(window.__local)`)
  const before = await J(`map.mapSources.map(s => ({ reader: s.reader, location: s.location ?? null }))`)
  check('放到图上：存档里这条来源带着在线地址', before.some((s) => s.reader === 'geojson' && s.location?.url === 'https://example.test/maps/towns.geojson'), JSON.stringify(before))
  await page.reload(); await boot()
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(1500)
  const after = await J(`({ sources: map.mapSources.map(s => ({ reader: s.reader, location: s.location ?? null })), map: map.scenes.some(s => s.name === '在线镇子') })`)
  check('刷新页面后：地图和来源记录的位置都还在', after.map && after.sources.some((s) => s.location?.url === 'https://example.test/maps/towns.geojson'), JSON.stringify(after))
  check('没有中途出错', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 600))
  await page.screenshot({ path: `${out}/${engine}-error.png` }).catch(() => {})
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, pass, total: results.length, results }, null, 1))
  console.log(`${engine} 数据位置：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); await ctx.close(); server.close(); process.exit(pass === results.length ? 0 : 1)
}
