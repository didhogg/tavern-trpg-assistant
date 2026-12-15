// P8-1 写入、引用、移除、恢复、导出往返（Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档）：
//   战役甲：导入一张底图 + 一份 GeoJSON（3 个镇子）建图，再手画一层；改一个镇子的名字、删一个镇子、移除手画层再还原、再移除。
//   导出地图包（带修改）和原件 ZIP；换一个全新的浏览器资料目录（资产库、读取缓存都是空的，原件只能从包里来）开战役乙，收进这张图。
//   逐项核对：目录（每行的种类、名字、数量）、修改后的要素、移除状态、来源的原件哈希、原件 ZIP 里的字节，两边一样。
//   预期按这里放进去的东西手写（3 个镇子、改名、删一个），不拿导出结果自己当答案。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-1-roundtrip.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { deflateSync } from 'node:zlib'
import { unzipSync } from 'fflate'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-1/roundtrip`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]) }
function png(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = rgb[0]; raw[o + 1] = rgb[1]; raw[o + 2] = rgb[2] }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
const PNG = png(400, 300, [200, 180, 140])
const GEO = Buffer.from(JSON.stringify({ type: 'FeatureCollection', features: [
  { type: 'Feature', id: 't1', properties: { name: '甲镇' }, geometry: { type: 'Point', coordinates: [10, 10] } },
  { type: 'Feature', id: 't2', properties: { name: '乙镇' }, geometry: { type: 'Point', coordinates: [20, 20] } },
  { type: 'Feature', id: 't3', properties: { name: '丙镇' }, geometry: { type: 'Point', coordinates: [30, 10] } },
] }))
const sha = (b) => createHash('sha256').update(b).digest('hex')

const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const { server, url } = await startStatic({ port: E2E_PORT })
const pageErrors = []

async function open(label) {
  const ctx = await browser.launchPersistentContext(freshFromBase(engine, label), { ...options, viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  page.setDefaultTimeout(120_000)
  page.on('pageerror', (e) => pageErrors.push(`${label}: ${String(e.message ?? e).slice(0, 300)}`))
  const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
  const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await page.waitForTimeout(800)
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: ${JSON.stringify(label)}, codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await page.waitForTimeout(800)
  return { ctx, page, ev, J }
}
/** 一张图的可比较样子：目录每行（种类、名字、格式、每个子层数量）、移除的图层、来源（读取器、原件哈希、修改）、来源层叠上修改后的要素名。 */
const snapshot = (J, id) => J(`(async () => {
  await map.openMapContent(${JSON.stringify(id)})
  await new Promise((r) => setTimeout(r, 800))
  const c = map.mapContent(${JSON.stringify(id)})
  const rows = c.groups.flatMap((g) => g.entries.map((e) => [g.level === null ? '整张图' : g.name, e.role, e.name, e.format, e.state, e.parts.map((p) => p.count)]))
  const sources = map.mapSources.filter((s) => s.uses.some((u) => u.scene === ${JSON.stringify(id)})).map((s) => ({ reader: s.reader, name: s.name, hashes: s.files.map((f) => f.hash).sort(), edits: Object.keys(s.edits ?? {}).sort() })).sort((a, b) => a.name.localeCompare(b.name))
  const data = c.groups.flatMap((g) => g.entries).find((e) => e.format === 'geojson')
  const layer = data?.parts[0]?.layer
  const towns = layer ? (await map.sourcePage(layer, 0, 50)).map((f) => f.properties.name).sort() : null
  return { rows, removed: c.removed.length, sources, towns }
})()`)

let pkg, zip, A
try {
  // ───── 战役甲 ─────
  const a = await open('p8-1-roundtrip-a')
  const id = await a.J(`(async () => {
    const files = [{ path: 'town.png', file: new Blob([Uint8Array.from(atob('${PNG.toString('base64')}'), (c) => c.charCodeAt(0))], { type: 'image/png' }) }, { path: 'towns.geojson', file: new Blob(['${GEO.toString('base64')}'].map((x) => Uint8Array.from(atob(x), (c) => c.charCodeAt(0)))) }]
    const an = await map.analyzeFiles(files)
    return (await map.placePlan(an, map.autoPlan(an, { mode: 'new', atlas: { name: '往返集' }, parent: null, name: '往返镇' }))).first
  })()`)
  await a.page.waitForTimeout(1500)
  check('甲：建出一张图', !!id, String(id))
  await a.ev(`(async () => {
    map.addLayers(${JSON.stringify(id)}, [{ name: '手画路线', kind: 'custom', space: 'px', fields: { name: 'name' }, data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'd1', properties: { name: '小路' }, geometry: { type: 'LineString', coordinates: [[0, 0], [100, 100]] } }] } }])
  })()`)
  await a.page.waitForTimeout(800)
  const lid = await a.J(`(() => { const c = map.mapContent(${JSON.stringify(id)}); const e = c.groups.flatMap((g) => g.entries).find((x) => x.format === 'geojson'); return e?.parts[0]?.layer ?? null })()`)
  const drawn = await a.J(`map.allLayers.find((l) => l.name === '手画路线')?.id ?? null`)
  check('甲：GeoJSON 来源层和手画层都在目录 / 图层里', !!lid && !!drawn, JSON.stringify({ lid, drawn }))
  const info = await a.J(`({ src: map.layerInfo(${JSON.stringify(lid)}), drawn: map.layerInfo(${JSON.stringify(drawn)}) })`)
  check('甲：一层从哪来（layerInfo）：来源层 = GeoJSON 来源、本机原件、挂在 1 张图上；手画层没有来源', info.src?.source?.reader === 'geojson' && info.src.source.files[0]?.hash === sha(GEO) && info.src.source.location.kind === 'asset' && info.src.sharedOn.length === 1 && info.drawn?.source === null, JSON.stringify(info).slice(0, 400))
  // 修改：改名、删一个；手画层移除 → 还原 → 再移除
  await a.ev(`(async () => { map.setFeatures(${JSON.stringify(lid)}, ['t1'], { name: '甲镇（改）' }); map.removeFeatures(${JSON.stringify(lid)}, ['t3']); map.removeLayer(${JSON.stringify(drawn)}) })()`)
  await a.page.waitForTimeout(600)
  const rm1 = await a.J(`map.mapContent(${JSON.stringify(id)}).removed.length`)
  await a.ev(`map.restoreLayer(${JSON.stringify(drawn)})`); await a.page.waitForTimeout(500)
  const rm2 = await a.J(`({ removed: map.mapContent(${JSON.stringify(id)}).removed.length, back: map.allLayers.some((l) => l.id === ${JSON.stringify(drawn)}) })`)
  check('甲：移除进回收站，还原后回到图上', rm1 === 1 && rm2.removed === 0 && rm2.back, JSON.stringify({ rm1, rm2 }))
  await a.ev(`map.removeLayer(${JSON.stringify(drawn)})`); await a.page.waitForTimeout(500)
  A = await snapshot(a.J, id)
  check('甲：来源层叠上修改 = 甲镇（改）、乙镇；丙镇删掉了', JSON.stringify(A.towns) === JSON.stringify(['乙镇', '甲镇（改）']), JSON.stringify(A.towns))
  check('甲：两条来源（图片、GeoJSON），原件哈希就是放进去的字节', A.sources.length === 2 && A.sources.some((s) => s.hashes[0] === sha(PNG)) && A.sources.some((s) => s.hashes[0] === sha(GEO)), JSON.stringify(A.sources))
  pkg = Buffer.from(await a.J(`(async () => { const b = await map.exportCampaign([{ id: ${JSON.stringify(id)}, base: true, notes: true, state: false }]); let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s) })()`), 'base64')
  zip = Buffer.from(await a.J(`(async () => { const ids = map.mapSources.filter((s) => s.uses.some((u) => u.scene === ${JSON.stringify(id)})).map((s) => s.id); const b = await map.exportOriginals(ids); let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s) })()`), 'base64')
  await writeFile(`${out}/${engine}-map.trpgsave`, pkg); await writeFile(`${out}/${engine}-originals.zip`, zip)
  check('甲：导出地图包、原件 ZIP', pkg.length > 0 && zip.length > 0)
  const files = unzipSync(new Uint8Array(zip))
  const hashes = Object.values(files).map((b) => sha(Buffer.from(b))).sort()
  check('原件 ZIP：里面的字节和放进去的两份原件一模一样', JSON.stringify(hashes) === JSON.stringify([sha(PNG), sha(GEO)].sort()), JSON.stringify(Object.keys(files)))
  const inPkg = unzipSync(new Uint8Array(pkg))
  check('地图包：两份原件按哈希带在包里', !!inPkg[`blobs/${sha(PNG)}`] && !!inPkg[`blobs/${sha(GEO)}`], JSON.stringify(Object.keys(inPkg).slice(0, 10)))
  await a.ctx.close()

  // ───── 战役乙（全新的浏览器资料目录：资产库、读取缓存都是空的）─────
  const b = await open('p8-1-roundtrip-b')
  const empty = await b.J(`(async () => [await app.svc().db.blobs.get(${JSON.stringify(sha(PNG))}), await app.svc().db.blobs.get(${JSON.stringify(sha(GEO))})].every((x) => !x))()`)
  check('乙：开始时资产库里没有这两份原件（原件只能从包里来）', empty)
  const took = await b.J(`(async () => {
    let s = atob('${pkg.toString('base64')}'); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i)
    try {
      const data = await map.incoming(new File([u], 'map.trpgsave'))
      const jobs = map.planIncoming(data.block)
      await map.acceptIncoming(data, jobs, {}, [], false)
      return { ok: true, jobs: jobs.length, blockers: jobs.flatMap((j) => j.plan.blockers) }
    } catch (e) { return { ok: false, error: String(e?.stack ?? e).slice(0, 600) } }
  })()`)
  check('乙：收进地图包', took.ok && took.jobs === 1 && !took.blockers.length, JSON.stringify(took))
  await b.page.waitForTimeout(1500)
  // 新资料目录里没有读取缓存：要用户点「重新读取」才从原件建，这里替用户点（rebuildSource）
  await b.ev(`(async () => { for (const s of map.mapSources) await map.rebuildSource(s.id) })()`)
  await b.page.waitForTimeout(1500)
  const B = await snapshot(b.J, id)
  check('乙：目录每一行（种类、名字、格式、数量）和甲一样', JSON.stringify(B.rows) === JSON.stringify(A.rows), JSON.stringify({ A: A.rows, B: B.rows }))
  check('乙：移除的手画层仍是移除状态', B.removed === A.removed && A.removed === 1, JSON.stringify({ A: A.removed, B: B.removed }))
  check('乙：来源、原件哈希、修改键和甲一样', JSON.stringify(B.sources) === JSON.stringify(A.sources), JSON.stringify({ A: A.sources, B: B.sources }))
  check('乙：叠上修改后的要素和甲一样（甲镇（改）、乙镇）', JSON.stringify(B.towns) === JSON.stringify(A.towns), JSON.stringify(B.towns))
  const blobs = await b.J(`(async () => [await app.svc().db.blobs.get(${JSON.stringify(sha(PNG))}), await app.svc().db.blobs.get(${JSON.stringify(sha(GEO))})].map((x) => x?.bytes?.length ?? 0))()`)
  check('乙：两份原件进了资产库，字节长度对得上', blobs[0] === PNG.length && blobs[1] === GEO.length, JSON.stringify(blobs))
  await b.ctx.close()
  check('没有中途出错', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 800))
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, pass, total: results.length, results, A }, null, 1))
  console.log(`${engine} 导出往返：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); server.close(); process.exit(pass === results.length ? 0 : 1)
}
