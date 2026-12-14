// P8-F F1 真机验证（TauriTavern，隔离测试库 trpg-f1-probe，不碰正式战役）：
//   只往已安装插件目录里「加」后台线程和 GDAL 文件、探针页与样本，跑完全部删掉，已装插件的其他文件不动。
//   经 tauri-pilot 套接字执行页面脚本；刷新一次宿主页面验证「关掉重开只读缓存」。用法：node tests/e2e/map-sources/f1-host.mjs
import net from 'node:net'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'

const ROOT = path.resolve(import.meta.dirname, '../../..')
const S = path.join(ROOT, 'work/p8-f/f1/samples')
const PLUGIN = path.join(process.env.HOME, 'Library/Application Support/com.tauritavern.client/data/extensions/third-party/tavern-trpg-assistant')
const URLBASE = '/scripts/extensions/third-party/tavern-trpg-assistant/'
const SOCK = '/tmp/tauri-pilot-com.tauritavern.client.sock'

function rpc(method, params = {}, timeout = 300_000) {
  return new Promise((resolve, reject) => {
    const s = net.createConnection(SOCK)
    let buf = ''
    const t = setTimeout(() => { s.destroy(); reject(new Error(`${method} 超时`)) }, timeout)
    s.on('data', (d) => { buf += d; if (buf.endsWith('\n')) { clearTimeout(t); s.end(); const m = JSON.parse(buf); if (m.error) reject(new Error(m.error.message)); else resolve(m.result) } })
    s.on('error', (e) => { clearTimeout(t); reject(e) })
    s.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) + '\n')
  })
}
const evalJs = async (code, timeout) => JSON.parse(await rpc('eval', { script: code }, timeout))
// tauri-pilot 的 eval 10 秒就超时：页面里先起任务、结果放 window.__f1r，再每秒来取
let job = 0
const f1 = async (fn, ...args) => {
  const id = ++job
  await evalJs(`(() => { window.F1_BASE = { worker: '${URLBASE}dist/map-reader-worker.js', samples: '${URLBASE}probe-f1/samples/' }; window.__f1r = window.__f1r || {}; (async () => { if (!window.f1) await import(new URL('${URLBASE}probe-f1/f1-entry.js?' + Date.now(), location.href).href); return await window.f1[${JSON.stringify(fn)}](...${JSON.stringify(args)}) })().then((v) => { window.__f1r[${id}] = { v } }, (e) => { window.__f1r[${id}] = { e: String(e?.message ?? e) } }); return '"started"' })()`)
  for (let i = 0; i < 400; i++) {
    const r = await evalJs(`JSON.stringify((() => { const r = window.__f1r?.[${id}]; if (r) delete window.__f1r[${id}]; return r ?? null })())`)
    if (r) { if (r.e) throw new Error(`${fn}: ${r.e}`); return r.v }
    await new Promise((x) => setTimeout(x, 1000))
  }
  throw new Error(`${fn} 400 秒没做完`)
}
const idle = async () => { for (let i = 0; i < 60; i++) { const r = await evalJs(`JSON.stringify((() => { const c = window.SillyTavern?.getContext?.(); return { ready: !!c, gen: !!(c?.streamingProcessor && !c.streamingProcessor.isFinished) } })())`).catch(() => ({ ready: false })); if (r.ready && !r.gen) return true; await new Promise((x) => setTimeout(x, 2000)) } throw new Error('宿主一直不空闲') }

// —— 放文件（只加，记下来以便删掉）——
const added = []
const put = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); if (fs.existsSync(to)) throw new Error(`已装插件里已有 ${to}，不覆盖`); fs.copyFileSync(from, to); added.push(to) }
const sql = (q) => JSON.parse(execFileSync('python3', ['-I', '-c', `import sqlite3,json,sys;d=sqlite3.connect('file:'+sys.argv[1]+'?mode=ro',uri=True);c=d.execute(sys.argv[2]);print(json.dumps([list(r) for r in c.fetchall()]))`, path.join(S, 'toril/toril_gis_layers.gpkg'), q]).toString())
const want = {
  popIds: sql(`select fid from "core.points_v" where "layer_id" = 'srf_civ_populated_places_pt' order by fid`).map((r) => String(r[0])),
  landIds: sql(`select fid from "core.polygons_v" where "layer_id" = 'srf_nat_land_pg' AND "feature_class" NOT LIKE 'Floating Ice' order by fid`).map((r) => String(r[0])),
  layer7: sql('select layer_id from "core.points_v" where fid=7')[0][0],
}
const uvtt = JSON.parse(fs.readFileSync(path.join(S, 'house/HouseOfRest_UVTT_Day_Lvl1_14x17.dd2vtt'), 'utf8'))
const town = JSON.parse(fs.readFileSync(path.join(S, 'town/Amzarbreach.geojson'), 'utf8'))
const disk = (p) => createHash('sha256').update(fs.readFileSync(path.join(S, p))).digest('hex')
const checks = []
const ok = (name, pass, info = '') => { checks.push({ name, pass: !!pass, info }); console.log(`${pass ? '✔' : '✘'} ${name}${info ? `  ${info}` : ''}`) }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const log = {}
try {
  await idle()
  put(path.join(ROOT, 'dist/map-reader-worker.js'), path.join(PLUGIN, 'dist/map-reader-worker.js'))
  for (const f of ['gdal3WebAssembly.wasm', 'gdal3WebAssembly.data']) put(path.join(ROOT, 'dist/gdal', f), path.join(PLUGIN, 'dist/gdal', f))
  put(path.join(ROOT, 'work/p8-f/f1/f1-entry.js'), path.join(PLUGIN, 'probe-f1/f1-entry.js'))
  for (const p of ['toril/toril_gis.qgs', 'toril/toril_gis_layers.gpkg', 'toril/data/dem_v4.tif', 'house/HouseOfRest_UVTT_Day_Lvl1_14x17.dd2vtt', 'town/Amzarbreach.png', 'town/Amzarbreach.geojson']) put(path.join(S, p), path.join(PLUGIN, 'probe-f1/samples', p))

  log.toril = await f1('importGroup', 'toril', ['toril/toril_gis.qgs', 'toril/toril_gis_layers.gpkg', 'toril/data/dem_v4.tif'])
  if (process.argv.includes('--rebuild-only')) {
    // 只测缓存重建时的界面卡顿：宿主空闲、不刷新酒馆、插件早已开机（没有开机预热）
    log.rebuilds = []
    for (let i = 0; i < 3; i++) {
      await idle()
      await new Promise((x) => setTimeout(x, 5000))
      await f1('dropCache')
      const r = await f1('rebuild', 'toril')
      log.rebuilds.push({ ms: r.ms, mainMaxGapMs: r.mainMaxGapMs })
      console.log(`重建 #${i + 1}：${r.ms}ms，界面最长卡 ${r.mainMaxGapMs}ms`)
    }
    ok('真机 单独复测缓存重建（3 次）', log.rebuilds.length === 3, JSON.stringify(log.rebuilds))
    throw Object.assign(new Error('done'), { done: true })
  }
  log.house = await f1('importGroup', 'house', ['house/HouseOfRest_UVTT_Day_Lvl1_14x17.dd2vtt'])
  log.town = await f1('importGroup', 'town', ['town/Amzarbreach.png', 'town/Amzarbreach.geojson'])
  ok('真机 Toril 首次导入（认领 qgis + 2 个 GDAL）', same(log.toril.claim.sources.map((s) => s.reader).sort(), ['gdal', 'gdal', 'qgis']), `${log.toril.ms}ms，界面最长卡 ${log.toril.mainMaxGapMs}ms，${JSON.stringify(log.toril.builds.map((b) => [b.reader, b.ms]))}`)
  const Q = [{ reader: 'gdal', item: 'core.points_v', id: '7' }, { reader: 'qgis', item: 'Populated Places', offset: 0, limit: 100000 }, { reader: 'qgis', item: 'Land', offset: 0, limit: 100000 }, { reader: 'qgis', item: 'Feature Classes', offset: 0, limit: 1 }]
  const first = await f1('read', 'toril', Q)
  ok('真机 gpkg 按主键取 7 号（layer_id = SQLite）', first.out[0].obj?.value?.properties?.layer_id === want.layer7 && first.out[0].obj?.id === '7')
  ok('真机 QGIS「Populated Places」全部原编号 = SQLite', same(first.out[1].obj?.map((o) => o.id), want.popIds), `${first.out[1].obj?.length}/${want.popIds.length}`)
  ok('真机 QGIS「Land」多行筛选全部原编号 = SQLite', same(first.out[2].obj?.map((o) => o.id), want.landIds), `${first.out[2].obj?.length}/${want.landIds.length}`)
  ok('真机 说明表层能取', first.out[3].obj?.length === 1)
  const h = await f1('raster', 'toril', 5000, 2500)
  ok('真机 高度原值 1219（= geotiff.js 独立读）', h?.[0]?.[0] === 1219)
  const ux = await f1('read', 'house', [{ reader: 'uvtt', item: 'portals', id: '3' }, { reader: 'uvtt', item: 'lights', id: '0' }])
  ok('真机 UVTT 门 3 / 灯 0 原样', same(ux.out[0].obj?.value, uvtt.portals[3]) && same(ux.out[1].obj?.value, uvtt.lights[0]))
  const tx = await f1('read', 'town', [{ reader: 'geojson', item: 'features', offset: 0, limit: 1 }])
  ok('真机 GeoJSON 第一个要素原样', same(tx.out[0].obj?.[0]?.value, town.features[0]))
  const hc = await f1('hashes', 'toril')
  ok('真机 原件哈希 = 磁盘原文件', Object.entries(hc).every(([p, v]) => v === disk(`toril/${p}`)))
  log.stats1 = await f1('stats')
  await f1('close')

  // —— 刷新宿主（= 关掉插件重开）：只读缓存 ——
  await rpc('eval', { script: 'location.reload(); "ok"' }).catch(() => null)
  await new Promise((x) => setTimeout(x, 8000))
  await idle()
  const again = await f1('read', 'toril', Q)
  ok('真机 刷新后同一对象一致，后台线程启动 0 次', same(again.out.map((x) => x.obj), first.out.map((x) => x.obj)) && again.workersStarted === 0, `读 ${again.ms}ms，卡 ${again.mainMaxGapMs}ms`)
  await f1('dropCache')
  const gone = await f1('read', 'toril', Q.slice(0, 1))
  ok('真机 删缓存后明说要重建', !!gone.out[0].missing)
  log.rebuild = await f1('rebuild', 'toril')
  const back = await f1('read', 'toril', Q)
  ok('真机 重建后同一对象一致、原件哈希不变', same(back.out.map((x) => x.obj), first.out.map((x) => x.obj)) && same(await f1('hashes', 'toril'), hc), `重建 ${log.rebuild.ms}ms，卡 ${log.rebuild.mainMaxGapMs}ms`)
  log.cancel = await f1('cancel', 'toril')
  ok('真机 取消无半成品', log.cancel.result === 'cancelled' && !log.cancel.left.build && log.cancel.left.objects === 0, JSON.stringify(log.cancel))
  log.faults = await f1('faults')
  ok('真机 缺依赖列出、坏文件列出', log.faults.missing.problems.some((p) => /缺依赖文件/.test(p)) && log.faults.broken.unread.includes('broken.gpkg'))
} catch (e) { if (!e.done) throw e } finally {
  await f1('cleanup').catch((e) => console.log('清理测试库失败', e.message))
  await evalJs('JSON.stringify(delete window.f1 && delete window.F1_BASE && delete window.__f1r)').catch(() => null)
  for (const f of added.reverse()) fs.rmSync(f)
  for (const d of [path.join(PLUGIN, 'probe-f1/samples/toril/data'), path.join(PLUGIN, 'probe-f1/samples/toril'), path.join(PLUGIN, 'probe-f1/samples/house'), path.join(PLUGIN, 'probe-f1/samples/town'), path.join(PLUGIN, 'probe-f1/samples'), path.join(PLUGIN, 'probe-f1'), path.join(PLUGIN, 'dist/gdal')]) if (fs.existsSync(d)) fs.rmdirSync(d)
  fs.writeFileSync(path.join(ROOT, 'work/p8-f/f1/f1-host-report.json'), JSON.stringify({ log, checks }, null, 1))
}
const bad = checks.filter((c) => !c.pass)
console.log(bad.length ? `✘ ${bad.length} 项没过` : `真机 ALL PASS ${checks.length}`)
