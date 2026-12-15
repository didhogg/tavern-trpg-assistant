// P8-1 战役与版本隔离（来源记录的数据；Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档）：
//   导入一份 GeoJSON（3 个镇子）建图 → 收进书架（v1，本战役改成引用）→ 存档 A 改甲镇 → 分支 B 改乙镇、删丙镇 →
//   读回 A / B 各是各的样子，书架 v1 的来源记录里没有任何修改 → 书架另存 v2（来源上带一条底本修改）→ 引用 v1 的战役不变，
//   v1 / v2 的「这一版有什么」各读各的（读取目录按「版本|来源」分开记）。
//   预期按放进去的东西手写（3 个镇子、谁改了什么），不拿读取结果自己当答案。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-1-isolation.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-1/isolation`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-1-isolation'), { ...options, viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(120_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); const lib = p._s.get('mapLibrary'); return (${code}) })()`)
const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
const settle = (ms = 500) => page.waitForTimeout(ms)
const GEO = JSON.stringify({ type: 'FeatureCollection', features: [
  { type: 'Feature', id: 't1', properties: { name: '甲镇' }, geometry: { type: 'Point', coordinates: [10, 10] } },
  { type: 'Feature', id: 't2', properties: { name: '乙镇' }, geometry: { type: 'Point', coordinates: [20, 20] } },
  { type: 'Feature', id: 't3', properties: { name: '丙镇' }, geometry: { type: 'Point', coordinates: [30, 10] } },
] })
/** 当前合成结果里这张图的 GeoJSON 来源层（叠上本分支修改）的镇子名。 */
const towns = (id) => J(`(async () => {
  await map.openMapContent(${JSON.stringify(id)}); await new Promise((r) => setTimeout(r, 600))
  const e = map.mapContent(${JSON.stringify(id)})?.groups.flatMap((g) => g.entries).find((x) => x.format === 'geojson')
  const layer = e?.parts[0]?.layer
  return layer ? (await map.sourcePage(layer, 0, 50)).map((f) => f.properties.name).sort() : null
})()`)
const layerOf = (id) => J(`map.mapContent(${JSON.stringify(id)})?.groups.flatMap((g) => g.entries).find((x) => x.format === 'geojson')?.parts[0]?.layer ?? null`)

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(800)
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'P8-1 隔离', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)

  const id = await J(`(async () => {
    const an = await map.analyzeFiles([{ path: 'towns.geojson', file: new Blob([${JSON.stringify(GEO)}]) }])
    const r = await map.placePlan(an, map.autoPlan(an, { mode: 'new', atlas: { name: '隔离集' }, parent: null, name: '镇子图' }))
    await camp.flush()
    return r.first
  })()`)
  await settle(1200)
  check('建图：3 个镇子', JSON.stringify(await towns(id)) === JSON.stringify(['丙镇', '乙镇', '甲镇']), JSON.stringify(await towns(id)))

  // ───── 收进书架 v1：本战役改成引用，内容一样 ─────
  const refs = await J(`map.adoptIntoLibrary([${JSON.stringify(id)}], '第一版')`)
  await ev('camp.flush()'); await settle(800)
  const v1 = refs[0].version
  const stored = () => J(`camp.workspace.data.map`)
  let s0 = await stored()
  check('收进书架：存档里只剩引用、没有修正，来源记录也不在本分支', s0.refs?.length === 1 && !s0.patches && !(s0.sources ?? []).length, JSON.stringify(s0).slice(0, 300))
  check('引用合成出来和收之前一样', JSON.stringify(await towns(id)) === JSON.stringify(['丙镇', '乙镇', '甲镇']))

  // ───── 存档 A：改甲镇 ─────
  const saveA = await J(`(async () => { map.setFeatures(${JSON.stringify(await layerOf(id))}, ['t1'], { name: '甲镇（A 改）' }); await camp.flush(); await camp.save(); return camp.workspace.currentSaveId })()`)
  s0 = await stored()
  const v1src = () => J(`app.svc().mapLibrary.load(${JSON.stringify(v1)}).then((d) => d.sources.map((s) => Object.keys(s.edits ?? {}).length))`)
  check('A 改了一个镇子：本分支记一条修正，书架 v1 的来源记录没有修改', !!s0.patches?.[id] && JSON.stringify(await v1src()) === '[0]', JSON.stringify({ patches: s0.patches, v1: await v1src() }).slice(0, 400))
  // ───── 分支 B：改乙镇、删丙镇 ─────
  const saveB = await J(`(async () => {
    await camp.branch('分支 B')
    const l = ${JSON.stringify(await layerOf(id))}
    map.setFeatures(l, ['t2'], { name: '乙镇（B 改）' }); map.removeFeatures(l, ['t3'])
    await camp.flush(); await camp.save()
    return camp.workspace.currentSaveId
  })()`)
  await settle(600)
  check('分支 B 自己的样子：甲（A 改）、乙（B 改），丙删了', JSON.stringify(await towns(id)) === JSON.stringify(['乙镇（B 改）', '甲镇（A 改）']), JSON.stringify(await towns(id)))
  await ev(`camp.load(${JSON.stringify(saveA)}, { skipAutoSave: true })`); await settle(1200)
  check('读回存档 A：只有 A 的改动（B 的改名和删除都没有）', JSON.stringify(await towns(id)) === JSON.stringify(['丙镇', '乙镇', '甲镇（A 改）']), JSON.stringify(await towns(id)))
  await ev(`camp.load(${JSON.stringify(saveB)}, { skipAutoSave: true })`); await settle(1200)
  check('再读回分支 B：B 的样子', JSON.stringify(await towns(id)) === JSON.stringify(['乙镇（B 改）', '甲镇（A 改）']), JSON.stringify(await towns(id)))
  check('书架 v1 的来源记录始终没有修改', JSON.stringify(await v1src()) === '[0]', JSON.stringify(await v1src()))

  // ───── 书架另存 v2：来源上带一条底本修改；引用 v1 的战役不变；两版目录各读各的 ─────
  const v2 = await J(`(async () => {
    const base = await app.svc().mapLibrary.load(${JSON.stringify(v1)})
    const docs = structuredClone({ ...base, sources: base.sources.map((s) => ({ ...s, edits: { '["features","t2"]': { properties: { name: '乙镇（v2）' } } } })) })
    const v = await app.svc().mapLibrary.createVersion(${JSON.stringify(id)}, docs, { note: 'v2' })
    await lib.refreshBases()
    return v.id
  })()`)
  check('书架存了 v2，v2 的来源带一条修改，v1 仍然没有', JSON.stringify(await J(`app.svc().mapLibrary.load(${JSON.stringify(v2)}).then((d) => d.sources.map((s) => Object.keys(s.edits ?? {}).length))`)) === '[1]' && JSON.stringify(await v1src()) === '[0]')
  check('引用 v1 的分支 B 不受 v2 影响', JSON.stringify(await towns(id)) === JSON.stringify(['乙镇（B 改）', '甲镇（A 改）']), JSON.stringify(await towns(id)))
  const vc = await J(`(async () => {
    await map.openVersionContent(${JSON.stringify(v1)}); await map.openVersionContent(${JSON.stringify(v2)})
    await new Promise((r) => setTimeout(r, 600))
    const row = (v) => { const c = map.versionContent(v); const e = c?.groups.flatMap((g) => g.entries).find((x) => x.format === 'geojson'); return e ? { state: e.state, count: e.parts[0]?.count ?? null } : null }
    return { v1: row(${JSON.stringify(v1)}), v2: row(${JSON.stringify(v2)}) }
  })()`)
  check('书架两版「这一版有什么」各读各的：都读得出，数量是原件里的 3 个', vc.v1?.state === 'open' && vc.v2?.state === 'open' && vc.v1.count === 3 && vc.v2.count === 3, JSON.stringify(vc))
  check('没有中途出错', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 800))
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, pass, total: results.length, results }, null, 1))
  console.log(`${engine} 战役与版本隔离：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); await ctx.close(); server.close(); process.exit(pass === results.length ? 0 : 1)
}
