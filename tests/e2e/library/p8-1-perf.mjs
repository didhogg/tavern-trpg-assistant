// P8-1 大样本性能（Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档）：Toril QGIS 工程 + GeoPackage（44 层，约 64 MB）。
//   导入后刷新页面（内存清空，读取缓存还在），记：第一次打开这张图到要显示的层都读出来要多久、最卡的一下卡多久（Chrome 的长任务；WebKit 没有这个接口，写明不支持）；
//   打开 5 次、切层 10 次：读取线程不新起、GDAL 不再初始化、不重新解析（缓存有效时三者都是 0）；
//   改一个要素再保存：数一遍这次往浏览器数据库写了哪些表、多少条（原件表、读取缓存都不该写）。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-1-perf.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-1/perf`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const F1 = '/work/p8-f/f1/samples/'

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-1-perf'), { ...options, viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(180_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const metrics = {}
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
const settle = (ms = 500) => page.waitForTimeout(ms)
const toMap = async () => { await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800) }
/** 这张图上要显示的来源层都读出来了（没有显示着却还在等对象的）。 */
const ready = (id) => `(() => { const m = (${pinia})._s.get('map'); const ls = m.allLayers.filter(l => l.scene === ${JSON.stringify(id)} && l.origin?.type === 'source'); return ls.length > 10 && !ls.some(l => l.visible && l.pending) })()`

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(800)
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'P8-1 大样本', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await toMap()
  const t0 = Date.now()
  const id = await J(`(async () => {
    const files = await Promise.all([['toril/toril_gis.qgs', '${F1}toril/toril_gis.qgs'], ['toril/toril_gis_layers.gpkg', '${F1}toril/toril_gis_layers.gpkg']].map(async ([path, at]) => ({ path, file: await (await fetch(at)).arrayBuffer() })))
    const an = await map.analyzeFiles(files)
    const r = await map.placePlan(an, map.autoPlan(an, { mode: 'new', atlas: { name: '大样本集' }, parent: null, name: 'Toril' }))
    await camp.flush()
    return r.first
  })()`)
  await page.waitForFunction(ready(id), null, { timeout: 300_000 })
  metrics.importMs = Date.now() - t0
  const other = await J(`(async () => { const x = await map.create({ name: '小图', parent: null }); map.open(x); await camp.flush(); return x })()`)
  await settle(1500) // 本机界面状态（当前图）落盘
  check('导入 Toril 并建好一张小图', !!id && !!other)

  // 刷新：内存里的读取结果清空，读取缓存（浏览器数据库）还在
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(500)
  await toMap()
  await ev(`(() => { window.__long = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(e.duration) }).observe({ type: 'longtask', buffered: false }); window.__longOk = true } catch { window.__longOk = false } })()`)
  const pre = await J(`({ current: map.current?._id ?? null, loaded: map.allLayers.filter(l => l.scene === ${JSON.stringify(id)} && l.origin?.type === 'source').length })`)
  check('计时前：当前图是小图，Toril 的图层一个都还没读进内存', pre.current === other && pre.loaded === 0, JSON.stringify(pre))
  const s0 = await J(`app.svc().mapContent.stats()`)
  const o0 = Date.now()
  await ev(`map.open(${JSON.stringify(id)})`)
  await page.waitForFunction(ready(id), null, { timeout: 300_000 })
  metrics.firstOpenMs = Date.now() - o0
  const s1 = await J(`app.svc().mapContent.stats()`)
  metrics.firstOpenStats = { before: s0, after: s1 }
  check('刷新后第一次打开：缓存在，不重新解析（建缓存次数 0），GDAL 不初始化', s1.builds === s0.builds && s1.gdalInits === s0.gdalInits, JSON.stringify([s0, s1]))
  for (let i = 0; i < 5; i++) { await ev(`map.open(${JSON.stringify(other)})`); await settle(200); await ev(`map.open(${JSON.stringify(id)})`); await page.waitForFunction(ready(id)); await settle(200) }
  const lv = await J(`map.scenes.find(s => s._id === ${JSON.stringify(id)}).levels.map(l => l._id)`)
  for (let i = 0; i < 10; i++) { await ev(`map.openLevel(${JSON.stringify(lv[i % lv.length])})`); await settle(150) }
  const s2 = await J(`app.svc().mapContent.stats()`)
  metrics.repeatStats = s2
  check('开图 5 次、切层 10 次：读取线程不新起、GDAL 不初始化、不重新解析', s2.workerStarts === s1.workerStarts && s2.gdalInits === s1.gdalInits && s2.builds === s1.builds, JSON.stringify([s1, s2]))
  const long = await J(`({ ok: window.__longOk, list: window.__long })`)
  metrics.longTasks = long.ok ? { count: long.list.length, maxMs: Math.round(Math.max(0, ...long.list)), totalMs: Math.round(long.list.reduce((a, b) => a + b, 0)) } : '这个浏览器内核不支持长任务接口'
  console.log('指标', JSON.stringify(metrics))

  // 改一个要素再保存：数这次往浏览器数据库写了哪些表
  await ev(`(() => {
    window.__writes = {}
    const wrap = (name) => { const orig = IDBObjectStore.prototype[name]; IDBObjectStore.prototype[name] = function (...a) { const k = this.transaction.db.name + ' / ' + this.name; const w = window.__writes[k] ??= { n: 0, bytes: 0 }; w.n++; try { w.bytes += JSON.stringify(a[0] ?? null)?.length ?? 0 } catch { w.bytes += -1 } return orig.apply(this, a) } }
    for (const n of ['put', 'add', 'delete', 'clear']) wrap(n)
  })()`)
  await ev(`(async () => {
    const l = map.allLayers.find(x => x.scene === ${JSON.stringify(id)} && x.origin?.type === 'source' && x.visible && x.features.length)
    map.setFeatures(l.id, [l.features[0].id], { name: '改过的名字' })
    await camp.flush(); await camp.save()
  })()`)
  await settle(800)
  const writes = await J(`window.__writes`)
  metrics.saveWrites = writes
  console.log('保存写入', JSON.stringify(writes))
  const keys = Object.keys(writes)
  check('保存：原件表（blobs）和读取缓存都没写', !keys.some((k) => / \/ blobs$/.test(k)) && !keys.some((k) => /map-cache|cache/i.test(k.split(' / ')[0])), JSON.stringify(writes))
  check('没有中途出错', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 800))
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, pass, total: results.length, results, metrics }, null, 1))
  console.log(`${engine} 大样本性能：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); await ctx.close(); server.close(); process.exit(pass === results.length ? 0 : 1)
}
