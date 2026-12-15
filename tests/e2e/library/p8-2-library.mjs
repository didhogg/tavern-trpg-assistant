// P8-2 库里的地图（Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档；联网：作者数据下载、作者场景库补墙）：
//   正式下载安装（library.tasks.startAdventure，和界面下载同一个任务）AitFR-AVT、HBTD（en-official）→ 刷新重开 →
//   列地图目录（作者 MapsUtil）：主图 / 玩家版 / 区块数 / 网格 / 章节 / 图片候选地址，列目录期间图片请求为 0 →
//   区块编号回正文（作者 getEntryIdLookup）→ 从库导入（作者 Plutonium 冒险地图导入，冷启动、不预塞图钉缓存）：
//   网格、图钉位置、图钉指回区块编号、底图是链接、导入到确认落地图片请求为 0。
//   预期按参考库作者文件独立数出来（AitFR-AVT：1 张图 03d、11 个区块；HBTD：6 张主图 + 1 张玩家版，玩家版指 011），
//   插件安装后读到的另记一份；HBTD 不在正式书目里就照实报，不拿参考库冒充。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-2-library.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-2/library`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const SET = 'en-official'
const EXPECT = { 'AitFR-AVT': { maps: 1, players: 0, regions: { '03d': 11 } }, HBTD: { maps: 6, players: 1, regions: { '011': 5 }, playerOf: '011' } }

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-2-library'), { ...options, viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(240_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
// 地图图片请求（库登记的图片根 + 作者自己的图片站）：列目录 / 导入时都应该是 0
const imageHits = []
let watchImages = false
const IMG = /5etools-img|cdn\.5e\.tools|5e\.kiwee\.top\/img/
ctx.on('request', (r) => { if (watchImages && IMG.test(r.url()) && /\.(webp|png|jpe?g)(\?|$)/i.test(r.url())) { let f; try { f = r.frame()?.url() ?? '' } catch { f = '(无窗口)' } imageHits.push(`${r.url()} 〔${r.resourceType()} @ ${f.split('?')[0].slice(-60)}〕`) } })
const results = []
const evidence = {}
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); const be = app.svc().backend; return (${code}) })()`)
const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
const settle = (ms = 400) => page.waitForTimeout(ms)
const boot = async () => { await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`); await page.locator('.trpg-ball').click(); await settle(800) }
const toMap = async () => { await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800) }
const summary = (r) => r.state === 'ok' ? { state: r.state, maps: r.maps.map((m) => ({ id: m.id, type: m.imageType, regions: m.regions.length, grid: !!m.grid, chapters: m.chapters.map((c) => c.ix), urls: m.urls.length, url0: m.urls[0] ?? null, w: m.width, h: m.height, parent: m.parent, title: m.title })) } : { state: r.state, message: r.message ?? null }

try {
  await page.goto(url)
  await boot()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'P8-2 库地图', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)

  // ───── 正式书目里有没有这两本，正式下载安装 ─────
  const catalog = await J(`(async () => { const v = await be.library.currentView(); const rows = await be.library.scoped.adventures?.(${JSON.stringify(SET)}).catch(() => null); return { rows: rows?.map?.((r) => r.id) ?? null } })()`)
  const installed = {}
  for (const id of Object.keys(EXPECT)) {
    installed[id] = await J(`(async () => { try { const t = be.library.tasks.startAdventure(${JSON.stringify(SET)}, ${JSON.stringify(id)}); const st = await be.library.tasks.wait(t); return { status: st.status, error: st.error ?? null } } catch (e) { return { status: 'threw', error: String(e?.message ?? e) } } })()`)
  }
  // 界面下载冒险是中英一起下（P7-7）；卸载也成对：中文那份也正式装上
  installed.cnAVT = await J(`(async () => { try { const t = be.library.tasks.startAdventure('cn-official', 'AitFR-AVT'); const st = await be.library.tasks.wait(t); return { status: st.status, error: st.error ?? null } } catch (e) { return { status: 'threw', error: String(e?.message ?? e) } } })()`)
  evidence.install = { catalog, installed }
  check('AitFR-AVT：插件正式下载安装成功', installed['AitFR-AVT'].status === 'done', JSON.stringify(installed['AitFR-AVT']))
  const hbtd = installed.HBTD.status === 'done'
  console.log(hbtd ? 'HBTD 正式安装成功' : `HBTD 正式安装没成功：${JSON.stringify(installed.HBTD)}`)

  // ───── 关掉重开 ─────
  await page.reload(); await boot(); await toMap()
  watchImages = true; imageHits.length = 0
  const set = await J(`(async () => (await map.librarySetMaps(${JSON.stringify(SET)})).map((x) => ({ prop: x.prop, corpus: x.corpus, r: (${summary.toString()})(x.result) })))()`)
  const listHits = imageHits.length
  evidence.setMaps = set
  const avt = set.find((x) => x.corpus.toLowerCase() === 'aitfr-avt')?.r
  check('重开后列出整套资料里已装的书 / 冒险各自的地图（每本各报状态）', Array.isArray(set) && set.length >= 1 && set.every((x) => typeof x.r.state === 'string'), JSON.stringify(set).slice(0, 300))
  check('AitFR-AVT 目录：1 张主图（作者编号 03d）、11 个区块、有网格和尺寸、在第 1 章', avt?.state === 'ok' && avt.maps.length === 1 && avt.maps[0].id === '03d' && avt.maps[0].regions === 11 && avt.maps[0].grid && avt.maps[0].w > 0 && avt.maps[0].chapters.includes(1), JSON.stringify(avt))
  check('AitFR-AVT 目录：图片候选地址按库登记的图片根解析出来', /^https:\/\/raw\.githubusercontent\.com\/5etools-mirror-3\/5etools-img\/main\/adventure\/AitFR-AVT\//.test(avt?.maps?.[0]?.url0 ?? ''), String(avt?.maps?.[0]?.url0))
  if (hbtd) {
    const h = set.find((x) => x.corpus.toLowerCase() === 'hbtd')?.r
    const mains = h?.maps?.filter((m) => m.type === 'map') ?? [], players = h?.maps?.filter((m) => m.type === 'mapPlayer') ?? []
    check('HBTD 目录：6 张主图 + 1 张玩家版，玩家版指主图 011（作者 mapParent），011 有 5 个区块', h?.state === 'ok' && mains.length === 6 && players.length === 1 && players[0].parent?.id === '011' && mains.find((m) => m.id === '011')?.regions === 5, JSON.stringify(h))
  }
  check('列目录不取图片（图片请求 0 次）', listHits === 0, imageHits.slice(0, 3).join(' | '))
  const again = await J(`(async () => { const t0 = performance.now(); await map.libraryCorpusMaps(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT'); return Math.round(performance.now() - t0) })()`)
  evidence.cachedMs = again
  check('第二次查同一本：按库版本记下的目录直接读（≤ 300 毫秒）', again <= 300, `${again} ms`)
  const chap = await J(`map.libraryChapterMaps(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT', 1).then((m) => m.map((x) => x.id))`)
  check('按章节查：第 1 章有 03d', JSON.stringify(chap) === '["03d"]', JSON.stringify(chap))
  const notIn = await J(`map.libraryCorpusMaps(${JSON.stringify(SET)}, 'adventure', 'LMoP').then((r) => r.state)`)
  check('没装的冒险：如实报「没装」，不报「没有地图」', notIn === 'not-installed', String(notIn))

  // ───── 区块回正文 ─────
  const areas = await J(`(async () => { const r = await map.libraryCorpusMaps(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT'); const ids = r.maps[0].regions.map((g) => g.area); return { ids, got: await map.libraryAreas(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT', [...ids, 'no-such-area']) } })()`)
  evidence.areas = areas
  check('11 个区块编号都在正文里找到章节和小标题（作者查表），不存在的编号单独列缺', areas.got.state === 'ok' && areas.ids.every((a) => areas.got.found[a] && typeof areas.got.found[a].chapter === 'number' && areas.got.found[a].name) && JSON.stringify(areas.got.missing) === '["no-such-area"]', JSON.stringify(areas).slice(0, 400))

  // ───── 从库导入（作者 Plutonium，冷启动）：先切到别的页（地图界面不显示这张图），只量导入本身 ─────
  await page.locator('.trpg-window nav').getByRole('button', { name: '库', exact: true }).click(); await settle(800)
  imageHits.length = 0
  const imp = await J(`(async () => {
    const t0 = performance.now()
    const a = await map.analyzeFrom(map.libraryLocation(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT'))
    window.__adv = a
    return { ms: Math.round(performance.now() - t0), readers: a.docs.map((d) => d.reader), deps: a.docs.map((d) => d.deps.length), location: a.docs.map((d) => d.location ?? null), vtt: a.vtt, problems: a.problems, files: a.docs.map((d) => d.entry) }
  })()`)
  evidence.analyze = imp
  check('从库分析：作者导出的场景当一份 FVTT 场景读出（只这一份，不单成多余的层），作者生成的 11 个图钉图标是它的依赖，来源位置 = 资料库这本', JSON.stringify(imp.readers) === '["fvtt"]' && imp.deps[0] === 11 && imp.location.some((l) => l?.kind === 'library' && l.pack === SET && l.ref === 'adventure:AitFR-AVT') && Object.values(imp.vtt).some((v) => v.scenes.length === 1), JSON.stringify(imp).slice(0, 500))
  const placed = await J(`(async () => {
    const r = await map.placePlan(window.__adv, map.autoPlan(window.__adv, { mode: 'new', atlas: { name: '冒险地图' }, parent: null, name: '' }))
    await camp.flush()
    const s = map.scenes.find((x) => x._id === r.first)
    return { id: r.first, problems: r.problems, name: s?.name, grid: s?.grid, width: s?.width, height: s?.height, bg: s?.levels?.map((l) => l.background?.src ?? null), notes: (s?.notes ?? []).map((n) => ({ text: n.text, x: n.x, y: n.y, entry: n.entryId ?? null, ref: n.flags?.['trpg-assistant']?.libRef ?? null })), walls: s?.walls?.length ?? 0, lib: s?.flags?.['trpg-assistant']?.libraryMap ?? null }
  })()`)
  evidence.placed = placed
  const importHits = imageHits.length
  check('落地：网格照作者（方格 50，缩放后场景比原图大）', placed.grid?.size === 50 && placed.width > 633, JSON.stringify({ grid: placed.grid, w: placed.width }))
  check('落地：11 个图钉都建出来了（冷启动、没预塞缓存），每个都指回 AitFR-AVT 的区块编号，不指日志', placed.notes.length === 11 && placed.notes.every((n) => n.ref?.corpus === 'AitFR-AVT' && areas.ids.includes(n.ref.area) && !n.entry), JSON.stringify(placed.notes.slice(0, 3)))
  check('落地：底图是网络链接（按库登记的图片根，和目录同一个地址），场景记着它是库里哪张图和全部候选地址', placed.bg.every((b) => b === avt.maps[0].url0) && placed.lib?.map === '03d' && placed.lib?.corpus === 'AitFR-AVT' && placed.lib?.urls?.length === avt.maps[0].urls, JSON.stringify({ bg: placed.bg, lib: placed.lib }))
  check('分析到确认落地：没下载地图大图（图片请求 0 次）', importHits === 0, imageHits.slice(0, 3).join(' | '))
  // ───── 在哪用了 / 修改战役图 / 卸载 / 首次使用取图 / 重装 ─────
  const uses = await J(`map.libraryMapUses({ set: ${JSON.stringify(SET)}, prop: 'adventure', corpus: 'AitFR-AVT', map: '03d' })`)
  check('这张图在哪用了：按存档里记着的身份查到本战役这一张', uses.uses.length === 1 && uses.uses[0].where === 'campaign' && uses.uses[0].scene === placed.id, JSON.stringify(uses))
  await ev(`(async () => { await map.rename(${JSON.stringify(placed.id)}, '翠墓（我改过名）'); await camp.flush(); await camp.save() })()`)
  const removed = await J(`(async () => { const batch = await be.removalImpactMany([{ kind: 'official', setId: ${JSON.stringify(SET)}, adventureIds: ['AitFR-AVT'] }]); const r = await be.removalExecuteMany(batch); return { done: r.done } })()`)
  await page.reload(); await boot(); await toMap()
  const after = await J(`(async () => {
    const s = map.scenes.find((x) => x._id === ${JSON.stringify(placed.id)})
    return { name: s?.name ?? null, notes: (s?.notes ?? []).length, refs: (s?.notes ?? []).filter((n) => n.flags?.['trpg-assistant']?.libRef).length, bg: s?.levels?.[0]?.background?.src ?? null,
      areas: await map.libraryAreas(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT', ['037']), dir: (await map.libraryCorpusMaps(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT')).state }
  })()`)
  evidence.uninstalled = { removed, after }
  check('卸载冒险后：战役里的图、我的改名、11 个图钉和底图链接都还在', after.name === '翠墓（我改过名）' && after.notes === 11 && after.refs === 11 && after.bg === placed.bg[0], JSON.stringify(after))
  check('卸载冒险后：图钉回正文如实报「没装」，库目录也报「没装」（不报没有地图）', after.areas.state === 'not-installed' && after.dir === 'not-installed', JSON.stringify(after))
  imageHits.length = 0
  const firstUse = await J(`(async () => { const s = map.scenes.find((x) => x._id === ${JSON.stringify(placed.id)}); const r = await map.levelImage(s._id, s.levels[0]._id); const again = await map.levelImage(s._id, s.levels[0]._id); return { state: r.state, type: r.blob?.type ?? null, from: r.from ?? null, reasons: r.reasons ?? null, again: again.state } })()`)
  evidence.firstUse = { ...firstUse, hits: [...imageHits] }
  check('第一次使用底图：自动从库登记的图片站取到图（真联网），再用读缓存', firstUse.state === 'fetched' && /^image\//.test(firstUse.type ?? '') && firstUse.again === 'cached', JSON.stringify(firstUse))
  const re = await J(`(async () => { const t = be.library.tasks.startAdventure(${JSON.stringify(SET)}, 'AitFR-AVT'); const st = await be.library.tasks.wait(t); return { status: st.status, areas: await map.libraryAreas(${JSON.stringify(SET)}, 'adventure', 'AitFR-AVT', ['037']), uses: (await map.libraryMapUses({ set: ${JSON.stringify(SET)}, prop: 'adventure', corpus: 'AitFR-AVT', map: '03d' })).uses.length } })()`)
  evidence.reinstalled = re
  check('重装后：图钉区块又能回到正文，仍认得本战役那张图', re.status === 'done' && re.areas.state === 'ok' && !!re.areas.found['037'] && re.uses === 1, JSON.stringify(re))
  imageHits.length = 0
  const status = await J(`(async () => { const st = await map.libraryMapStatus({ set: ${JSON.stringify(SET)}, prop: 'adventure', corpus: 'AitFR-AVT', map: '03d' }); const pv = await map.libraryMapImage(st.map); return { definition: st.definition, cached: st.imageCached, uses: st.uses.length, preview: pv.state } })()`)
  evidence.status = status
  check('一张图的状态分开报：定义可读、原图已在本机缓存、用在本战役 1 处；原图预览和正式打开共用缓存（不再联网）', status.definition === 'ok' && status.cached === true && status.uses === 1 && status.preview === 'cached' && imageHits.length === 0, JSON.stringify({ status, imageHits }))
  if (hbtd) {
    await page.locator('.trpg-window nav').getByRole('button', { name: '库', exact: true }).click(); await settle(800)
    imageHits.length = 0
    const hb = await J(`(async () => {
      const a = await map.analyzeFrom(map.libraryLocation(${JSON.stringify(SET)}, 'adventure', 'HBTD'))
      const r = await map.placePlan(a, map.autoPlan(a, { mode: 'new', atlas: { name: 'HBTD' }, parent: null, name: '' }))
      await camp.flush()
      const made = Object.values(r.maps).map((id) => map.scenes.find((x) => x._id === id))
      return { problems: r.problems, maps: made.map((s) => ({ name: s.name, lib: s.flags?.['trpg-assistant']?.libraryMap?.map ?? null, type: s.flags?.['trpg-assistant']?.libraryMap?.imageType ?? null, bg: s.levels?.[0]?.background?.src ?? null, player: s.levels?.[0]?.flags?.['trpg-assistant']?.playerImage ?? s.levels?.[0]?.flags?.['trpg-assistant']?.player ?? null, levelFlags: s.levels?.[0]?.flags?.['trpg-assistant'] ?? null, notes: (s.notes ?? []).map((n) => n.flags?.['trpg-assistant']?.libRef?.area ?? null) })) }
    })()`)
    evidence.hbtd = hb
    const main = hb.maps.find((m) => m.lib === '011')
    check('HBTD 从库导入：6 张主图各一张地图，玩家版不单建图', hb.maps.length === 6 && hb.maps.every((m) => m.type === 'map'), JSON.stringify(hb).slice(0, 600))
    check('HBTD 主图 011：5 个图钉都指回区块编号；玩家版写进它第一层的玩家版字段（也是链接）', main?.notes.length === 5 && main.notes.every(Boolean) && /^https?:/.test(main.player ?? '') && main.player !== main.bg, JSON.stringify(main))
    check('HBTD 导入到落地：没下载地图大图', imageHits.length === 0, imageHits.slice(0, 3).join(' | '))

    // 地图身份（首验退回问题二）：玩家版没有作者编号，目录给的身份是图片路径；选哪几张、落到哪、反查用途都按同一个身份
    const pick = await J(`(async () => {
      const dir = await map.libraryCorpusMaps(${JSON.stringify(SET)}, 'adventure', 'HBTD')
      const player = dir.maps.find((m) => m.imageType === 'mapPlayer')
      const scenesOf = (r) => Object.values(r.maps).map((id) => map.scenes.find((x) => x._id === id)).map((s) => ({ id: s._id, lib: s.flags?.['trpg-assistant']?.libraryMap?.map ?? null, players: s.flags?.['trpg-assistant']?.libraryMap?.players ?? [], player: s.levels?.[0]?.flags?.['trpg-assistant']?.playerImage ?? null }))
      const run = async (maps, target) => {
        try {
          const a = await map.analyzeFrom(map.libraryLocation(${JSON.stringify(SET)}, 'adventure', 'HBTD', maps))
          const plan = map.autoPlan(a, target ?? { mode: 'new', atlas: { name: 'HBTD 选图' }, parent: null, name: '' })
          const puts = plan.puts.filter((p) => p.as === 'player').map((p) => p.map)
          const r = await map.placePlan(a, plan)
          await camp.flush()
          return { maps: plan.maps.length, playerPuts: puts, placed: scenesOf(r), problems: r.problems }
        } catch (e) { return { error: String(e).slice(0, 300) } }
      }
      const usesBefore = (await map.libraryMapUses(player.ref)).uses
      const onlyPlayer = await run([player.ref.map])
      const both = await run(['011', player.ref.map])
      const onlyMain = await run(['011'])
      const usesAfter = (await map.libraryMapUses(player.ref)).uses
      const status = await map.libraryMapStatus(player.ref)
      return { player: player.ref.map, usesBefore: usesBefore.length, onlyPlayer, both, onlyMain, usesAfter: usesAfter.map((u) => u.scene), status: { definition: status.definition, uses: status.uses.length } }
    })()`)
    evidence.pick = pick
    check('已合并的玩家版能查到用途（整本导入后在主图 011 那一张）', pick.usesBefore === 1, JSON.stringify(pick).slice(0, 400))
    check('单选玩家版：不报没有图；主图已在本战役 → 默认并进那张已有的主图，不新建图', !pick.onlyPlayer.error && pick.onlyPlayer.maps === 0 && pick.onlyPlayer.playerPuts.length === 1 && 'id' in pick.onlyPlayer.playerPuts[0], JSON.stringify(pick.onlyPlayer))
    check('主图 011 和玩家版一起选：建 1 张图，玩家版随主图落进它第一层，身份记在主图上', !pick.both.error && pick.both.maps === 1 && pick.both.placed.length === 1 && pick.both.placed[0].lib === '011' && /^https?:/.test(pick.both.placed[0].player ?? '') && pick.both.placed[0].players.some((p) => p.map === pick.player), JSON.stringify(pick.both))
    check('只选主图 011：只建主图，不带玩家版', !pick.onlyMain.error && pick.onlyMain.maps === 1 && pick.onlyMain.playerPuts.length === 0 && !pick.onlyMain.placed[0]?.player, JSON.stringify(pick.onlyMain))
    check('玩家版用途反查：整本那张 + 一起选那张，共 2 处；状态报定义可读', pick.usesAfter.length === 2 && pick.status.definition === 'ok' && pick.status.uses === 2, JSON.stringify({ uses: pick.usesAfter, status: pick.status }))
  }
  evidence.walls = placed.walls
  console.log(`作者场景库补墙：${placed.walls} 道`)
  check('没有中途出错', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 800))
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, pass, total: results.length, results, evidence }, null, 1))
  console.log(`${engine} 库里的地图：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); await ctx.close(); server.close(); process.exit(pass === results.length ? 0 : 1)
}
