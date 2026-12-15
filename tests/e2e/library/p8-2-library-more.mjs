// P8-2 复验补证（执行规划首节「补齐原五步证据」；Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档）：
//   一、普通书：正式安装的书（en-official 默认全装书）里列出地图——按资料包列目录要把书列出来；挑一本有地图的书，
//       独立数一遍（在已安装正文里按作者写法逐条找 imageType map / mapPlayer，不经作者 MapsUtil），和目录比；整本从库导入。
//   二、三个调用方同一张图：资料包列地图 / 阅读器按章 / 按本目录 → 同一身份、同一组候选地址；按这个身份导入 → 落地场景记同一身份，用途反查查到它。
//   三、几何：作者区块多边形（图片像素）按落地场景的缩放和边距换到场景坐标，每个图钉都落在自己那个区块里；缩放横竖一致。
//   四、附件：落地场景里所有引用文件的地方（底图、玩家版、图钉图片、图块）逐个列出，不许有指向「FVTT 世界里的文件」的悬空路径。
//   五、取消与重试：从库分析后放弃 = 不写；再来一次照常落地、不重复。
//   六、跨战役：乙战役看不见甲的图、用途反查只查当前空间；乙里导入并改名不影响甲。
//   七、导出：导出前报告列出只有链接的底图和玩家版（离线不完整）；地图包换全新资料目录（没装资料、空资产库）收进来，场景、图钉的正文引用、链接、身份都一样，图钉回正文如实报没装。
// 运行：perl -e 'alarm 560; exec @ARGV' node tests/e2e/library/p8-2-library-more.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { unzipSync } from 'fflate'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-2/library-more`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const SET = 'en-official'
const results = [], evidence = {}, pageErrors = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : String(extra).slice(0, 1500) }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${String(extra).slice(0, 600)}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const { server, url } = await startStatic({ port: E2E_PORT })

async function open(label, { install = true } = {}) {
  const ctx = await browser.launchPersistentContext(freshFromBase(engine, label), { ...options, viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  page.setDefaultTimeout(240_000)
  page.on('pageerror', (e) => pageErrors.push(`${label}: ${String(e.message ?? e).slice(0, 300)}`))
  const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); const be = app.svc().backend; return (${code}) })()`)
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
  if (install) for (const id of ['AitFR-AVT', 'HBTD']) await J(`(async () => { const t = be.library.tasks.startAdventure(${JSON.stringify(SET)}, ${JSON.stringify(id)}); const st = await be.library.tasks.wait(t); return st.status })()`)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await page.waitForTimeout(800) // 地图 store 在进地图页时才建
  // 只量后端：停在「库」页（地图界面的缩略图是界面在用图，P8-4 再核对）
  await page.locator('.trpg-window nav').getByRole('button', { name: '库', exact: true }).click(); await page.waitForTimeout(800)
  return { ctx, page, ev, J }
}

// 一张落地场景的样子（几何、附件、身份）
const sceneOf = (id) => `(() => { const s = map.scenes.find((x) => x._id === ${id}); if (!s) return null
  return { id: s._id, name: s.name, width: s.width, height: s.height, padding: s.padding ?? 0.25, grid: s.grid, lib: s.flags?.['trpg-assistant']?.libraryMap ?? null,
    levels: (s.levels ?? []).map((l) => ({ id: l._id, bg: l.background?.src ?? null, player: l.flags?.['trpg-assistant']?.playerImage ?? null })),
    notes: (s.notes ?? []).map((n) => ({ x: n.x, y: n.y, text: n.text, texture: n.texture?.src ?? null, ref: n.flags?.['trpg-assistant']?.libRef ?? null })),
    tiles: (s.tiles ?? []).map((t) => t.texture?.src ?? null), tokens: (s.tokens ?? []).map((t) => t.texture?.src ?? null) } })()`
const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c } return c }

try {
  const A = await open(`p8-2-more-a`)
  // ───── 一、普通书 ─────
  const t0 = Date.now()
  const set = await A.J(`(async () => (await map.librarySetMaps(${JSON.stringify(SET)})).map((x) => ({ prop: x.prop, corpus: x.corpus, state: x.result.state, maps: x.result.maps.length, players: x.result.maps.filter((m) => m.imageType === 'mapPlayer').length })))()`)
  const setMs = Date.now() - t0
  const books = set.filter((x) => x.prop === 'book')
  evidence.setMaps = { ms: setMs, adventures: set.filter((x) => x.prop === 'adventure'), books: { total: books.length, withMaps: books.filter((b) => b.maps).map((b) => [b.corpus, b.maps, b.players]), states: [...new Set(books.map((b) => b.state))] } }
  check('资料包列地图：默认全装的书也列出来（每本各报状态），不只冒险', books.length > 0 && books.every((b) => ['ok', 'no-maps', 'not-parsed', 'failed'].includes(b.state)) && books.some((b) => b.state === 'ok'), JSON.stringify(evidence.setMaps).slice(0, 600))
  const again0 = Date.now(); await A.J(`map.librarySetMaps(${JSON.stringify(SET)}).then((x) => x.length)`); const againMs = Date.now() - again0
  evidence.setMaps.againMs = againMs
  check(`资料包列地图第二次按库版本记下的目录读（第一次 ${setMs} ms，第二次 ${againMs} ms）`, againMs < setMs, JSON.stringify({ setMs, againMs }))
  // 挑一本：有玩家版的优先，图少的优先（导入快）
  const pick = books.filter((b) => b.state === 'ok' && b.maps > 0).sort((x, y) => (y.players > 0) - (x.players > 0) || x.maps - y.maps)[0]
  evidence.book = { pick }
  if (!pick) check('有一本带地图的书', false, JSON.stringify(books.slice(0, 20)))
  else {
    const indep = await A.J(`(async () => {
      const body = await be.library.service.corpus(${JSON.stringify(SET)}, 'book', ${JSON.stringify(pick.corpus)})
      const data = Array.isArray(body?.adventureData?.data) ? body.adventureData.data : Array.isArray(body?.bookData?.data) ? body.bookData.data : Array.isArray(body?.data) ? body.data : Array.isArray(body) ? body : []
      const out = []
      const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (v.type === 'image' && (v.imageType === 'map' || v.imageType === 'mapPlayer')) out.push({ key: v.id || ('href:' + (v.href?.path ?? v.href?.url ?? '')), type: v.imageType, parent: v.mapParent?.id ?? null }); Object.values(v).forEach(walk) } }
      walk(data)
      const keys = [...new Set(out.map((x) => x.key))]
      return { refs: out.length, distinct: keys.length, players: [...new Set(out.filter((x) => x.type === 'mapPlayer').map((x) => x.key))].length, parents: out.filter((x) => x.type === 'mapPlayer').map((x) => x.parent), shape: Object.keys(body ?? {}).slice(0, 5) }
    })()`)
    evidence.book.independent = indep
    check(`书「${pick.corpus}」：目录的地图数 = 在已安装正文里独立数出的不同地图数（${indep.distinct}，其中玩家版 ${indep.players}）`, indep.distinct > 0 && indep.distinct === pick.maps && indep.players === pick.players, JSON.stringify({ pick, indep }))
    const bk = await A.J(`(async () => {
      const a = await map.analyzeFrom(map.libraryLocation(${JSON.stringify(SET)}, 'book', ${JSON.stringify(pick.corpus)}))
      const plan = map.autoPlan(a, { mode: 'new', atlas: { name: '书的地图' }, parent: null, name: '' })
      const r = await map.placePlan(a, plan)
      await camp.flush()
      const made = Object.values(r.maps).map((id) => map.scenes.find((x) => x._id === id))
      return { problems: [...a.problems, ...r.problems], maps: made.map((s) => ({ map: s.flags?.['trpg-assistant']?.libraryMap?.map, type: s.flags?.['trpg-assistant']?.libraryMap?.imageType, prop: s.flags?.['trpg-assistant']?.libraryMap?.prop, players: (s.flags?.['trpg-assistant']?.libraryMap?.players ?? []).length, bg: s.levels?.[0]?.background?.src ?? null })), playerPuts: plan.puts.filter((p) => p.as === 'player').length }
    })()`)
    evidence.book.imported = bk
    const mains = pick.maps - pick.players
    check(`书「${pick.corpus}」整本从库导入：主图各一张（${mains}），玩家版并进主图不单建，场景记着是书里的哪张图，底图是链接`, bk.maps.length === mains && bk.maps.every((m) => m.prop === 'book' && m.type === 'map' && /^https?:/.test(m.bg ?? '')) && bk.maps.reduce((n, m) => n + m.players, 0) === bk.playerPuts, JSON.stringify(bk).slice(0, 700))
  }

  // ───── 二、三个调用方同一张图（HBTD 011） ─────
  const three = await A.J(`(async () => {
    const fromSet = (await map.librarySetMaps(${JSON.stringify(SET)})).find((x) => x.corpus === 'HBTD').result.maps.find((m) => m.id === '011')
    const fromBook = (await map.libraryCorpusMaps(${JSON.stringify(SET)}, 'adventure', 'HBTD')).maps.find((m) => m.id === '011')
    const fromChapter = (await map.libraryChapterMaps(${JSON.stringify(SET)}, 'adventure', 'HBTD', fromBook.chapters[0].ix)).find((m) => m.id === '011')
    const player = (await map.libraryCorpusMaps(${JSON.stringify(SET)}, 'adventure', 'HBTD')).maps.find((m) => m.parentKey === fromSet.ref.map)
    const a = await map.analyzeFrom(map.libraryLocation(fromSet.ref.set, fromSet.ref.prop, fromSet.ref.corpus, [fromSet.ref.map, ...(player ? [player.ref.map] : [])]))
    window.__an011 = a
    return { keys: [fromSet.key, fromBook.key, fromChapter?.key ?? null], urls: [fromSet.urls, fromBook.urls, fromChapter?.urls ?? null].map((u) => JSON.stringify(u)), ref: fromSet.ref, regions: fromSet.regions, width: fromSet.width, height: fromSet.height, grid: fromSet.grid }
  })()`)
  evidence.three = { keys: three.keys, ref: three.ref }
  check('三个调用方（资料包列地图 / 按本目录 / 阅读器按章）拿到的是同一张图：身份和候选地址都一样', new Set(three.keys).size === 1 && !three.keys.includes(null) && new Set(three.urls).size === 1, JSON.stringify(three.keys))
  const p011 = await A.J(`(async () => { const r = await map.placePlan(window.__an011, map.autoPlan(window.__an011, { mode: 'new', atlas: { name: '三入口' }, parent: null, name: '' })); await camp.flush(); return r.first })()`)
  const s011 = await A.J(sceneOf(JSON.stringify(p011)))
  const st011 = await A.J(`map.libraryMapStatus(${JSON.stringify(three.ref)})`)
  check('按这个身份（连同它的玩家版）导入：落地场景记同一身份；用途反查查到这一张', s011?.lib?.map === three.ref.map && s011.lib.set === SET && st011.uses.some((u) => u.scene === p011), JSON.stringify({ lib: s011?.lib?.map, uses: st011.uses }))

  // ───── 三、几何：区块多边形 → 场景坐标，图钉落在自己的区块里 ─────
  const geom = (s, m) => {
    const sx = s.width / m.width, sy = s.height / m.height
    const size = s.grid?.size ?? 100
    const ox = Math.ceil((s.width * s.padding) / size) * size, oy = Math.ceil((s.height * s.padding) / size) * size
    const regions = new Map(m.regions.map((r) => [r.area, r.points.map(([x, y]) => [ox + x * sx, oy + y * sy])]))
    const pins = s.notes.filter((n) => n.ref?.area)
    const bad = pins.filter((n) => !regions.has(n.ref.area) || !inside([n.x, n.y], regions.get(n.ref.area))).map((n) => [n.ref.area, n.x, n.y])
    return { sx, sy, ox, oy, pins: pins.length, regions: regions.size, bad }
  }
  const g011 = geom(s011, three)
  evidence.geometry = { HBTD011: g011 }
  check(`HBTD 011：缩放横竖一致（${g011.sx.toFixed(4)} / ${g011.sy.toFixed(4)}），${g011.pins} 个图钉都落在作者给的自己那个区块多边形里`, Math.abs(g011.sx - g011.sy) < 0.01 && g011.pins === g011.regions && g011.pins > 0 && !g011.bad.length, JSON.stringify(g011))
  const avt = await A.J(`(async () => {
    const m = (await map.libraryCorpusMaps(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT')).maps[0]
    const a = await map.analyzeFrom(map.libraryLocation(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT'))
    const r = await map.placePlan(a, map.autoPlan(a, { mode: 'new', atlas: { name: '几何' }, parent: null, name: '' }))
    await camp.flush()
    return { m: { width: m.width, height: m.height, regions: m.regions, grid: m.grid }, id: r.first }
  })()`)
  const sAvt = await A.J(sceneOf(JSON.stringify(avt.id)))
  const gAvt = geom(sAvt, avt.m)
  evidence.geometry.AVT = gAvt
    // 缩放的独立预期：作者 grid 写了 scale 就是它，没写 = 场景格子 / 作者格子
  const wantScale = typeof avt.m.grid?.scale === 'number' ? avt.m.grid.scale : sAvt.grid.size / avt.m.grid.size
  check(`AitFR-AVT：缩放横竖一致且 = 作者 grid 给的缩放（${wantScale}），${gAvt.pins} 个图钉都落在自己那个区块多边形里`, Math.abs(gAvt.sx - gAvt.sy) < 0.01 && Math.abs(gAvt.sx - wantScale) < 0.01 && gAvt.pins === 11 && !gAvt.bad.length, JSON.stringify({ gAvt, grid: avt.m.grid }))

  // ───── 四、附件：所有引用文件的地方 ─────
  const refsOf = (s) => [...s.levels.flatMap((l) => [l.bg, l.player]), ...s.notes.map((n) => n.texture), ...s.tiles, ...s.tokens].filter((x) => typeof x === 'string' && x)
  const allRefs = [...refsOf(s011), ...refsOf(sAvt)]
  const dangling = allRefs.filter((x) => !/^(https?:|trpg-asset\/|icons\/)/.test(x))
  evidence.attachments = { refs: [...new Set(allRefs)].slice(0, 20), textures: [...new Set([...s011.notes, ...sAvt.notes].map((n) => n.texture))], dangling }
  check('附件：底图 / 玩家版 / 图钉图片 / 图块里没有指向 FVTT 世界文件的悬空路径（只有网址、本机原件或官方内置图标）', !dangling.length, JSON.stringify(evidence.attachments))

  // ───── 五、取消与重试 ─────
  const cr = await A.J(`(async () => {
    const before = JSON.stringify(camp.workspace.data.map ?? null)
    const n0 = map.scenes.length
    const a = await map.analyzeFrom(map.libraryLocation(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT'))
    await map.discardAnalysis(a)
    const unchanged = JSON.stringify(camp.workspace.data.map ?? null) === before
    const b = await map.analyzeFrom(map.libraryLocation(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT'))
    const r = await map.placePlan(b, map.autoPlan(b, { mode: 'new', atlas: { name: '重试' }, parent: null, name: '' }))
    await camp.flush()
    return { unchanged, n0, n1: map.scenes.length, made: Object.keys(r.maps).length }
  })()`)
  check('从库分析后放弃 = 存档不写；再来一次照常落地，只多一张图（不重复）', cr.unchanged && cr.made === 1 && cr.n1 === cr.n0 + 1, JSON.stringify(cr))

  // ───── 六、跨战役 ─────
  await A.ev('camp.save()')
  const saveA = await A.J('camp.workspace.currentSaveId')
  const aName = s011.name
  const xc = await A.J(`(async () => {
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '乙战役', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
    await new Promise((r) => setTimeout(r, 1200))
    const seeA = map.scenes.some((x) => x._id === ${JSON.stringify(p011)})
    const usesB = (await map.libraryMapUses(${JSON.stringify(three.ref)})).uses.length
    const a = await map.analyzeFrom(map.libraryLocation(${JSON.stringify(SET)}, 'adventure', 'HBTD', ['011']))
    const r = await map.placePlan(a, map.autoPlan(a, { mode: 'new', atlas: { name: '乙' }, parent: null, name: '' }))
    await camp.flush()
    await map.rename(r.first, '乙改过的名字'); await camp.flush(); await camp.save()
    return { seeA, usesB, usesB2: (await map.libraryMapUses(${JSON.stringify(three.ref)})).uses.length, bId: r.first }
  })()`)
  await A.ev(`camp.load(${JSON.stringify(saveA)}, { skipAutoSave: true })`); await A.page.waitForTimeout(1500)
  const backA = await A.J(`(() => { const s = map.scenes.find((x) => x._id === ${JSON.stringify(p011)}); return { name: s?.name ?? null, hasB: map.scenes.some((x) => x.name === '乙改过的名字') } })()`)
  evidence.crossCampaign = { ...xc, backA }
  check('跨战役：乙看不见甲的图、用途反查只查乙自己（0 → 1）；乙导入并改名，回到甲名字不变、也没有乙的图', !xc.seeA && xc.usesB === 0 && xc.usesB2 === 1 && backA.name === aName && !backA.hasB, JSON.stringify(evidence.crossCampaign))

  // ───── 七、导出 → 全新资料目录（没装资料、空资产库） ─────
  const picks = [{ id: p011, base: true, notes: true, state: false }]
  const rep = await A.J(`map.exportLinkReport('campaign', ${JSON.stringify(picks)})`)
  evidence.export = { report: rep }
  check('导出前报告：库来的底图和玩家版都列成「只有链接」，离线不完整；没有不能带出的原件', rep.offlineComplete === false && rep.links.some((l) => l.kind === 'background') && rep.links.some((l) => l.kind === 'player') && !rep.unsafe.length, JSON.stringify(rep).slice(0, 500))
  const pkgB64 = await A.J(`(async () => { const b = await map.exportCampaign(${JSON.stringify(picks)}); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s) })()`)
  const members = Object.keys(unzipSync(new Uint8Array(Buffer.from(pkgB64, 'base64'))))
  evidence.export.members = members
  await A.ctx.close()
  const C = await open('p8-2-more-c', { install: false })
  await C.ev(`(window.__pkg = ${JSON.stringify(pkgB64)}, 0)`)
  const took = await C.J(`(async () => {
    const s = atob(window.__pkg); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i)
    try { const data = await map.incoming(new File([u], 'map.trpgsave')); const jobs = map.planIncoming(data.block); await map.acceptIncoming(data, jobs, {}, [], false); return { ok: true, jobs: jobs.length } } catch (e) { return { ok: false, error: String(e?.stack ?? e).slice(0, 600) } }
  })()`)
  await C.page.waitForTimeout(1200)
  const sC = await C.J(sceneOf(JSON.stringify(p011)))
  const areaC = sC ? await C.J(`map.libraryAreas(${JSON.stringify(SET)}, 'adventure', 'HBTD', ${JSON.stringify(sC.notes.map((n) => n.ref?.area).filter(Boolean))})`) : null
  const same = (x) => JSON.stringify({ lib: x?.lib, levels: x?.levels, notes: x?.notes.map((n) => ({ x: n.x, y: n.y, ref: n.ref })), width: x?.width, grid: x?.grid })
  evidence.export.received = { took, areaC }
  check('空资料目录收包：场景、图钉位置和正文引用、底图 / 玩家版链接、库地图身份（含 players）都和导出前一样', took.ok && !!sC && same(sC) === same(s011), JSON.stringify({ took, a: same(s011).slice(0, 300), c: same(sC).slice(0, 300) }))
  check('收的那边没装这本：图钉回正文如实报「没装」（引用留着，装了就能回）', areaC?.state === 'not-installed', JSON.stringify(areaC))
  await C.ctx.close()
  check('没有中途出错', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 800))
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, pass, total: results.length, results, evidence }, null, 1))
  console.log(`${engine} 库地图补证：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); server.close(); process.exit(pass === results.length ? 0 : 1)
}
