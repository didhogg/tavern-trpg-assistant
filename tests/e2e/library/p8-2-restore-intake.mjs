// P8-2 还原资料的接收检查（Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档）：
//   一、自带小样本：一张图片（400×400）+ 同名 world file（1 0 0 -1 0.5 399.5：每像素 1 个单位、y 向上、原点在图片左下角，
//       即互动地图常见的「左下原点像素坐标」）+ 一份这种坐标的 GeoJSON。
//       注意：像素恒等（1 0 0 1 0.5 0.5）和 GDAL「没有配准」的默认值一模一样，会被当成没配准，不能用。
//       → 正式导入（analyzeFiles → autoPlan → placePlan）：楼层带上配准、数据层能画、像素坐标原样对上，原编号 / 属性一个不丢。
//   二、RESTORE_DIR=<还原输出目录>：目录下每个子文件夹当一批，走同一个正式导入，逐批列出：每个文件归哪个读取器、
//       有没有读不到 / 没有读取器 / 缺依赖、数据层在底图上画不画得了、要素数和原编号是否唯一。只检查「插件收得下」，不评判内容对不对。
//   这份检查给数据还原的 agent 用（docs/handoff/P8-2_地图还原指令.md）：交付前自己跑，全部 ✔ 才算可交。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-2-restore-intake.mjs   （ENGINE=webkit；SKIP_BUILD=1；RESTORE_DIR=…）
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { basename, join, relative } from 'node:path'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-2/restore-intake`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-2-restore-intake'), { ...options, viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(240_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
// INTAKE_TRACE=1：把页面里标的步骤打出来（页面崩了也能看出停在哪一步）
if (process.env.INTAKE_TRACE) { page.on('console', (m) => { if (m.text().startsWith('[intake]')) console.log(m.text()) }); page.on('crash', () => console.log('[intake] 页面崩溃')) }
const results = []
const report = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
const settle = (ms = 400) => page.waitForTimeout(ms)

/** 一批文件送进正式导入并落到一张新图上，交回逐项结果。files = [{ path, b64 }]（小样本）或 { disk: [绝对路径…] }（还原批次：
 *  用页面里的文件选择框选磁盘文件，和用户一样；大批次不走整串 base64，也不做成内存 Blob——WebKit 读不了约 100 MB 以上的内存 Blob）。 */
const intake = async (name, files) => {
  if (files.disk) {
    await ev(`(() => { document.getElementById('__intake_input')?.remove(); const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.id = '__intake_input'; document.body.appendChild(i); return 0 })()`)
    await page.locator('#__intake_input').setInputFiles(files.disk)
  }
  return J(`(async () => {
  const files = ${files.disk ? "[...document.getElementById('__intake_input').files].map((f) => ({ path: f.name, file: f }))" : `${JSON.stringify(files)}.map((f) => ({ path: f.path, file: new Blob([Uint8Array.from(atob(f.b64), (c) => c.charCodeAt(0))]) }))`}
  console.log('[intake] 分析开始', files.length)
  const a = await map.analyzeFiles(files)
  console.log('[intake] 分析完成，落地')
  const r = await map.placePlan(a, map.autoPlan(a, { mode: 'new', atlas: { name: '还原检查' }, parent: null, name: ${JSON.stringify(name)} }))
  await camp.flush()
  console.log('[intake] 落地完成，打开图')
  map.open(r.first); await new Promise((res) => setTimeout(res, 1500))
  const scene = map.scenes.find((s) => s._id === r.first)
  const level = scene?.levels?.[0]
  const layers = map.allLayers.filter((l) => l.scene === r.first && l.origin?.type === 'source')
  for (const l of layers) { const t0 = Date.now(); while (l.pending && Date.now() - t0 < 20000) await new Promise((res) => setTimeout(res, 200)) }
  console.log('[intake] 图层读完，整理结果')
  const fresh = map.allLayers.filter((l) => l.scene === r.first && l.origin?.type === 'source')
  return {
    files: a.docs.map((d) => ({ entry: d.entry, reader: d.reader, deps: d.deps })),
    states: a.states.map((s) => ({ name: s.name, read: s.read, missing: s.saved.missing, problems: s.problems })),
    unreadable: a.unreadable ?? [], problems: a.problems,
    georef: level?.flags?.['trpg-assistant']?.georef ?? null,
    background: !!level?.background?.src,
    layers: fresh.map((l) => ({ name: l.name, space: l.space, draw: map.layerDraw(l), count: l.features.length, ids: l.features.map((f) => String(f.id)), first: l.features[0] ? { id: String(l.features[0].id), geometry: l.features[0].geometry, properties: l.features[0].properties } : null })),
  }
})()`)
}

const b64 = async (p) => (await readFile(p)).toString('base64')

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(800)
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'P8-2 还原检查', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)

  // ───── 一、自带小样本：图片 400×400 + 恒等 world file + 像素坐标 GeoJSON ─────
  const img = await b64(`${root}work/p8-f/f2/samples/geopng/geo.png`)
  const wld = Buffer.from('1\n0\n0\n-1\n0.5\n399.5\n').toString('base64')
  const gj = Buffer.from(JSON.stringify({ type: 'FeatureCollection', features: [
    { type: 'Feature', id: 'm-17', properties: { name: '打哈欠门', category: 'Taverns', note: '原编号 m-17' }, geometry: { type: 'Point', coordinates: [100, 100] } },
    { type: 'Feature', id: 'w-3', properties: { name: '城堡区', category: 'Wards' }, geometry: { type: 'Polygon', coordinates: [[[10, 10], [200, 10], [200, 120], [10, 120], [10, 10]]] } },
  ] })).toString('base64')
  const s = await intake('像素样本', [{ path: 'city.png', b64: img }, { path: 'city.pgw', b64: wld }, { path: 'markers.geojson', b64: gj }])
  report.push({ batch: '自带小样本', ...s })
  check('小样本：图片当底图，world file 归图片当配准依赖', s.background && s.files.some((f) => f.reader === 'image' && f.deps.includes('city.pgw')), JSON.stringify(s.files))
  const g = s.georef
  check('小样本：楼层配准 = 每像素 1、y 向上、左下角是原点（左上角 y = 400）', !!g && g.a === 1 && g.e === -1 && g.b === 0 && g.d === 0 && Math.abs(g.c) < 1e-9 && Math.abs(g.f - 400) < 1e-9, JSON.stringify(g))
  // 手算：数据 (100, 100) → 像素 x = (100 − c) / a = 100，y = (100 − f) / e = 300
  const px = g ? [(100 - g.c) / g.a, (100 - g.f) / g.e] : null
  check('小样本：数据坐标 (100, 100) 落在图片像素 (100, 300)', JSON.stringify(px) === '[100,300]', JSON.stringify(px))
  const data = s.layers.find((l) => l.count === 2)
  check('小样本：数据层能画（底图有配准、坐标对得上）', data?.draw?.state === 'ok', JSON.stringify(s.layers))
  check('小样本：原编号、属性、坐标原值不变（m-17 仍是 100,100）', JSON.stringify([...(data?.ids ?? [])].sort()) === '["m-17","w-3"]' && JSON.stringify(data?.first?.geometry?.coordinates) === '[100,100]' && data?.first?.properties?.category === 'Taverns', JSON.stringify(data?.first))

  // ───── 二、还原输出目录（可选） ─────
  const dir = process.env.RESTORE_DIR
  if (dir) {
    // 不许空测试通过（首验 6/6 只跑了自带样本）：目录下至少一批；给了 RESTORE_EXPECT（还原 agent 的独立核对报告）= 批次必须正好是报告里那几批
    const subs = (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort()
    check('还原目录里至少有一批', subs.length > 0, dir)
    if (process.env.RESTORE_EXPECT) {
      const want = Object.keys(JSON.parse(await readFile(process.env.RESTORE_EXPECT, 'utf8'))).filter((k) => !k.startsWith('_')).sort()
      check(`批次 = 独立核对报告列的 ${want.length} 批（不缺、不多）`, JSON.stringify(subs) === JSON.stringify(want), JSON.stringify({ subs, want }))
    }
    for (const sub of (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory())) {
      const at = join(dir, sub.name)
      const files = []
      const walk = async (p) => { for (const e of await readdir(p, { withFileTypes: true })) { const q = join(p, e.name); if (e.isDirectory()) await walk(q); else if (!e.name.startsWith('.') && !/\.(md|txt)$/i.test(e.name)) files.push(q) } }
      await walk(at)
      check(`${sub.name}：这一批不是空的`, files.length > 0, at)
      if (!files.length) continue
      const total = (await Promise.all(files.map((f) => stat(f)))).reduce((n, x) => n + x.size, 0)
      if (total > 400 * 1024 * 1024) { check(`${sub.name}：一批不超过 400 MB`, false, `${Math.round(total / 1048576)} MB`); continue }
      // 文件选择框只带文件名：还原批次都是一层平铺；有子目录的批次照实报出来，不悄悄拍平
      check(`${sub.name}：文件都在批次目录第一层（文件选择框只带文件名）`, files.every((f) => relative(at, f) === basename(f)), JSON.stringify(files.map((f) => relative(at, f))))
      const r = await intake(sub.name, { disk: files })
      report.push({ batch: sub.name, ...r })
      check(`${sub.name}：每个文件都有读取器（没有「没有读取器」）`, r.files.every((f) => f.reader !== 'none'), JSON.stringify(r.files.filter((f) => f.reader === 'none')))
      check(`${sub.name}：没有读不到的文件、没有缺依赖`, !r.unreadable.length && r.states.every((x) => !x.missing.length), JSON.stringify([r.unreadable, r.states.filter((x) => x.missing.length)]))
      check(`${sub.name}：每条来源都读出来了`, r.states.every((x) => x.read.ok), JSON.stringify(r.states.filter((x) => !x.read.ok)))
      check(`${sub.name}：有几何的数据层都能画在底图上`, r.layers.every((l) => l.draw.state === 'ok' || l.draw.state === 'no-geometry'), JSON.stringify(r.layers.filter((l) => !['ok', 'no-geometry'].includes(l.draw.state)).map((l) => [l.name, l.draw])))
      check(`${sub.name}：读出的数据层不是空的（每层至少一个要素）；这批每个文件都归了来源（入口或依赖）`, r.layers.length > 0 && r.layers.every((l) => l.count > 0) && new Set(r.files.flatMap((f) => [f.entry, ...f.deps])).size === files.length, JSON.stringify({ files: files.length, docs: r.files.length, layers: r.layers.map((l) => [l.name, l.count]) }))
      check(`${sub.name}：每层要素的原编号唯一`, r.layers.every((l) => new Set(l.ids).size === l.ids.length), JSON.stringify(r.layers.map((l) => [l.name, l.ids.length, new Set(l.ids).size])))
    }
  }
  check('没有中途出错', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 800))
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, restoreDir: process.env.RESTORE_DIR ?? null, pass, total: results.length, results, report }, null, 1))
  console.log(`${engine} 还原资料接收检查：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); await ctx.close(); server.close(); process.exit(pass === results.length ? 0 : 1)
}
