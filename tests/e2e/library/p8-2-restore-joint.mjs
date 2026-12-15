// P8-2 还原资料联合验收（还原指令 §5；Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档）。一次一批：
//   预期全部取自数据还原 agent 的独立核对报告（RESTORE_EXPECT = verification.json，由原始输入算出）和交付文件本身（Node 侧直接解析），不拿插件读出来的结果当答案。
//   ① 收件：批次目录在、不空；文件清单 = 报告列的文件（不多不少，差异清单 md 除外）、字节数和 SHA-256 一致
//   ② 预览：正式分析 → 自动计划 → 预览，每份都分配到图上；改名调整后校验通过；故意给错落点会被拒
//   ③ 取消：分析后放弃，存档不写、这批新存的原件清掉
//   ④ 确认：落地一张图；每份文件的读取器、每层要素数 = 报告数；配准（有底图的批次）= 报告值
//   ⑤ 原值：每层抽首 / 中 / 尾和带个人修改标记（custom / pinOverride）的要素，按编号取回，几何和属性与交付文件逐字段相等；有地标的批次核对像素位置
//   ⑥ 查询：按名字搜到；按编号取到
//   ⑦ 修改：改一个要素的名字 → 刷新重开还在；原件哈希不变
//   ⑧ 往返：导出前报告（只有链接 / 不能带出的原件）→ 导出地图包 → 全新资料目录（空资产库）收包 → 目录、原件哈希、修改、抽样要素都和甲一样
// 运行（仓库根）：BATCH=waterdeep-fandom RESTORE_DIR=/Users/xxx/map-restore-out RESTORE_EXPECT=/Users/xxx/map-restore-work/reports/verification.json \
//   E2E_DIST="$PWD/work/p8-2/restore-build/dist" perl -e 'alarm 560; exec @ARGV' node tests/e2e/library/p8-2-restore-joint.mjs   （ENGINE=webkit；SKIP_BUILD=1）
// 报告写在 work/p8-2/restore-joint/（可能含真实数据，不提交）。
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, relative } from 'node:path'
import { unzipSync } from 'fflate'
import { execSync } from 'node:child_process'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

const BATCH = process.env.BATCH, DIR = process.env.RESTORE_DIR, EXPECT = process.env.RESTORE_EXPECT
if (!BATCH || !DIR || !EXPECT) { console.error('要给 BATCH、RESTORE_DIR、RESTORE_EXPECT（不给 = 不跑，不算通过）'); process.exit(3) }
if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-2/restore-joint`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const sha = (b) => createHash('sha256').update(b).digest('hex')
const results = [], evidence = { batch: BATCH, restoreDir: DIR, expect: EXPECT }
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : String(extra).slice(0, 1500) }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${String(extra).slice(0, 600)}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const pageErrors = []
// 文件进出浏览器不走整串 base64，也不走测试路由回应（天际一批约 253 MiB，两种都要经调试通道整段转码，会把渲染进程撑崩）：
//   进：页面里的文件选择框选中交付目录里的原文件（和用户操作一样）；
//   出：浏览器下载到测试这边存进 work/，收包时同样用文件选择框选它。work/ 不进 Git，跑完删掉包文件。
const pkgPath = `${root}work/p8-2/restore-joint/pkg-${BATCH}-${engine}.trpgsave`
const { server, url } = await startStatic({ port: E2E_PORT })

async function open(label) {
  const ctx = await browser.launchPersistentContext(freshFromBase(engine, label), { ...options, viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  page.setDefaultTimeout(240_000)
  page.on('pageerror', (e) => pageErrors.push(`${label}: ${String(e.message ?? e).slice(0, 300)}`))
  const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
  const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
  const boot = async () => { await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`); await page.locator('.trpg-ball').click(); await page.waitForTimeout(800) }
  const toMap = async () => { await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await page.waitForTimeout(800) }
  await page.goto(url); await boot()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: ${JSON.stringify(label)}, codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await toMap()
  return { ctx, page, ev, J, boot, toMap }
}

/** 图的可比较样子：目录每行（层级、角色、名字、格式、状态、子层数量）、来源（读取器、名字、原件哈希、修改键）。 */
const contentOf = (J, id) => J(`(async () => {
  await map.openMapContent(${JSON.stringify(id)})
  for (let i = 0; i < 60; i++) { const c = map.mapContent(${JSON.stringify(id)}); if (c && c.groups.flatMap((g) => g.entries).every((e) => e.state !== 'loading' && e.state !== 'pending')) break; await new Promise((r) => setTimeout(r, 500)) }
  const c = map.mapContent(${JSON.stringify(id)})
  const rows = c.groups.flatMap((g) => g.entries.map((e) => ({ group: g.level === null ? '整张图' : g.name, role: e.role, name: e.name, format: e.format, state: e.state, parts: e.parts.map((p) => ({ layer: p.layer, name: p.name, count: p.count })) })))
  const sources = map.mapSources.filter((s) => s.uses.some((u) => u.scene === ${JSON.stringify(id)})).map((s) => ({ reader: s.reader, name: s.name, entry: s.entry, hashes: s.files.map((f) => f.hash).sort(), edits: Object.keys(s.edits ?? {}).sort() })).sort((a, b) => a.name.localeCompare(b.name))
  const scene = map.scenes.find((s) => s._id === ${JSON.stringify(id)})
  return { rows, sources, name: scene?.name ?? null, georef: scene?.levels?.[0]?.flags?.['trpg-assistant']?.georef ?? null, background: scene?.levels?.[0]?.background?.src ?? null }
})()`)
const getObj = (J, layer, ids) => J(`(async () => { const out = {}; for (const id of ${JSON.stringify(ids)}) { const f = await map.sourceObject(${JSON.stringify(layer)}, id); out[id] = f ? { geometry: f.geometry ?? null, properties: f.properties ?? null } : null } return out })()`)
const canon = (v) => JSON.stringify(v, (_, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x))

let A
try {
  // ───── ① 收件 ─────
  const exp = JSON.parse(await readFile(EXPECT, 'utf8'))[BATCH]
  check(`${BATCH}：独立核对报告里有这一批`, !!exp?.files, Object.keys(JSON.parse(await readFile(EXPECT, 'utf8'))).join())
  const at = join(DIR, BATCH)
  const files = []
  const walk = async (p) => { for (const e of await readdir(p, { withFileTypes: true })) { const q = join(p, e.name); if (e.isDirectory()) await walk(q); else if (!e.name.startsWith('.') && !/\.(md|txt)$/i.test(e.name)) files.push(q) } }
  await walk(at)
  const rel = files.map((f) => relative(at, f).split('\\').join('/')).sort()
  const want = Object.keys(exp.files).map((k) => `${BATCH}-${k}`).sort()
  check(`${BATCH}：批次不空，文件清单 = 报告列的 ${want.length} 个（不多不少）`, rel.length > 0 && JSON.stringify(rel) === JSON.stringify(want), JSON.stringify({ rel, want }))
  const bytes = Object.fromEntries(await Promise.all(files.map(async (f) => [relative(at, f).split('\\').join('/'), await readFile(f)])))
  const bad = Object.entries(exp.files).filter(([k, v]) => { const b = bytes[`${BATCH}-${k}`]; return !b || b.length !== v.bytes || sha(b) !== v.sha256 })
  check(`${BATCH}：每个文件字节数、SHA-256 和报告一致`, !bad.length, JSON.stringify(bad.map(([k]) => k)))
  const md = (await readdir(at)).filter((n) => /\.md$/i.test(n))
  check(`${BATCH}：带差异清单`, md.length >= 1, JSON.stringify(md))
  // 交付的 GeoJSON（Node 侧直接解析，当原值预期）；每层预期要素数取报告（报告按原始输入算）
  const geo = {}
  for (const [p, b] of Object.entries(bytes)) if (p.endsWith('.geojson')) geo[p] = JSON.parse(b.toString('utf8'))
  const layerKey = (p) => p.slice(BATCH.length + 1).replace(/\.geojson$/, '')
  const expectCount = (p) => { const k = layerKey(p); return typeof exp[k]?.count === 'number' ? exp[k].count : typeof exp.categories?.[k] === 'number' ? exp.categories[k] : null }
  const counts = Object.fromEntries(Object.keys(geo).map((p) => [p, { expect: expectCount(p), file: geo[p].features.length }]))
  evidence.counts = counts
  check(`${BATCH}：每个 GeoJSON 都有报告给的要素数，且交付文件里就是这么多`, Object.values(counts).every((c) => c.expect !== null && c.expect === c.file && c.file > 0), JSON.stringify(counts))
  const total = Object.values(bytes).reduce((n, b) => n + b.length, 0)
  evidence.bytes = total
  // 抽样：首、中、尾，外加第一条带个人修改标记的（custom / pinOverride，有就抽）
  const samples = Object.fromEntries(Object.entries(geo).map(([p, g]) => {
    const fs = g.features
    const pick = [fs[0], fs[Math.floor(fs.length / 2)], fs.at(-1), fs.find((f) => f.properties?.custom === true), fs.find((f) => f.properties && 'pinOverride' in f.properties)].filter(Boolean)
    return [p, [...new Map(pick.map((f) => [String(f.id), f])).values()]]
  }))
  evidence.samples = Object.fromEntries(Object.entries(samples).map(([p, s]) => [p, s.map((f) => String(f.id))]))

  // ───── ② 预览、③ 取消 ─────
  const a = await open(`p8-2-joint-${BATCH}-a`)
  // 和用户一样从文件选择框选磁盘上的交付文件（磁盘文件，不是内存 Blob：WebKit 读不了约 100 MB 以上的内存 Blob，见 worker-files.ts）
  await a.ev(`(() => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.id = '__restore_input'; document.body.appendChild(i); return 0 })()`)
  await a.page.locator('#__restore_input').setInputFiles(files)
  const fetched = await a.J(`(() => { const i = document.getElementById('__restore_input'); window.__files = [...i.files].map((f) => ({ path: f.name, file: f })); return window.__files.map((f) => [f.path, f.file.size]) })()`)
  check(`${BATCH}：从文件选择框选到全部 ${Object.keys(bytes).length} 个交付文件（名字、字节数一致）`, fetched.length === Object.keys(bytes).length && fetched.every(([n, size]) => bytes[n]?.length === size), JSON.stringify(fetched))
  const pre = await a.J(`(async () => {
    const before = JSON.stringify(camp.workspace.data.map ?? null)
    const an = await map.analyzeFiles(window.__files)
    const plan = map.autoPlan(an, { mode: 'new', atlas: { name: '还原联合验收' }, parent: null, name: ${JSON.stringify(BATCH)} })
    const view = map.planView(an, plan)
    const assigned = new Set([...plan.levels.flatMap((l) => [l.base, l.uvtt].filter(Boolean)), ...plan.puts.map((p) => p.source), ...plan.maps.flatMap((m) => m.fvtt ? [m.fvtt.source] : [])])
    const roots = an.docs.filter((d) => !d.parent)
    const broken = { ...plan, puts: plan.puts.map((p, i) => (i === 0 && p.as === 'data' ? { ...p, map: { id: 'no-such-map' } } : p)) }
    const brokenProblems = map.validatePlan(an, broken)
    const fresh = an.fresh.length
    const dropped = await map.discardAnalysis(an)
    const blobsLeft = (await app.svc().db.blobs.bulkGet(an.fresh)).filter(Boolean).length
    return { docs: an.docs.map((d) => ({ entry: d.entry, reader: d.reader, deps: d.deps, parent: d.parent ?? null })), unassigned: roots.filter((d) => !assigned.has(d.id)).map((d) => d.entry), maps: plan.maps.length, levels: plan.levels.length, puts: plan.puts.length,
      viewOk: !!view, brokenProblems, fresh, dropped, blobsLeft, unchanged: JSON.stringify(camp.workspace.data.map ?? null) === before, problems: an.problems }
  })()`)
  evidence.preview = pre
  // 每个交付文件都要在分析结果里：是一条来源，或是某条来源的依赖（复验发现：只看分析结果自己有没有未分配项，整份文件读失败没进分析也会算过）
  const analyzed = new Set(pre.docs.flatMap((d) => [d.entry, ...d.deps]))
  const notAnalyzed = Object.keys(bytes).filter((p) => !analyzed.has(p) && !pre.docs.some((d) => d.deps.some((x) => p.endsWith('/' + x) || p === x)))
  check(`${BATCH}：预览里每份交付文件都进了分析、都有读取器、都分配到图上（没有漏项、没有读取问题）`, !notAnalyzed.length && !pre.problems.length && pre.docs.every((d) => d.reader !== 'none') && !pre.unassigned.length && pre.maps === 1 && pre.viewOk, JSON.stringify({ notAnalyzed, problems: pre.problems, pre }).slice(0, 800))
  check(`${BATCH}：故意给错落点的调整被校验拒绝`, pre.brokenProblems.length > 0, JSON.stringify(pre.brokenProblems))
  check(`${BATCH}：取消 = 存档没写、这批新存的原件全清掉`, pre.unchanged && pre.fresh > 0 && pre.dropped === pre.fresh && pre.blobsLeft === 0, JSON.stringify({ unchanged: pre.unchanged, fresh: pre.fresh, dropped: pre.dropped, left: pre.blobsLeft }))

  // ───── ④ 确认 ─────
  const placed = await a.J(`(async () => {
    const an = await map.analyzeFiles(window.__files)
    const plan = map.autoPlan(an, { mode: 'new', atlas: { name: '还原联合验收' }, parent: null, name: ${JSON.stringify(BATCH)} })
    plan.maps[0].name = ${JSON.stringify(`${BATCH}（调整后的名字）`)}
    const problems = map.validatePlan(an, plan)
    const r = await map.placePlan(an, plan)
    await camp.flush(); await camp.save()
    return { id: r.first, problems, placeProblems: r.problems, sources: r.sources.length }
  })()`)
  check(`${BATCH}：确认落地一张图（调整后的计划校验通过）`, !!placed.id && !placed.problems.length, JSON.stringify(placed))
  const c1 = await contentOf(a.J, placed.id)
  evidence.content = c1
  const partOf = (p) => c1.rows.find((r) => r.name === p)
  const layerCounts = Object.fromEntries(Object.keys(geo).map((p) => [p, partOf(p)?.parts.reduce((n, x) => n + (x.count ?? 0), 0) ?? null]))
  check(`${BATCH}：图名是调整后的名字`, c1.name === `${BATCH}（调整后的名字）`, String(c1.name))
  check(`${BATCH}：每层要素数 = 报告数`, Object.entries(layerCounts).every(([p, n]) => n === counts[p].expect), JSON.stringify({ layerCounts, counts }))
  check(`${BATCH}：每份 GeoJSON 都由 GeoJSON 读取器读、状态正常`, Object.keys(geo).every((p) => c1.sources.some((s) => s.entry === p && s.reader === 'geojson')) && Object.keys(geo).every((p) => !/error|failed/.test(String(partOf(p)?.state))), JSON.stringify(c1.sources.map((s) => [s.entry, s.reader])))
  if (exp.georefGridCorner) {
    const g = c1.georef, e = exp.georefGridCorner
    check(`${BATCH}：底图是本机原件，楼层配准 = 报告值（a=${e.a} e=${e.e} c=${e.c} f=${e.f}）`, /^trpg-asset\//.test(c1.background ?? '') && !!g && ['a', 'b', 'c', 'd', 'e', 'f'].every((k) => Math.abs(g[k] - e[k]) < 1e-9), JSON.stringify(g))
  }

  // 底图瓦片（报告里有 pmtiles 节才测）：每份由 PMTiles 读取器读，目录里的瓦片数 = 报告数；几份都落在同一张图上（同一地图的连续缩放范围，不拆成几张图）；
  //   按原包坐标（键 z/y/x，读回用 z/x/y）抽几块：目录里有，翻转行号的没有
  if (exp.pmtiles) {
    const pm = Object.keys(exp.files).filter((k) => k.endsWith('.pmtiles')).map((k) => `${BATCH}-${k}`)
    const pmRows = Object.fromEntries(pm.map((p) => [p, { reader: c1.sources.find((s) => s.entry === p)?.reader ?? null, count: partOf(p)?.parts.reduce((n, x) => n + (x.count ?? 0), 0) ?? null, layer: partOf(p)?.parts[0]?.layer ?? null, state: partOf(p)?.state ?? null }]))
    evidence.pmtiles = pmRows
    check(`${BATCH}：${pm.length} 份 PMTiles 都由 PMTiles 读取器读，目录瓦片数 = 报告数（${pm.map((p) => exp.pmtiles[p.slice(BATCH.length + 1)].addressedTiles).join(' / ')}）`, pm.every((p) => pmRows[p].reader === 'pmtiles' && pmRows[p].count === exp.pmtiles[p.slice(BATCH.length + 1)].addressedTiles && !/error|failed/.test(String(pmRows[p].state))), JSON.stringify(pmRows))
    // 底图用途的瓦片目录不在图层列表里（它是底图，不是数据层），按来源 + 用途 + 子层拼出编号去读（拼法同 content/views.ts sourceLayerId）
    const uses = await a.J(`Object.fromEntries(map.mapSources.filter((s) => ${JSON.stringify(pm)}.includes(s.entry)).map((s) => [s.entry, s.uses.map((u) => ({ as: u.as, scene: u.scene, level: u.level ?? null, layer: 'src.' + s.id + '.' + encodeURIComponent(u.as + ':' + (u.scene ?? '') + ':' + (u.level ?? '')) + '.tiles' }))]))`)
    evidence.pmtilesUses = uses
    check(`${BATCH}：几份 PMTiles 落在同一张图上（不拆成几张图）`, pm.every((p) => uses[p]?.length === 1 && uses[p][0].scene === placed.id), JSON.stringify(uses))
    for (const p of pm) if (!pmRows[p].layer) pmRows[p].layer = uses[p]?.[0]?.layer ?? null
    const probe = { [pm.find((p) => p.includes('z6-10'))]: ['6/32/30', '10/512/483', '10/546/511'], [pm.find((p) => p.includes('z11-12'))]: ['11/1024/966', '12/2048/1932', '12/2187/2047'] }
    const flipped = { [pm.find((p) => p.includes('z6-10'))]: ['6/32/33'], [pm.find((p) => p.includes('z11-12'))]: ['12/2187/2048'] }
    const got = {}, gone = {}
    for (const [p, ids] of Object.entries(probe)) if (p && pmRows[p]?.layer) got[p] = await getObj(a.J, pmRows[p].layer, ids)
    for (const [p, ids] of Object.entries(flipped)) if (p && pmRows[p]?.layer) gone[p] = await getObj(a.J, pmRows[p].layer, ids)
    check(`${BATCH}：按原包坐标抽的瓦片（两份各三块，含每级边角）目录里都有，翻转行号的没有（行方向没反）`, Object.values(got).length === 2 && Object.values(got).every((o) => Object.values(o).every(Boolean)) && Object.values(gone).every((o) => Object.values(o).every((x) => !x)), JSON.stringify({ got: Object.fromEntries(Object.entries(got).map(([p, o]) => [p, Object.keys(o).filter((k) => o[k])])), gone }))
  }

  // ───── ⑤ 原值 ─────
  const layerOf = (p) => partOf(p)?.parts[0]?.layer
  const got = {}
  for (const [p, s] of Object.entries(samples)) got[p] = await getObj(a.J, layerOf(p), s.map((f) => String(f.id)))
  const diff = Object.entries(samples).flatMap(([p, s]) => s.filter((f) => { const g = got[p]?.[String(f.id)]; return !g || canon(g.geometry) !== canon(f.geometry ?? null) || canon(g.properties) !== canon(f.properties ?? null) }).map((f) => `${p}#${f.id}`))
  check(`${BATCH}：抽样要素（首 / 中 / 尾 / 个人修改）按编号取回，几何和属性与交付文件逐字段相等`, Object.values(samples).flat().length > 0 && !diff.length, JSON.stringify({ diff, got: diff.slice(0, 2).map((k) => got[k.split('#')[0]]?.[k.split('#')[1]]) }))
  if (Array.isArray(exp.landmarks) && exp.landmarks.length && c1.georef) {
    const mk = Object.keys(geo).find((p) => geo[p].features.some((f) => String(f.id) === exp.landmarks[0].id))
    const lm = await getObj(a.J, layerOf(mk), exp.landmarks.map((l) => l.id))
    const g = c1.georef
    const off = exp.landmarks.map((l) => { const c = lm[l.id]?.geometry?.coordinates; return c ? Math.max(Math.abs(c[0] - l.dataXY[0]), Math.abs(c[1] - l.dataXY[1]), Math.abs((c[0] - g.c) / g.a - l.pixelXY[0]), Math.abs((c[1] - g.f) / g.e - l.pixelXY[1])) : Infinity })
    check(`${BATCH}：报告里的 ${exp.landmarks.length} 处地标，数据坐标和换算到底图的像素位置都对得上（偏差 < 1e-6）`, off.every((x) => x < 1e-6), JSON.stringify(off))
  }

  // ───── ⑥ 查询 ─────
  // 只搜有几何的层（搜索结果要能在图上打开）；名字字段：来源层按读取器认出的名称字段，没有就是原编号（layers.ts featureName）
  const geoLayer = Object.keys(geo).find((p) => geo[p].features.some((f) => f.geometry))
  const probe = samples[geoLayer][1] ?? samples[geoLayer][0]
  const search = (q) => a.J(`map.searchFeatures(${JSON.stringify(q)}, { scene: ${JSON.stringify(placed.id)} }).then((h) => h.map((x) => x.key))`)
  const byId = await search(String(probe.id))
  evidence.search = { layer: geoLayer, id: String(probe.id), byId: byId.length }
  check(`${BATCH}：GeoJSON 没写明哪个属性是名字（不猜）：默认按原编号「${probe.id}」搜得到`, byId.some((k) => k.endsWith(`/${probe.id}`)), JSON.stringify(byId.slice(0, 5)))
  if (typeof probe.properties?.name === 'string' && probe.properties.name.trim().length >= 2) {
    // 用户在图层上指定名称字段 = name（P8-1 的子层设置；导入不替用户定）后，按名字搜
    await a.ev(`map.setSpatial([${JSON.stringify(layerOf(geoLayer))}], { name: 'name' })`)
    const byName = await search(probe.properties.name)
    evidence.search.byName = { query: probe.properties.name, hits: byName.length }
    check(`${BATCH}：指定名称字段 = name 后，按名字「${probe.properties.name}」搜得到那一个`, byName.some((k) => k.endsWith(`/${probe.id}`)), JSON.stringify(byName.slice(0, 5)))
  }

  // ───── ⑦ 修改 → 刷新重开 ─────
  const editP = Object.keys(geo).find((p) => geo[p].features.some((f) => f.geometry))
  const editF = samples[editP][0]
  const editLayer = layerOf(editP)
  await a.ev(`map.setFeatures(${JSON.stringify(editLayer)}, [${JSON.stringify(String(editF.id))}], { name: '联合验收改过的名字' })`)
  await a.ev('camp.flush()'); await a.ev('camp.save()')
  await a.page.reload(); await a.boot(); await a.toMap()
  const c2 = await contentOf(a.J, placed.id)
  const edited = await getObj(a.J, editLayer, [String(editF.id)])
  check(`${BATCH}：刷新重开后图还在，目录每行和重开前一样`, canon(c2.rows.map((r) => ({ ...r, state: undefined }))) === canon(c1.rows.map((r) => ({ ...r, state: undefined }))), JSON.stringify({ before: c1.rows.length, after: c2.rows.length }))
  check(`${BATCH}：改过的名字重开后还在，其余属性不变；原件哈希没变（修改不写进原件）`, edited[String(editF.id)]?.properties?.name === '联合验收改过的名字' && canon({ ...edited[String(editF.id)].properties, name: undefined }) === canon({ ...editF.properties, name: undefined }) && canon(c2.sources.map((s) => s.hashes)) === canon(c1.sources.map((s) => s.hashes)), JSON.stringify(edited).slice(0, 400))
  A = { rows: c2.rows.map((r) => ({ ...r, state: undefined, parts: r.parts.map((x) => ({ name: x.name, count: x.count })) })), sources: c2.sources, edited: edited[String(editF.id)] }

  // ───── ⑧ 导出 → 空资产库收包 ─────
  const rep = await a.J(`map.exportLinkReport('campaign', [{ id: ${JSON.stringify(placed.id)}, base: true, notes: true, state: false }])`)
  evidence.linkReport = rep
  check(`${BATCH}：导出前报告：没有只有链接的内容（底图在本机）、没有不能带出的原件 → 离线完整`, rep.offlineComplete === true && !rep.unsafe.length, JSON.stringify(rep).slice(0, 400))
  const download = a.page.waitForEvent('download', { timeout: 240_000 })
  await a.ev(`(async () => { const b = await map.exportCampaign([{ id: ${JSON.stringify(placed.id)}, base: true, notes: true, state: false }]); const u = URL.createObjectURL(new Blob([b])); const el = document.createElement('a'); el.href = u; el.download = 'joint.trpgsave'; document.body.appendChild(el); el.click(); el.remove(); return b.length })()`)
  const pkg = await readFile(await (await download).path())
  await writeFile(pkgPath, pkg)
  const members = unzipSync(new Uint8Array(pkg))
  const inPkg = Object.keys(members).filter((k) => k.startsWith('blobs/')).map((k) => k.slice(6))
  const origHashes = Object.values(exp.files).map((v) => v.sha256)
  check(`${BATCH}：地图包里按哈希带着全部 ${origHashes.length} 份原件`, origHashes.every((h) => inPkg.includes(h)) && origHashes.every((h) => sha(Buffer.from(members[`blobs/${h}`])) === h), JSON.stringify({ inPkg: inPkg.length }))
  evidence.package = { bytes: pkg.length, members: Object.keys(members).length }
  // 原件导出（用户把这张图的原件下载回去）：压缩包里每份原件的名字和 SHA-256 = 交付文件
  const odl = a.page.waitForEvent('download', { timeout: 240_000 })
  await a.ev(`(async () => { const ids = map.mapSources.filter((s) => s.uses.some((u) => u.scene === ${JSON.stringify(placed.id)})).map((s) => s.id); const b = await map.exportOriginals(ids); const u = URL.createObjectURL(new Blob([b])); const el = document.createElement('a'); el.href = u; el.download = 'originals.zip'; document.body.appendChild(el); el.click(); el.remove(); return b.length })()`)
  const oz = unzipSync(new Uint8Array(await readFile(await (await odl).path())))
  const byName = Object.fromEntries(Object.entries(oz).filter(([k]) => !k.endsWith('/')).map(([k, v]) => [k.split('/').pop(), sha(Buffer.from(v))]))
  const origMismatch = Object.entries(exp.files).filter(([k, v]) => byName[`${BATCH}-${k}`] !== v.sha256).map(([k]) => k)
  evidence.originalsExport = { members: Object.keys(oz).length, mismatch: origMismatch }
  check(`${BATCH}：原件导出的压缩包里 ${Object.keys(exp.files).length} 份原件名字和 SHA-256 都和交付文件一样`, !origMismatch.length && Object.keys(byName).length === Object.keys(exp.files).length, JSON.stringify(evidence.originalsExport))
  await a.ctx.close()

  const b = await open(`p8-2-joint-${BATCH}-b`)
  const empty = await b.J(`(async () => (await app.svc().db.blobs.bulkGet(${JSON.stringify(origHashes)})).every((x) => !x))()`)
  check(`${BATCH}：乙开始时资产库里没有这批原件（只能从包里来）`, empty)
  await b.ev(`(() => { const i = document.createElement('input'); i.type = 'file'; i.id = '__pkg_input'; document.body.appendChild(i); return 0 })()`)
  await b.page.locator('#__pkg_input').setInputFiles(pkgPath)
  const took = await b.J(`(async () => {
    try { const data = await map.incoming(document.getElementById('__pkg_input').files[0]); const jobs = map.planIncoming(data.block); await map.acceptIncoming(data, jobs, {}, [], false); return { ok: true, jobs: jobs.length, blockers: jobs.flatMap((j) => j.plan.blockers) } } catch (e) { return { ok: false, error: String(e?.stack ?? e).slice(0, 600) } }
  })()`)
  check(`${BATCH}：乙收进地图包`, took.ok && took.jobs === 1 && !took.blockers.length, JSON.stringify(took))
  await b.page.waitForTimeout(1500)
  await b.ev(`(async () => { for (const s of map.mapSources) await map.rebuildSource(s.id) })()`)
  await b.page.waitForTimeout(1500)
  const cb = await contentOf(b.J, placed.id)
  const B = { rows: cb.rows.map((r) => ({ ...r, state: undefined, parts: r.parts.map((x) => ({ name: x.name, count: x.count })) })), sources: cb.sources }
  check(`${BATCH}：乙的目录每行（名字、格式、要素数）和甲一样`, canon(B.rows) === canon(A.rows), JSON.stringify({ A: A.rows.length, B: B.rows.length }))
  check(`${BATCH}：乙的来源、原件哈希、修改键和甲一样`, canon(B.sources) === canon(A.sources), JSON.stringify({ A: A.sources, B: B.sources }).slice(0, 600))
  const layerB = cb.rows.find((r) => r.name === editP)?.parts[0]?.layer
  const backB = await getObj(b.J, layerB, Object.values(samples).flat().filter((f) => samples[editP].includes(f)).map((f) => String(f.id)))
  check(`${BATCH}：乙按编号取回抽样要素：改过的名字在，其余和交付文件一样`, backB[String(editF.id)]?.properties?.name === '联合验收改过的名字' && samples[editP].slice(1).every((f) => canon(backB[String(f.id)]?.properties) === canon(f.properties ?? null) && canon(backB[String(f.id)]?.geometry) === canon(f.geometry ?? null)), JSON.stringify(backB).slice(0, 400))
  await b.ctx.close()
  check('没有中途出错', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 800))
} finally {
  // 导出的包含私人资料：跑完就删
  await rm(pkgPath, { force: true }).catch(() => {})
  const pass = results.filter((r) => r.ok).length
  let commit; try { commit = execSync('git rev-parse --short HEAD', { cwd: root }).toString().trim() } catch { commit = '（读不到）' }
  await writeFile(`${out}/${BATCH}-${engine}.json`, JSON.stringify({ engine, batch: BATCH, head: commit, pass, total: results.length, results, evidence }, null, 1))
  console.log(`${engine} ${BATCH} 联合验收：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); server.close(); process.exit(pass === results.length ? 0 : 1)
}
