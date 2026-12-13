// P8-L1 §1.1 探针：没开战役时，地图库专用小窗能开、能建图建地图集、能发布（Chrome / WebKit）。
// 运行：perl -e 'alarm 300; exec @ARGV' node tests/e2e/library/p8-la-spike.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const killer = setTimeout(() => { console.error('超时 4 分钟'); process.exit(2) }, 4 * 60_000)
const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-la-spike'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const lib = p._s.get('mapLibrary'); const app = p._s.get('app'); return (${code}) })()`)
let ok
try {
  await page.goto(url); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await page.waitForTimeout(600)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await page.waitForTimeout(900)
  const r = await ev(`(async () => {
    const out = { owner: camp.owner?.ownerKey ?? null, hasWs: !!camp.workspace, space: map.space, key: map.kernelKey }
    await lib.loadWork()
    const t0 = performance.now()
    const atlas = await map.createAtlas('探针集')
    out.bootMs = Math.round(performance.now() - t0)
    const id = await map.create({ name: '探针图', parent: null, atlas, size: { width: 1000, height: 800 } })
    await lib.flush()
    out.scenes = map.scenes.map(s => s.name)
    out.state = map.editorState
    const v = await map.publish(id, '探针 v1')
    out.version = typeof v === 'string' ? v.slice(0, 8) : JSON.stringify(v).slice(0, 60)
    out.bases = (await app.svc().mapLibrary.bases()).length
    return out
  })()`)
  console.log(engine, JSON.stringify(r))
  ok = r.key === 'trpg:map-library' && r.scenes.includes('探针图') && r.state === 'ready' && r.bases >= 1
} catch (e) { ok = false; console.error(engine, 'FAIL', String(e).slice(0, 800)) }
console.log(engine, ok ? 'SPIKE OK' : 'SPIKE FAIL')
clearTimeout(killer); await ctx.close(); server.close(); process.exit(ok ? 0 : 1)
