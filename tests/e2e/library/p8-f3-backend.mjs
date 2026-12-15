// P8-F F3 后端接线（Chrome / WebKit，真实插件构建 + 结算小窗，隔离的测试资料目录，不碰任何真实存档）：
//   单一入口分析 → 逐层状态 → 落地（图片底图 + 配准、KML 数据、没有读取器的文件照存）→ 统一视图（名称字段、空间设置）
//   → 统一写入（改属性 / 删 / 撤销 / 改形状 / 恢复原位）只记修改 → 刷新重开：读取缓存直接用（GDAL 初始化 0、建缓存 0），修改还在
//   → 连续开图 / 切图层不重复起后台线程 → 保存战役不重写原件和缓存 → UVTT / FVTT 场景 + 日志 + 冒险
//   → 收进地图库后两个战役共用读取缓存、修改互不相干 → 地图包导出再导入：原件哈希、依赖、修改一致。
// 样本：work/p8-f/f1/samples、work/p8-f/f2/samples（F1 / F2 生成，不进仓库）。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-f3-backend.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-f/f3`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const F2 = '/work/p8-f/f2/samples/', F1 = '/work/p8-f/f1/samples/'
const sha = async (p) => createHash('sha256').update(await readFile(`${root}${p.slice(1)}`)).digest('hex')
// FVTT 日志 / 冒险（Foundry 官方文档结构，现场写的小样本）
const JOURNAL = { _id: 'jrnF300000000000', name: '城中传闻', pages: [{ _id: 'pgF3000000000000', name: '传闻一', type: 'text', text: { content: '<p>码头有怪事</p>', format: 1 } }], folder: null, flags: {}, ownership: { default: 0 } }
const ADVENTURE = {
  _id: 'advF300000000000', name: '测试冒险', caption: '小冒险', description: '<p>说明</p>', img: null,
  scenes: [{ _id: 'scnF300000000000', name: '冒险的洞', width: 1000, height: 800, grid: { size: 100 }, levels: [{ _id: 'lvlF300000000000', name: '洞底', background: { src: 'worlds/x/cave.webp' } }], walls: [{ _id: 'walF300000000000', c: [0, 0, 100, 0] }] }],
  journal: [{ _id: 'jrnF300000000000', name: '冒险日志', pages: [{ _id: 'pgF3000000000000', name: '开场', type: 'text', text: { content: '<p>开场</p>', format: 1 } }], folder: null, flags: {} }],
  actors: [{ _id: 'actF300000000000', name: '兽人', type: 'npc' }], items: [], tables: [], macros: [], cards: [], playlists: [], combats: [], folders: [],
}
await writeFile(`${out}/journal.json`, JSON.stringify(JOURNAL))
await writeFile(`${out}/adventure.json`, JSON.stringify(ADVENTURE))
await writeFile(`${out}/notes.xyz`, 'not a map format')
// 导入地图树（12-15）：冒险两个场景（调成上下级）；另一份冒险第二个场景的底图是存不进图片表的类型（落地中途出错，测整段退回）
// 城堡场景里放一个 FVTT 地图笔记标记（Note.entryId → 冒险里的日志）：导进来以后要还能指到那篇笔记
const ADV2 = { ...ADVENTURE, _id: 'advF300000000002', name: '两层冒险', actors: [],
  journal: [{ _id: 'jrnF300000000021', name: '城堡守卫', pages: [{ _id: 'pgF3000000000021', name: '守卫', type: 'text', text: { content: '<p>两名守卫</p>', format: 1 } }], folder: null, flags: {} }],
  scenes: [
  { _id: 'scnF300000000021', name: '城堡', width: 1000, height: 800, grid: { size: 100 }, levels: [{ _id: 'lvlF300000000021', name: '大厅' }, { _id: 'lvlF300000000022', name: '塔顶' }], notes: [{ _id: 'notF300000000021', entryId: 'jrnF300000000021', x: 300, y: 200 }] },
  { _id: 'scnF300000000022', name: '城堡地牢', width: 500, height: 400, grid: { size: 100 }, levels: [{ _id: 'lvlF300000000023', name: '牢房' }] },
] }
const BAD = { ...ADVENTURE, _id: 'advF300000000003', name: '坏冒险', journal: [], actors: [], scenes: [
  { _id: 'scnF300000000031', name: '好场景', width: 100, height: 100, grid: { size: 100 }, levels: [{ _id: 'lvlF300000000031', name: '一层' }] },
  { _id: 'scnF300000000032', name: '坏场景', width: 100, height: 100, grid: { size: 100 }, levels: [{ _id: 'lvlF300000000032', name: '一层', background: { src: 'worlds/x/odd.notimage' } }] },
] }
await writeFile(`${out}/adventure2.json`, JSON.stringify(ADV2))
// 日志编号和已导入的撞了（同 ADV2 的日志编号）：落地换新编号，场景里的地图笔记标记要跟着改指
const ADV3 = { ...ADVENTURE, _id: 'advF300000000004', name: '撞号冒险', actors: [],
  journal: [{ _id: 'jrnF300000000021', name: '撞号日志', pages: [{ _id: 'pgF3000000000041', name: '页', type: 'text', text: { content: '<p>另一篇</p>', format: 1 } }], folder: null, flags: {} }],
  scenes: [{ _id: 'scnF300000000041', name: '撞号场景', width: 100, height: 100, grid: { size: 100 }, levels: [{ _id: 'lvlF300000000041', name: '一层' }], notes: [{ _id: 'notF300000000041', entryId: 'jrnF300000000021', x: 10, y: 10 }] }] }
await writeFile(`${out}/adventure3.json`, JSON.stringify(ADV3))
await writeFile(`${out}/bad-adventure.json`, JSON.stringify(BAD))
await writeFile(`${out}/odd.notimage`, 'xx')
// 每次跑都不一样的内容：保证是「这一批新存」的原件（用来验没分配就清掉）
const RUN = `${Date.now()}-${Math.random()}`
await writeFile(`${out}/loose-a.xyz`, `loose a ${RUN}`)
await writeFile(`${out}/loose-b.xyz`, `loose b ${RUN}`)
await writeFile(`${out}/journal-run.json`, JSON.stringify([{ ...JOURNAL, _id: 'jrnF300000000009', name: `只有日志 ${RUN}` }]))

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-f3-backend'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(120_000)
const pageErrors = []
page.on('requestfailed', r => console.warn('请求失败', r.url().slice(0, 150), r.failure()?.errorText))
page.on('pageerror', e => console.warn('页面异常', e.stack?.slice(0, 500)))
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
const settle = (ms = 400) => page.waitForTimeout(ms)
const fetchAll = (paths) => `Promise.all(${JSON.stringify(paths)}.map(async ([path, at]) => ({ path, file: await (await fetch(at)).arrayBuffer() })))`
/** 等新来源的子层读出来（打开图后按需读）。 */
/** 自动解析 → 落地，交回第一张图。 */
const place = (a, target) => `(async () => (await map.placePlan(${a}, map.autoPlan(${a}, ${target}))).first)()`
const waitLayers = (scene, n) => page.waitForFunction(`(${pinia})._s.get('map').allLayers.filter(l => l.origin?.type === 'source' && l.scene === ${JSON.stringify(scene)}).length >= ${n}`, null, { timeout: 120_000 })

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'F3 后端', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(600)

  // ───── 1 单一入口：分析 ─────
  const set1 = [['geo/geo.png', `${F2}geopng/geo.png`], ['geo/geo.wld', `${F2}geopng/geo.wld`], ['geo/geo.png.aux.xml', `${F2}geopng/geo.png.aux.xml`], ['places.kml', `${F2}kml/places.kml`], ['notes.xyz', '/work/p8-f/f3/notes.xyz']]
  const a1 = await J(`(async () => { const a = await map.analyzeFiles(await ${fetchAll(set1)}); window.__a1 = a; return { files: a.files.map(f => [f.path, f.hash]), states: a.states.map(s => ({ name: s.name, reader: s.reader, saved: s.saved.ok, read: s.read.ok, reason: s.read.reason, items: s.items.map(i => ({ key: i.key, family: i.family, count: i.count, display: i.display.ok })) })) } })()`)
  const want = Object.fromEntries(await Promise.all(set1.map(async ([p, at]) => [p, await sha(at)])))
  check('原件全部进资产库、哈希 = 磁盘原文件（5 个，含没有读取器的）', a1.files.length === 5 && a1.files.every(([p, h]) => want[p] === h), JSON.stringify(a1.files))
  const st = (n) => a1.states.find((s) => s.name === n)
  check('图片：已保存 / 已读取 / 可显示（当底图）；配准文件由 GDAL 认成它的依赖，不单独成来源', st('geo.png')?.read && st('geo.png').items[0]?.display && !a1.states.some((s) => s.name === 'geo.wld'), JSON.stringify(a1.states))
  check('KML：已读取，35 个 Placemark，可显示', st('places.kml')?.read && st('places.kml').items[0]?.count === 35 && st('places.kml').items[0]?.display, JSON.stringify(st('places.kml')))
  check('没有读取器的文件：已保存，读取失败如实写', st('notes.xyz')?.saved && !st('notes.xyz').read && /没有能读/.test(st('notes.xyz').reason ?? ''), JSON.stringify(st('notes.xyz')))

  // ───── 2 落地：新建一张图 ─────
  const r1 = await J(`map.placePlan(window.__a1, map.autoPlan(window.__a1, { mode: 'new', atlas: { name: 'F3 集' }, parent: null, name: 'F3 地理图' }))`)
  const scene1 = r1.first, AT = Object.values(r1.atlases)[0]
  // 放到当前空间第一个地图集（后面会换到另一个战役，那边的地图集不是 AT）
  const target = (name) => `({ mode: 'new', atlas: map.atlasList[0] ? { id: map.atlasList[0]._id } : { name: '默认地图集' }, parent: null, name: ${JSON.stringify(name)} })`
  void AT
  await ev('camp.flush()')
  await waitLayers(scene1, 1)
  const s1 = await J(`(() => { const s = map.scenes.find(x => x._id === ${JSON.stringify(scene1)}); const lv = s.levels[0]; const src = map.mapSources; return { name: s.name, bg: lv.background?.src, georef: lv.flags?.['trpg-assistant']?.georef ?? null, sources: src.map(x => ({ reader: x.reader, uses: x.uses, files: x.files.map(f => f.hash) })) } })()`)
  check('建出「F3 地图」：底图 = 原件资产地址；配准来自 GDAL 读的 world file', s1.bg === `trpg-asset/${want['geo/geo.png']}.png` && s1.georef?.a === 0.036 && s1.georef?.f === 7.2, JSON.stringify(s1))
  check('来源记录：图片（底图用途）、KML（数据用途）、没有读取器的文件（数据用途，原件随存档走）', s1.sources.length === 3 && s1.sources.find((x) => x.reader === 'image')?.uses[0]?.as === 'base' && s1.sources.find((x) => x.reader === 'kml')?.uses[0]?.as === 'data' && s1.sources.some((x) => x.reader === 'none'), JSON.stringify(s1.sources))
  const L = await J(`(() => { const l = map.allLayers.find(l => l.origin?.type === 'source'); return { id: l.id, kind: l.kind ?? null, space: l.space, name: l.fields.name ?? null, n: l.features.length, spatial: l.spatial, first: l.features[0].id, firstName: l.features[0].properties.name } })()`)
  check('统一视图：KML 子层没有业务种类、坐标是数据自己的；名称字段 = 格式定义的 <name>', L.kind === null && L.space === 'lnglat' && L.name === 'name' && L.n === 35, JSON.stringify(L))
  check('空间设置默认：参与附近、不参与位置链', L.spatial.nearby === true && L.spatial.chain === false)
  const drawn = await J(`({ m: map.featureItems.markers.filter(m => m.layerId === ${JSON.stringify(L.id)}).length, near: map.layerDraw(map.allLayers.find(l => l.id === ${JSON.stringify(L.id)})).state })`)
  check('画布能画：35 个点（经底图配准换成像素）', drawn.m === 35 && drawn.near === 'ok', JSON.stringify(drawn))

  // ───── 3 统一写入：只记修改 ─────
  const key = `${L.id}/${L.first}`
  await ev(`map.setFeatures(${JSON.stringify(L.id)}, [${JSON.stringify(L.first)}], { 跑团备注: '这里有间旅店' })`)
  await ev(`map.deleteFeatureAt(${JSON.stringify(key)})`)
  check('删要素：图上少一个', (await ev(`map.allLayers.find(l => l.id === ${JSON.stringify(L.id)}).features.length`)) === 34)
  await ev('map.undoDraw()')
  check('撤销删除：回来了，属性修改还在', (await ev(`map.featureAt(${JSON.stringify(key)})?.feature.properties['跑团备注']`)) === '这里有间旅店')
  await ev(`map.reshapeFeature(${JSON.stringify(key)}, { type: 'Point', coordinates: [1, 2] })`)
  check('改形状：标成改过（[恢复原位] 出现）', await ev(`map.featureMoved(${JSON.stringify(key)})`))
  await ev(`map.restoreFeatureAt(${JSON.stringify(key)})`)
  check('恢复原位：形状回到原件的', !(await ev(`map.featureMoved(${JSON.stringify(key)})`)))
  await ev(`map.setSpatial([${JSON.stringify(L.id)}], { chain: true, name: 'name' })`)
  await ev('camp.flush()')
  const stored = await J(`(() => { const s = camp.workspace.data.map.sources.find(x => x.reader === 'kml'); return { edits: s.edits, view: s.uses.find(u => u.as === 'data').view } })()`)
  check('存档里只多了这条修改（属性差别）和子层设置，原件表没变', Object.keys(stored.edits ?? {}).length === 1 && JSON.stringify(Object.values(stored.edits)[0]) === JSON.stringify({ properties: { 跑团备注: '这里有间旅店' } }) && stored.view.placemarks?.chain === true, JSON.stringify(stored))
  const report = await J(`(async () => {
    const c = await map.campaignCounts(${JSON.stringify(scene1)})
    const bytes = await map.exportOriginals(map.mapSources.filter(s=>s.reader==='kml').map(s=>s.id))
    return { n:c.features, size:c.bytes, zip:Array.from(bytes) }
  })()`)
  const entries = (await import('fflate')).unzipSync(Uint8Array.from(report.zip))
  check('统计与原件 ZIP 解包校验', report.n === 35 && report.size > 0 && Object.keys(entries).length === 1 && createHash('sha256').update(Object.values(entries)[0]).digest('hex') === want['places.kml'], JSON.stringify({ n: report.n, size: report.size, files: Object.keys(entries) }))
  await ev(`map.removeLayer(${JSON.stringify(L.id)})`)
  check('移除后有恢复记录', await ev(`map.removedLayers.some(l=>l.id===${JSON.stringify(L.id)})`))
  await ev(`map.restoreLayer(${JSON.stringify(L.id)})`)
  await ev('camp.flush()')
  const stat1 = await J('app.svc().mapContent.stats()')

  // ───── 4 刷新重开：读取缓存直接用 ─────
  const blobsBefore = await ev('app.svc().db.blobs.count()')
  // 切层后先等存档写入及页面资源加载结束，避免刷新主动截断请求。
  await ev('camp.flush()')
  await page.waitForLoadState('networkidle')
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(500)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click()
  await ev(`map.open(${JSON.stringify(scene1)})`)
  await waitLayers(scene1, 1)
  check('重开：修改还在', (await ev(`map.featureAt(${JSON.stringify(key)})?.feature.properties['跑团备注']`)) === '这里有间旅店')
  for (let i = 0; i < 5; i++) { await ev(`map.open(map.scenes.find(s => s._id !== ${JSON.stringify(scene1)})?._id ?? ${JSON.stringify(scene1)})`); await ev(`map.open(${JSON.stringify(scene1)})`) }
  for (let i = 0; i < 10; i++) await ev(`map.setHidden(${i % 2 ? '[]' : JSON.stringify([L.id])})`)
  const stat2 = await J('app.svc().mapContent.stats()')
  check('重开后 5 次开图、10 次切图层：没起后台线程、GDAL 初始化 0、建缓存 0（读取缓存直接用）', stat2.workerStarts === 0 && stat2.gdalInits === 0 && stat2.builds === 0, JSON.stringify({ stat1, stat2 }))

  // ───── 4b 缓存被清掉：普通打开不偷偷重建，写明要重新读取；用户点了才从原件建 ─────
  await ev(`(async () => { const dbs = await indexedDB.databases(); const n = dbs.map(d => d.name).find(x => x.endsWith('-map-cache')); await new Promise((ok, no) => { const r = indexedDB.open(n); r.onsuccess = () => { const db = r.result; const tx = db.transaction(['builds', 'objects', 'lists'], 'readwrite'); for (const t of ['builds', 'objects', 'lists']) tx.objectStore(t).clear(); tx.oncomplete = () => { db.close(); ok() }; tx.onerror = () => no(tx.error) } }) })()`)
  // 切层后先等存档写入及页面资源加载结束，避免刷新主动截断请求。
  await ev('camp.flush()')
  await page.waitForLoadState('networkidle')
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(500)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click()
  await ev(`map.open(${JSON.stringify(scene1)})`)
  await page.waitForFunction(`[...(${pinia})._s.get('map').sourceErrors.values()].some(e => e.needsBuild)`, null, { timeout: 60_000 })
  const nb = await J(`({ errs: [...map.sourceErrors.values()], stats: await app.svc().mapContent.stats(), layers: map.allLayers.filter(l => l.origin?.type === 'source').length })`)
  check('缓存被清掉：打开地图不重建（没起后台线程），写明「要从原件重新读取」', nb.stats.workerStarts === 0 && nb.layers === 0 && nb.errs.some((e) => e.needsBuild && /重建|重新/.test(e.message)), JSON.stringify(nb))
  await ev(`map.rebuildSource(map.mapSources.find(x => x.reader === 'kml').id)`)
  await waitLayers(scene1, 1)
  check('点「重新读取」：从原件重建，修改还在', (await ev(`map.featureAt(${JSON.stringify(key)})?.feature.properties['跑团备注']`)) === '这里有间旅店' && (await J('app.svc().mapContent.stats()')).builds >= 1)

  // ───── 5 保存战役：不重写原件和缓存 ─────
  const statB = await J('app.svc().mapContent.stats()')
  const cacheRows = await ev(`(async () => { const { MapCacheDatabase, cacheDbName } = { MapCacheDatabase: null, cacheDbName: null }; const dbs = await indexedDB.databases(); return dbs.map(d => d.name).filter(n => n.endsWith('-map-cache')).length })()`)
  await ev('(async () => { await camp.flush(); await camp.save() })()')
  const blobsAfter = await ev('app.svc().db.blobs.count()')
  const stat3 = await J('app.svc().mapContent.stats()')
  check('保存战役：资产库条数不变、没有重建缓存', blobsAfter === blobsBefore && stat3.builds === statB.builds && cacheRows === 1, JSON.stringify({ blobsBefore, blobsAfter, stat3, statB, cacheRows }))

  // ───── 6 VTT：UVTT、FVTT 场景、日志、冒险 ─────
  const set2 = [['HouseOfRest_UVTT_Day_Lvl1_14x17.dd2vtt', `${F1}house/HouseOfRest_UVTT_Day_Lvl1_14x17.dd2vtt`]]
  const a2 = await J(`(async () => { const a = await map.analyzeFiles(await ${fetchAll(set2)}); window.__a2 = a; return a.states.map(s => ({ reader: s.reader, read: s.read.ok })) })()`)
  const scene2 = await ev(place('window.__a2', target('')))
  await ev('camp.flush()')
  const u = await J(`(() => { const s = map.scenes.find(x => x._id === ${JSON.stringify(scene2)}); const src = map.mapSources.find(x => x.reader === 'uvtt'); return { doors: s.walls.filter(w => w.door > 0).length, walls: (s.walls ?? []).length, lights: (s.lights ?? []).length, levels: s.levels.length, bg: s.levels[0].background?.src ?? null, uses: src?.uses, hash: src?.files[0]?.hash } })()`)
  check('UVTT：建出官方场景（墙 / 门 / 灯），原件作为来源挂在这张图（底图 + 数据），原件哈希一致', a2[0]?.read && u.doors > 0 && u.walls > 0 && u.lights > 0 && !!u.bg && u.uses?.length === 2 && u.hash === await sha(set2[0][1]), JSON.stringify(u))
  const notesBefore = await ev('map.notes.length')
  const set3 = [['journal.json', '/work/p8-f/f3/journal.json'], ['adventure.json', '/work/p8-f/f3/adventure.json'], ['scene.json', `${F2}fvtt/scene.json`]]
  const a3 = await J(`(async () => { const a = await map.analyzeFiles(await ${fetchAll(set3)}); window.__a3 = a; return a.states.map(s => ({ name: s.name, reader: s.reader, read: s.read.ok, items: s.items.map(i => i.key + ':' + i.kind) })) })()`)
  check('FVTT 日志 / 冒险 / 场景都认成 FVTT 文档，冒险每个集合各一项', a3.every((s) => s.reader === 'fvtt' && s.read) && a3.find((s) => s.name === 'adventure.json')?.items.includes('actors:Actor'), JSON.stringify(a3))
  const scenesBefore = await ev('map.scenes.length')
  // 计划不对：确认前就拒绝，一点都不写
  const mapBefore = await ev('JSON.stringify(camp.workspace.data.map)')
  const refused = await ev(`(async () => { const plan = map.autoPlan(window.__a3, ${target('')}); plan.maps[0].parent = { key: plan.maps[0].key }; try { await map.placePlan(window.__a3, plan); return 'no error' } catch (e) { return e.message } })()`)
  check('计划有问题（上级是自己）：确认前拒绝，地图段一字不动', /导入计划有问题/.test(refused) && (await ev('JSON.stringify(camp.workspace.data.map)')) === mapBefore, refused)
  // 落地中途出错：新地图集、第一张场景都建了，第二张场景的底图存不进图片表 → 地图段整个退回（含新建的地图集）
  const failed = await ev(`(async () => { const a = await map.analyzeFiles(await ${fetchAll([['bad-adventure.json', '/work/p8-f/f3/bad-adventure.json'], ['odd.notimage', '/work/p8-f/f3/odd.notimage']])}); window.__bad = a; try { await map.placePlan(a, map.autoPlan(a, { mode: 'new', atlas: { name: '会退回的集' }, parent: null, name: '' })); return 'no error' } catch (e) { return e.message } })()`)
  await ev('camp.flush()')
  const mapAfter = await ev('JSON.stringify(camp.workspace.data.map)')
  check('落地中途出错：地图段原样退回（没有新地图集、半成品场景、来源），报错写明', /导入没完成/.test(failed) && mapAfter === mapBefore && (await ev('map.scenes.length')) === scenesBefore && !(await ev(`map.atlasList.some(a => a.name === '会退回的集')`)), failed)
  check('坏冒险：场景引用的底图被认成 FVTT 来源的依赖（不单独成一条图片来源）', await ev(`window.__bad.docs.length === 1 && window.__bad.docs[0].deps.includes('odd.notimage')`))
  await ev('map.discardAnalysis(window.__bad)')
  await ev(place('window.__a3', target('')))
  await ev('camp.flush()')
  const v = await J(`({ scenes: map.scenes.length, before: ${scenesBefore}, list: map.scenes.map(s => s.name), cave: !!map.scenes.find(s => s.name === '冒险的洞'), notes: map.notes.length, names: map.notes.map(n => n.name) })`)
  check('冒险里的场景 + 单独的场景导出 → 官方场景；日志 + 冒险里的日志 → 笔记库', v.scenes === scenesBefore + 2 && v.cave && v.notes === notesBefore + 2 && v.names.includes('城中传闻') && v.names.includes('冒险日志'), JSON.stringify(v))

  // ───── 7 地图库：两个战役共用读取缓存，修改互不相干 ─────
  const refs = await J(`map.adoptIntoLibrary([${JSON.stringify(scene1)}], 'F3 版').then(r => r)`)
  await ev('camp.flush()')
  const v1 = await ev(`camp.workspace.data.map.refs.find(r => r.map === ${JSON.stringify(scene1)})?.version`)
  await ev(`map.open(${JSON.stringify(scene1)})`); await waitLayers(scene1, 1)
  const ad = await J(`({ note: map.featureAt(${JSON.stringify(key)})?.feature.properties['跑团备注'] ?? null, src: map.mapSources.length, stored: (camp.workspace.data.map.sources ?? []).length, layers: map.allLayers.filter(l => l.origin?.type === 'source').map(l => l.id) })`)
  check('收进地图库：本战役改成引用，来源跟着底本走（修改还在）', !!v1 && ad.note === '这里有间旅店', JSON.stringify({ refs, ad }))
  const buildsBefore = (await J('app.svc().mapContent.stats()')).builds
  const other = await J(`(async () => {
    const svc = app.svc().campaign
    const o = { ownerKey: 'char:F3另一张卡.png', ownerLabel: 'F3另一张卡' }
    await app.svc().backend.starter.startCampaign({ ...o, ruleId: 'dnd5e2014', name: '另一个战役', codeSet: 'cn' })
    await svc.updateData(o.ownerKey, d => ({ ...d, map: { refs: [{ map: ${JSON.stringify(scene1)}, version: ${JSON.stringify(v1)}, name: 'F3 地理图' }], folders: [], positions: [], groups: [] } }))
    const r = await svc.branch(o.ownerKey, '另一个战役用这张图')
    return r.save.id
  })()`)
  await ev(`(async () => { map.setFeatures(${JSON.stringify(L.id)}, [${JSON.stringify(L.first)}], { 跑团备注: '只在第一个战役' }); await camp.flush(); await camp.save() })()`)
  await ev(`camp.load(${JSON.stringify(other)}, { skipAutoSave: true })`); await settle(800)
  await ev(`map.open(${JSON.stringify(scene1)})`)
  await waitLayers(scene1, 1)
  const b = await J(`({ note: map.featureAt(${JSON.stringify(key)})?.feature.properties['跑团备注'] ?? null, stats: await app.svc().mapContent.stats() })`)
  check('另一个战役：看到底本里的修改（收进库时就有的），看不到第一个战役之后的修改；读取缓存共用（没重建）', b.note === '这里有间旅店' && b.stats.builds === buildsBefore, JSON.stringify({ b, buildsBefore }))

  // ───── 8 地图包导出再导入：原件哈希、依赖、修改一致 ─────
  const pack = await J(`(async () => {
    const bytes = await map.exportMaps([${JSON.stringify(scene1)}], false)
    const data = await map.incoming(new File([bytes], 'f3.trpgsave'))
    const src = data.block.sources ?? []
    return { size: bytes.length, sources: src.map(s => ({ reader: s.reader, files: s.files.map(f => f.hash), edits: s.edits ?? null })), images: [...data.images.keys()] }
  })()`)
  const allHashes = s1.sources.flatMap((x) => x.files)
  check('地图包：来源记录、原件（全部哈希都在包里，GIS 原件不被当图片拒收）、修改都带上', pack.sources.length === 3 && allHashes.every((h) => pack.images.includes(h)) && pack.sources.find((s) => s.reader === 'kml')?.edits !== null, JSON.stringify(pack).slice(0, 600))

  // ───── 9 大样本：Toril QGIS 工程 + GeoPackage（只有数据 → 空白画布按数据范围）、16 位高度图、glb ─────
  const set4 = [['toril/toril_gis.qgs', `${F1}toril/toril_gis.qgs`], ['toril/toril_gis_layers.gpkg', `${F1}toril/toril_gis_layers.gpkg`]]
  const a4 = await J(`(async () => { const a = await map.analyzeFiles(await ${fetchAll(set4)}); window.__a4 = a; return a.states.map(s => ({ name: s.name, reader: s.reader, read: s.read.ok, n: s.items.length, shown: s.items.filter(i => i.display.ok).length })) })()`)
  const q = a4.find((x) => x.reader === 'qgis')
  check('Toril：QGIS 工程 44 层读出，GeoPackage 当工程的依赖', q?.read && q.n === 44 && a4.some((x) => x.reader === 'gdal' && x.read), JSON.stringify(a4))
  const scene4 = await ev(place('window.__a4', target('Toril')))
  await ev('camp.flush()')
  await waitLayers(scene4, 10)
  const t = await J(`(() => { const ls = map.allLayers.filter(l => l.scene === ${JSON.stringify(scene4)}); const s = map.scenes.find(x => x._id === ${JSON.stringify(scene4)}); return { layers: ls.length, dup: ls.filter(l => l.source?.kind === 'gdal').length, georef: !!s.levels[0].flags?.['trpg-assistant']?.georef, drawn: map.featureItems.regions.length + map.featureItems.streets.length + map.featureItems.markers.length } })()`)
  check('Toril 落地：只有数据 → 空白画布按数据范围配准，工程图层能画；依赖文件不重复出一份图层', t.georef && t.layers > 10 && t.dup === 0 && t.drawn > 0, JSON.stringify(t))
  const groups = await J(`map.allLayers.filter(l=>l.scene===${JSON.stringify(scene4)}).map(l=>l.meta)`)
  check('工程分组与互斥关系', groups.some(m=>m.group?.length && m.exclusive && Number.isInteger(m.order)))
  const lazy = await J(`(() => { const ls = map.allLayers.filter(l => l.scene === ${JSON.stringify(scene4)}); return { hiddenLoaded: ls.filter(l => !l.visible && !l.spatial.chain && !l.spatial.nearby && !l.pending).length, shownPending: ls.filter(l => l.visible && l.pending).length, hidden: ls.filter(l => !l.visible).length } })()`)
  check('只读要画的：作者工程里没勾的层不读对象（只出图层），显示着的都读出来了', lazy.hidden > 0 && lazy.hiddenLoaded === 0 && lazy.shownPending === 0, JSON.stringify(lazy))
  const set5 = [['height.png', `${F2}height/${(await import('node:fs')).readdirSync(`${root}work/p8-f/f2/samples/height`).find((n) => n.endsWith('.png'))}`], ['map.glb', `${F2}model/map.glb`]]
  const a5 = await J(`(async () => { const a = await map.analyzeFiles(await ${fetchAll(set5)}); return a.states.map(s => ({ reader: s.reader, read: s.read.ok, items: s.items.map(i => ({ display: i.display.ok, reason: i.display.reason ?? '' })) })) })()`)
  const glb = a5.find((x) => x.reader === 'gltf')
  check('glb：已保存、已读取，暂不显示如实写原因；16 位高度图按图片读出', glb?.read && glb.items.length && glb.items.every((i) => !i.display && /暂|不画/.test(i.reason)) && a5.find((x) => x.reader === 'image')?.read, JSON.stringify(a5))
  const multi = await J(`(async () => {
    const a = await map.analyzeFiles(await ${fetchAll([['first.png',set1[0][1]],['second.png',set1[0][1]]])})
    const count = map.scenes.length
    await map.placePlan(a, map.autoPlan(a, ${target('')}))
    return map.scenes.length-count
  })()`)
  check('自动解析：两张没写明关系的图片 = 两张图（不合并）', multi === 2)

  // ───── 10 导入地图树（12-15）：同批新建地图集、三级上下级、新图的两层各挂各的数据 ─────
  const set6 = [['day.png', set1[0][1]], ['night.png', `${F1}town/Amzarbreach.png`], ['places.kml', `${F2}kml/places.kml`], ['town.geojson', `${F1}town/Amzarbreach.geojson`], ['loose-a.xyz', '/work/p8-f/f3/loose-a.xyz']]
  const tree = await J(`(async () => {
    const a = await map.analyzeFiles(await ${fetchAll(set6)}); window.__a6 = a
    const id = (n) => a.docs.find(d => d.name === n).id
    const plan = { atlases: [{ key: 'TMP-A', name: '深水城套图' }],
      maps: [{ key: 'TMP-1', name: '深水城', atlas: { key: 'TMP-A' }, parent: null }, { key: 'TMP-2', name: '呵欠门旅店', atlas: { key: 'TMP-A' }, parent: { key: 'TMP-1' } }, { key: 'TMP-3', name: '地下室', atlas: { key: 'TMP-A' }, parent: { key: 'TMP-2' } }],
      levels: [{ key: 'TMP-L0', map: { key: 'TMP-1' }, name: '全城', base: id('day.png') }, { key: 'TMP-D', map: { key: 'TMP-2' }, name: '白天', base: id('day.png') }, { key: 'TMP-N', map: { key: 'TMP-2' }, name: '夜晚', base: id('night.png') }],
      puts: [{ source: id('places.kml'), as: 'data', map: { key: 'TMP-2' }, level: { key: 'TMP-D' } }, { source: id('town.geojson'), as: 'data', map: { key: 'TMP-3' }, level: null }] }
    const view = map.planView(a, plan)
    const pending = view.atlases.find(x => x.pending)
    const r = await map.placePlan(a, plan)
    return { r, unplaced: view.unplaced.map(s => a.docs.find(d => d.id === s).name), problems: view.problems, previewTree: pending.tree.map(n => [n.item.name, n.children.map(c => [c.item.name, c.item.levels.map(l => [l.name, l.data.length]), c.children.map(g => g.item.name)])]) }
  })()`)
  check('预览：右边是一棵三级树，白天层挂着 KML；左边 loose-a.xyz 没分配', JSON.stringify(tree.previewTree) === JSON.stringify([['深水城', [['呵欠门旅店', [['白天', 1], ['夜晚', 0]], ['地下室']]]]]) && JSON.stringify(tree.unplaced) === '["loose-a.xyz"]' && !tree.problems.length, JSON.stringify(tree))
  await ev('camp.flush()')
  const built = await J(`(() => {
    const r = ${JSON.stringify(tree.r)}
    const s = (k) => map.scenes.find(x => x._id === r.maps[k])
    const par = (k) => s(k).flags['trpg-assistant'].parent ?? null
    const src = (n) => map.mapSources.find(x => x.name === n && x.batch === window.__a6.batch)
    const atlas = map.atlasList.find(a => a._id === r.atlases['TMP-A'])
    return { atlas: atlas?.name, sameAtlas: ['TMP-1','TMP-2','TMP-3'].every(k => s(k).folder === atlas?._id), p2: par('TMP-2') === r.maps['TMP-1'], p3: par('TMP-3') === r.maps['TMP-2'], levels: s('TMP-2').levels.map(l => l.name),
      kml: src('places.kml')?.uses, geo: src('town.geojson')?.uses, day: r.levels['TMP-D'], loose: !!src('loose-a.xyz'), dropped: r.dropped.length, leaked: JSON.stringify(camp.workspace.data.map).includes('TMP-') }
  })()`)
  check('写进存档：新地图集、三级上下级、旅店两层（白天 / 夜晚）', built.atlas === '深水城套图' && built.sameAtlas && built.p2 && built.p3 && JSON.stringify(built.levels) === '["白天","夜晚"]', JSON.stringify(built))
  check('数据归属：KML 只挂白天层，GeoJSON 挂整张地下室；临时编号没落进存档', JSON.stringify(built.kml) === JSON.stringify([{ as: 'data', scene: tree.r.maps['TMP-2'], level: built.day }]) && JSON.stringify(built.geo) === JSON.stringify([{ as: 'data', scene: tree.r.maps['TMP-3'] }]) && !built.leaked, JSON.stringify(built))
  const looseHash = await ev(`window.__a6.files.find(f => f.path === 'loose-a.xyz').hash`)
  check('没分配的 loose-a.xyz：不写来源记录，这批新存的原件字节清掉', !built.loose && built.dropped === 1 && !(await ev(`app.svc().db.blobs.get(${JSON.stringify(looseHash)}).then(b => !!b)`)), JSON.stringify(built))
  // FVTT 冒险两个场景：调成上下级；数据挂到场景自带的层级
  const adv = await J(`(async () => {
    const a = await map.analyzeFiles(await ${fetchAll([['adventure2.json', '/work/p8-f/f3/adventure2.json'], ['pts.geojson', `${F1}town/Amzarbreach.geojson`]])})
    const plan = map.autoPlan(a, ${target('')})
    const [castle, dungeon] = plan.maps
    dungeon.parent = { key: castle.key }
    plan.levels.push({ key: 'TMP-TOP', map: { key: castle.key }, name: '塔顶', native: 'lvlF300000000022' })
    const geo = a.docs.find(d => d.reader === 'geojson').id
    plan.puts = plan.puts.filter(p => p.source !== geo).concat([{ source: geo, as: 'data', map: { key: castle.key }, level: { key: 'TMP-TOP' } }])
    const r = await map.placePlan(a, plan)
    const s = (k) => map.scenes.find(x => x._id === r.maps[k])
    const pin = (s(castle.key).notes ?? [])[0]
    return { names: [s(castle.key).name, s(dungeon.key).name], parent: s(dungeon.key).flags['trpg-assistant'].parent === r.maps[castle.key], top: r.levels['TMP-TOP'], topExists: s(castle.key).levels.some(l => l._id === r.levels['TMP-TOP'] && l.name === '塔顶'), geo: map.mapSources.find(x => x.id === geo)?.uses, adv: map.mapSources.find(x => x.reader === 'fvtt' && x.name === 'adventure2.json')?.uses.map(u => u.as),
      pin: pin?.entryId ?? null, pinNote: map.notes.find(n => n.id === pin?.entryId)?.name ?? null }
  })()`)
  check('冒险两个场景各成一张图并调成上下级；GeoJSON 挂到场景自带的「塔顶」层；冒险原件挂在两张图上 + 进笔记库', JSON.stringify(adv.names) === '["城堡","城堡地牢"]' && adv.parent && adv.topExists && adv.geo?.[0]?.level === adv.top && JSON.stringify(adv.adv) === '["data","data","notes"]', JSON.stringify(adv))
  check('FVTT 场景里的地图笔记标记：导入后仍指到冒险里的那篇日志（编号没变）', adv.pin === 'jrnF300000000021' && adv.pinNote === '城堡守卫', JSON.stringify(adv))
  // 只有日志：进笔记库，不建图；日志原件留成来源记录（用途 = 进笔记库），笔记记下它来自哪条来源
  const jr = await J(`(async () => {
    const a = await map.analyzeFiles(await ${fetchAll([['journal-run.json', '/work/p8-f/f3/journal-run.json']])})
    const before = { notes: map.notes.length, sources: map.mapSources.length, scenes: map.scenes.length, atlases: map.atlasList.length }
    const plan = map.autoPlan(a, { mode: 'new', atlas: { name: '不该出现的集' }, parent: null, name: '' })
    const r = await map.placePlan(a, plan)
    const src = map.mapSources.find(x => x.id === a.docs[0].id)
    const note = camp.workspace.data.map.journal.find(n => n.name.startsWith('只有日志'))
    return { before, after: { notes: map.notes.length, sources: map.mapSources.length, scenes: map.scenes.length, atlases: map.atlasList.length }, maps: plan.maps.length, dropped: r.dropped.length, blob: !!(await app.svc().db.blobs.get(a.files[0].hash)), uses: src?.uses ?? null, from: note?.flags?.['trpg-assistant']?.sourceDoc ?? null, id: a.docs[0].id }
  })()`)
  check('只有日志：进笔记库，不建图、不建空地图集；日志原件留成来源（用途 = 进笔记库），笔记记下来源', jr.maps === 0 && jr.after.notes === jr.before.notes + 1 && jr.after.scenes === jr.before.scenes && jr.after.atlases === jr.before.atlases && jr.after.sources === jr.before.sources + 1 && jr.dropped === 0 && jr.blob && JSON.stringify(jr.uses) === '[{"as":"notes"}]' && jr.from === jr.id, JSON.stringify(jr))
  // 放弃导入：这批新存的原件清掉，原来就有的不动
  const ds = await J(`(async () => {
    const a = await map.analyzeFiles(await ${fetchAll([['loose-b.xyz', '/work/p8-f/f3/loose-b.xyz'], ['places.kml', `${F2}kml/places.kml`]])})
    const n = await map.discardAnalysis(a)
    const has = async (p) => !!(await app.svc().db.blobs.get(a.files.find(f => f.path === p).hash))
    return { fresh: a.fresh.length, n, loose: await has('loose-b.xyz'), kml: await has('places.kml') }
  })()`)
  check('放弃导入：只清这批新存的（loose-b），已经在用的 KML 原件不动', ds.fresh === 1 && ds.n === 1 && !ds.loose && ds.kml, JSON.stringify(ds))
  // 日志编号撞了：换新编号，场景里的标记跟着改指
  const clash = await J(`(async () => {
    const a = await map.analyzeFiles(await ${fetchAll([['adventure3.json', '/work/p8-f/f3/adventure3.json']])})
    const r = await map.placePlan(a, map.autoPlan(a, ${target('')}))
    const pin = map.scenes.find(x => x._id === r.first).notes[0]
    return { pin: pin.entryId, name: map.notes.find(n => n.id === pin.entryId)?.name ?? null, old: map.notes.find(n => n.id === 'jrnF300000000021')?.name ?? null }
  })()`)
  check('日志编号和已有笔记撞了：落地换新编号，场景里的地图笔记标记跟着改指，原来那篇不受影响', clash.pin !== 'jrnF300000000021' && clash.name === '撞号日志' && clash.old === '城堡守卫', JSON.stringify(clash))
  // P8-2：同一批两份冒险，内部日志编号相同（ADV2、ADV3 都是 jrnF300000000021）：各自的图钉只指回自己那份
  const same = await J(`(async () => {
    const a = await map.analyzeFiles(await ${fetchAll([['adventure2.json', '/work/p8-f/f3/adventure2.json'], ['adventure3.json', '/work/p8-f/f3/adventure3.json']])})
    const r = await map.placePlan(a, map.autoPlan(a, ${target('')}))
    const pinOf = (name) => { const s = map.scenes.filter(x => Object.values(r.maps).includes(x._id)).find(x => x.name === name); const n = s?.notes?.[0]; return n ? map.notes.find(x => x.id === n.entryId)?.name ?? '（指空）' : null }
    return { castle: pinOf('城堡'), clash: pinOf('撞号场景'), problems: r.problems }
  })()`)
  check('同批两份冒险内部日志编号相同：城堡的图钉指「城堡守卫」，撞号场景的图钉指「撞号日志」，互不覆盖', same.castle === '城堡守卫' && same.clash === '撞号日志', JSON.stringify(same))

  // ───── 11 搬层级（12-15）：拆成新图、单层图并入、一层搬到别的图 ─────
  const mv = await J(`(async () => {
    const r = ${JSON.stringify(tree.r)}
    const s = (id) => map.scenes.find(x => x._id === id)
    const kmlSrc = () => map.mapSources.find(x => x.name === 'places.kml' && x.batch === window.__a6.batch)
    const geoSrc = () => map.mapSources.find(x => x.name === 'town.geojson' && x.batch === window.__a6.batch)
    const day = r.levels['TMP-D'], inn = r.maps['TMP-2'], city = r.maps['TMP-1'], cellar = r.maps['TMP-3']
    const split = await map.splitLevel(inn, day, { name: '白天的旅店' })
    await map.ensureSources(split.id)
    const kmlAfterSplit = kmlSrc().uses
    const layer = map.allLayers.find(l => l.scene === split.id && l.origin?.type === 'source')
    const merged = await map.mergeMap(cellar, inn)
    const cellarLevel = merged.level, mergeWarn = merged.warnings
    const geoAfterMerge = geoSrc().uses
    const night = s(inn).levels.find(l => l.name === '夜晚')._id
    const moveWarn = (await map.moveLevelTo(inn, night, city)).warnings
    let refused = ''
    try { await map.splitLevel(split.id, day, { name: 'x' }) } catch (e) { refused = e.message }
    return { split: { levels: s(split.id).levels.map(l => [l._id, l.name]), atlas: s(split.id).folder === s(inn)?.folder, kml: kmlAfterSplit, layerKey: layer?.id ?? null }, day,
      inn: s(inn).levels.map(l => l._id), cellarGone: !s(cellar), cellarLevel, geo: geoAfterMerge, city: s(city).levels.map(l => l.name), refused, warn: [mergeWarn, moveWarn], ids: { inn, city, split: split.id },
      leaked: JSON.stringify(camp.workspace.data.map).includes(encodeURIComponent('data:' + inn + ':' + day)) }
  })()`)
  check('拆成新图：白天层带着 KML 成了新图（同一地图集），图层编号换成新图的；旧编号不留', JSON.stringify(mv.split.levels.map(l => l[0])) === JSON.stringify([mv.day]) && mv.split.atlas && JSON.stringify(mv.split.kml) === JSON.stringify([{ as: 'data', scene: mv.ids.split, level: mv.day }]) && mv.split.layerKey?.includes(encodeURIComponent('data:' + mv.ids.split + ':' + mv.day)) && !mv.leaked, JSON.stringify(mv))
  check('单层图并入：地下室整张并成旅店的一层，GeoJSON 跟着挂到那一层，地下室这张图删掉', mv.cellarGone && JSON.stringify(mv.geo) === JSON.stringify([{ as: 'data', scene: mv.ids.inn, level: mv.cellarLevel }]), JSON.stringify(mv))
  check('一层搬到别的图：夜晚层搬到深水城；只剩一层的图不能再拆', JSON.stringify(mv.city) === '["全城","夜晚"]' && JSON.stringify(mv.inn) === JSON.stringify([mv.cellarLevel]) && /只有这一层/.test(mv.refused), JSON.stringify(mv))

  // 刷新后结构还在
  await ev('camp.flush()')
  await page.waitForLoadState('networkidle')
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(500)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(600)
  const again = await J(`(() => { const r = ${JSON.stringify(tree.r)}; const ids = ${JSON.stringify(mv.ids)}; const s = (k) => map.scenes.find(x => x._id === k); return { split: s(ids.split)?.levels.map(l => l._id), city: s(ids.city)?.levels.map(l => l.name), kml: map.mapSources.find(x => x.name === 'places.kml' && x.uses.some(u => u.scene === ids.split))?.uses[0]?.level === r.levels['TMP-D'], cellar: !s(r.maps['TMP-3']) } })()`)
  check('刷新后：搬过的层级、拆出的新图、并入后删掉的图、数据归属都在', JSON.stringify(again.split) === JSON.stringify([tree.r.levels['TMP-D']]) && JSON.stringify(again.city) === '["全城","夜晚"]' && again.kml && again.cellar, JSON.stringify(again))
} catch (error) {
  check('流程没有中途出错', false, String(error?.stack ?? error).slice(0, 1500))
} finally {
  check('页面没有未解释的报错', !pageErrors.length, JSON.stringify(pageErrors.slice(0, 5)))
  const failed = results.filter((r) => !r.ok)
  await writeFile(`${out}/f3-backend-${engine}.json`, JSON.stringify({ engine, results }, null, 1))
  console.log(failed.length ? `FAILED ${failed.length}/${results.length}` : `ALL PASS ${results.length}`)
  clearTimeout(killer)
  await ctx.close(); server.close()
  process.exit(failed.length ? 1 : 0)
}
