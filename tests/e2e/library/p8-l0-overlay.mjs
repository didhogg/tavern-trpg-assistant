// P8-L0 地图库与战役修正层（Chrome / WebKit）：执行文档 docs/handoff/P8-L0_数据地基_执行文档.md §8。只调后端（这一步没有新界面）：
// 旧数据原样 → 收进地图库（本战役改成引用、没有修正）→ 分支 A / B 各改各的、读档精准还原 → 跨卡复制后互不相干
// → 缺底本：那张图不出现、修正原样留着 → 地图库草稿发布 v2：引用 v1 的战役一字不变 → 采用新版 → 谁在用。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-l0-overlay.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}/work/p8-l0/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-l0-overlay'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const lib = p._s.get('mapLibrary'); const app = p._s.get('app'); return (${code}) })()`)
const settle = (ms = 400) => page.waitForTimeout(ms)
const boot = async () => { await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`) }
async function toMap() {
  if (!(await page.evaluate(`${pinia}._s.get('ui').windowOpen`))) { await page.locator('.trpg-ball').click(); await settle(600) }
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(900)
}
/** 当前合成出来的「城」上各要素的名字（按名字排）。 */
const names = () => ev(`(() => { const s = map.scenes.find(x => x.name.endsWith('城')); return map.allLayers.filter(l => l.scene === s._id).flatMap(l => l.features.map(f => f.properties.name)).sort() })()`)
const stored = () => ev(`JSON.parse(JSON.stringify(camp.workspace.data.map))`)

try {
  await page.goto(url); await boot()
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await boot()
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '修正层测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await toMap()

  // ───── 1 旧数据（本分支新建）：和以前一模一样 ─────
  await ev(`(async () => {
    const blob = await (await fetch('/tests/fixtures/p8-1-floor.svg')).blob()
    const mapWithImage = async (input, file) => { const id = await map.create(input); await map.placeFile(file, { scene: id, level: map.scenes.find((s) => s._id === id).levels[0]._id, as: 'base' }); map.open(id); return id } // 正式入口：建图 + 放底图（和地图设置同一条路）
    const img = new File([blob], 'floor.svg', { type: 'image/svg+xml' })
    const id = await mapWithImage({ name: '城', parent: null }, img)
    map.open(id)
    map.drawFeature('place', { type: 'Point', coordinates: [100, 100] }, { name: '甲' })
    map.drawFeature('place', { type: 'Point', coordinates: [200, 200] }, { name: '乙' })
    await camp.flush()
  })()`)
  await settle(500)
  let s0 = await stored()
  check('新建的图：存档里没有 refs / patches，图和要素原样放在本分支', !s0.refs && !s0.patches && s0.scenes.length === 1 && JSON.stringify(await names()) === '["乙","甲"]', JSON.stringify(Object.keys(s0)))
  const cityId = await ev(`map.scenes.find(x => x.name === '城')._id`)

  // ───── 2 收进地图库：本战役改成引用，内容一样 = 没有修正 ─────
  const refs = await ev(`map.adoptIntoLibrary([${JSON.stringify(cityId)}], '第一版').then(r => r)`)
  await ev('camp.flush()')
  s0 = await stored()
  const v1 = refs[0].version
  check('收进地图库：存档里只剩引用（场景、图层都不在本分支了），没有修正', s0.refs?.length === 1 && s0.refs[0].version === v1 && !s0.patches && s0.scenes.length === 0 && !s0.layers.some((l) => l.scene === cityId), JSON.stringify(s0).slice(0, 300))
  check('合成出来和收进去之前一样（同一张图、同样的要素）', (await ev('map.scenes.length')) === 1 && JSON.stringify(await names()) === '["乙","甲"]')
  check('地图库里有这张底本的第 1 版，草稿也登记上了', (await ev(`app.svc().mapLibrary.versions(${JSON.stringify(cityId)}).then(v => v.length)`)) === 1 && (await ev(`(lib.work?.map.refs ?? []).some(r => r.map === ${JSON.stringify(cityId)})`)))
  check('当前数据的引用索引（mapRefs）自动写上了', (await ev(`app.svc().db.workspaces.get(camp.owner.ownerKey).then(w => w.mapRefs)`))?.[0] === v1)

  // ───── 3 分支隔离 ─────
  const saveA = await ev(`(async () => {
    const l = map.allLayers.find(l => l.scene === ${JSON.stringify(cityId)})
    const f = l.features.find(f => f.properties.name === '甲')
    map.setFeatures(l.id, [f.id], { name: '甲（A 改）' })
    await camp.flush(); await camp.save()
    return camp.workspace.currentSaveId
  })()`)
  s0 = await stored()
  check('在战役里改一个要素：只记一条修正，底本不动', Object.keys(s0.patches?.[cityId]?.docs ?? {}).length === 1 && (await ev(`app.svc().mapLibrary.load(${JSON.stringify(v1)}).then(d => d.layers.flatMap(l => l.data.features.map(f => f.properties.name)).sort().join())`)) === '乙,甲')
  const saveB = await ev(`(async () => {
    await camp.branch('分支 B')
    const l = map.allLayers.find(l => l.scene === ${JSON.stringify(cityId)})
    const a = l.features.find(f => f.properties.name === '甲（A 改）'), b = l.features.find(f => f.properties.name === '乙')
    map.setFeatures(l.id, [b.id], { name: '乙（B 改）' })
    map.removeFeatures(l.id, [a.id])
    await camp.flush(); await camp.save()
    return camp.workspace.currentSaveId
  })()`)
  check('分支 B：删甲、改乙', JSON.stringify(await names()) === '["乙（B 改）"]', JSON.stringify(await names()))
  await ev(`camp.load(${JSON.stringify(saveA)}, { skipAutoSave: true })`); await settle(600)
  check('读回存档 A：只有 A 的改动（甲改了、乙原样），B 的删除和改名都没有', JSON.stringify(await names()) === '["乙","甲（A 改）"]', JSON.stringify(await names()))
  await ev(`camp.load(${JSON.stringify(saveB)}, { skipAutoSave: true })`); await settle(600)
  check('再读回分支 B：B 的样子', JSON.stringify(await names()) === '["乙（B 改）"]', JSON.stringify(await names()))
  check('谁在用：当前数据 + 存档 A + 分支 B 都算上', (await ev(`app.svc().mapLibrary.holders(${JSON.stringify(cityId)}).then(h => h.length)`)) >= 3)

  // ───── 4 跨卡复制：复制的是引用和修正，复制完互不相干 ─────
  const other = await ev(`(async () => {
    const svc = app.svc().campaign
    const o = { ownerKey: 'char:别的卡.png', ownerLabel: '别的卡' }
    await app.svc().backend.starter.startCampaign({ ...o, ruleId: 'dnd5e2014', name: '别卡战役', codeSet: 'cn' })
    await svc.updateData(o.ownerKey, d => ({ ...d, map: { refs: [{ map: ${JSON.stringify(cityId)}, version: ${JSON.stringify(v1)}, name: '城' }], patches: { [${JSON.stringify(cityId)}]: { scene: { name: '别卡的城' } } }, folders: [], positions: [], groups: [] } }))
    const r = await svc.branch(o.ownerKey, '别卡有图')
    return r.save.id
  })()`)
  await ev(`camp.load(${JSON.stringify(other)}, { skipAutoSave: true })`); await settle(800)
  check('读别的卡的存档：复制成本卡新战役，合成出别卡的样子', (await ev(`map.scenes.map(s => s.name).join()`)) === '别卡的城' && (await ev('camp.workspace.ownerKey')) !== 'char:别的卡.png')
  await ev(`(async () => { const l = map.allLayers[0]; map.setFeatures(l.id, [l.features[0].id], { name: '本卡改的' }); await camp.flush() })()`)
  const otherSnap = await ev(`app.svc().db.saves.get(${JSON.stringify(other)}).then(s => JSON.stringify(s.snapshot.map.patches))`)
  check('本卡改了以后，别的卡那份存档一个字没变', otherSnap === JSON.stringify({ [cityId]: { scene: { name: '别卡的城' } } }), otherSnap)

  // ───── 5 缺底本：那张图不出现、修正原样留着；找回来又接上 ─────
  await ev(`camp.load(${JSON.stringify(saveA)}, { skipAutoSave: true })`); await settle(600)
  const patchA = JSON.stringify((await stored()).patches)
  await ev(`(async () => { const m = camp.workspace.data.map; camp.updateData(d => ({ ...d, map: { ...m, refs: m.refs.map(r => ({ ...r, version: 'NOPE' })) } })); await camp.flush() })()`)
  await settle(400)
  check('缺底本：合成结果里没有这张图，列进 missing', (await ev('map.scenes.length')) === 0 && (await ev('map.missing().length')) === 1)
  await ev(`map.createAtlas('另一个集')`); await ev('camp.flush()')
  check('缺底本时改别的东西：这张图的修正原样留着', JSON.stringify((await stored()).patches) === patchA, JSON.stringify((await stored()).patches))
  await ev(`(async () => { const m = camp.workspace.data.map; camp.updateData(d => ({ ...d, map: { ...m, refs: m.refs.map(r => ({ ...r, version: ${JSON.stringify(v1)} })) } })); await camp.flush() })()`)
  await settle(400)
  check('底本找回来：修正又盖上（甲（A 改））', JSON.stringify(await names()) === '["乙","甲（A 改）"]', JSON.stringify(await names()))

  // ───── 6 书架上存一个新版本 v2（P8-L1 重构：没有地图库草稿了，直接经地图库服务存覆盖层版本）：引用 v1 的战役不变；采用新版 ─────
  const v2 = await ev(`(async () => {
    const base = await app.svc().mapLibrary.load(${JSON.stringify(v1)})
    const docs = structuredClone({ ...base, scene: { ...base.scene, name: '大城' } })
    const v = await app.svc().mapLibrary.createVersion(${JSON.stringify(cityId)}, docs, { note: '改名' })
    await lib.refreshBases()
    return v.id
  })()`)
  check('书架上存了 v2：版本 2 个，v2 只记改了的地图设置', (await ev(`app.svc().mapLibrary.versions(${JSON.stringify(cityId)}).then(v => v.length)`)) === 2 && (await ev(`app.svc().db.mapVersions.get(${JSON.stringify(v2)}).then(r => JSON.stringify(r.layer.set.map(x => x[0])))`)) === '["scene"]')
  check('引用 v1 的战役：名字还是「城」，要素还是本分支的样子', (await ev('map.scenes.map(s => s.name).join()')) === '城' && JSON.stringify(await names()) === '["乙","甲（A 改）"]')
  const conflicts = await ev(`map.rebasePlan(${JSON.stringify(cityId)}, ${JSON.stringify(v2)})`)
  check('采用新版前：本分支没碰场景名，没有冲突', conflicts.length === 0, JSON.stringify(conflicts))
  await ev(`map.rebase(${JSON.stringify(cityId)}, ${JSON.stringify(v2)}).then(() => camp.flush())`); await settle(400)
  check('采用新版：名字变成「大城」，本分支改过的「甲（A 改）」还在', (await ev('map.scenes.map(s => s.name).join()')) === '大城' && JSON.stringify(await names()) === '["乙","甲（A 改）"]')
  await ev(`camp.load(${JSON.stringify(saveA)}, { skipAutoSave: true })`); await settle(600)
  check('读回存档 A（存的时候用 v1）：还是「城」', (await ev('map.scenes.map(s => s.name).join()')) === '城')

  // ───── 7 还原为底本原样 ─────
  await ev(`(async () => { map.restoreBase(${JSON.stringify(cityId)}); await camp.flush() })()`); await settle(300)
  check('还原为底本原样：修正清空，甲、乙回到底本的名字', !(await stored()).patches && JSON.stringify(await names()) === '["乙","甲"]')

  const v1Before = await ev(`app.svc().mapLibrary.load(${JSON.stringify(v1)}).then(d => JSON.stringify(d))`)
  // ───── 8 引自底本的图上做各种常用改动（底本条目是冻住的：谁原地改它就会报错）─────
  const sweep = await ev(`(async () => {
    const errs = []
    const run = async (name, fn) => { try { await fn() } catch (e) { errs.push(name + '：' + (e?.message ?? e)) } }
    const sid = ${JSON.stringify(cityId)}
    map.open(sid)
    const l = () => map.allLayers.find(x => x.scene === sid)
    await run('网格', async () => { map.setGrid({ size: 50 }); await map.flushGrid() })
    await run('墙', () => map.addWall([10, 10, 200, 10], 0, 0))
    await run('范围模板', () => map.addTemplate({ type: 'circle', x: 300, y: 300, radius: 40 }, '火球'))
    await run('图层改名', () => map.editLayer(l().id, { name: '地点（改）' }))
    await run('画新要素', () => map.drawFeature('place', { type: 'Point', coordinates: [400, 400] }, { name: '丙' }))
    await run('删要素', () => map.deleteFeatureAt(l().id + '/' + l().features.find(f => f.properties.name === '乙').id))
    await run('撤销', () => map.undoDraw())
    await run('笔记挂到要素上', async () => { const k = l().id + '/' + l().features.find(f => f.properties.name === '甲').id; const n = await map.createNote({ name: '甲的笔记', attach: k }); map.setNotePage(n, map.noteById.get(n).pages[0].id, ['写点东西']) })
    await run('放队伍位置', () => map.moveToFeature(l().id + '/' + l().features.find(f => f.properties.name === '甲').id))
    await run('改地图名', () => map.rename(sid, '城（改）'))
    await camp.flush()
    return { errs, names: l().features.map(f => f.properties.name).sort(), layer: l().name, walls: map.walls.length, notes: map.notes.length }
  })()`)
  check('引自底本的图：网格 / 墙 / 模板 / 图层 / 画 / 删 / 撤销 / 笔记 / 位置 / 改名都不报错', sweep.errs.length === 0, sweep.errs.join(' | '))
  check('这些改动都在（合成结果里看得到）', sweep.layer === '地点（改）' && sweep.names.includes('丙') && sweep.names.includes('乙') && sweep.walls >= 1 && sweep.notes >= 1, JSON.stringify(sweep))
  const ps = (await stored()).patches?.[cityId]
  check('改动都记成了这张图的修正，底本 v1 一字不变', !!ps?.scene && !!ps?.docs && (await ev(`new (app.svc().mapLibrary.constructor)(app.svc().db).load(${JSON.stringify(v1)}).then(d => JSON.stringify(d))`)) === v1Before, JSON.stringify(Object.keys(ps ?? {})))
  await page.reload(); await boot(); await toMap(); await settle(800)
  check('刷新后从存档重新合成：改动都还在', (await ev(`map.scenes.map(s => s.name).join()`)) === '城（改）' && (await ev(`map.allLayers.find(x => x.scene === ${JSON.stringify(cityId)}).name`)) === '地点（改）')

  await page.screenshot({ path: `${shots}/01-引自底本的图.png` })
} catch (e) {
  check('没有中途出错', false, String(e?.stack ?? e).slice(0, 800))
  await page.screenshot({ path: `${shots}/fail.png` }).catch(() => undefined)
}
check('页面没有报错', pageErrors.length === 0, pageErrors.join(' | '))
await writeFile(`${shots}/result.json`, JSON.stringify(results, null, 1))
clearTimeout(killer)
await ctx.close(); server.close()
const bad = results.filter((r) => !r.ok)
console.log(bad.length ? `FAILED ${bad.length}/${results.length}` : `ALL PASS ${results.length}`)
process.exit(bad.length ? 1 : 0)
