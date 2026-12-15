// P8-2 复验：WebKit 断网时页面报错的来源（首验 WebKit 报了 6 条「请求 JSON 时发生网络错误」）。只定位、不改代码：
//   开战役 → 刷新 → 断网 → 开地图页 → 等一会儿，把每条页面报错连同调用栈记下来。运行：ENGINE=webkit SKIP_BUILD=1 perl -e 'alarm 300; exec @ARGV' node tests/e2e/library/p8-2-offline-probe.mjs
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-2/offline-probe`
await mkdir(out, { recursive: true })
const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-2-offline-probe'), { ...options, viewport: { width: 1400, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(90_000)
const errors = []
let phase = 'online'
page.on('pageerror', (e) => errors.push({ phase, message: String(e.message ?? e).slice(0, 300), stack: String(e.stack ?? '').slice(0, 1500) }))
const fails = []
page.on('requestfailed', (r) => fails.push({ phase, url: r.url().replace(/\?.*/, ''), err: r.failure()?.errorText ?? '' }))
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const app = p._s.get('app'); return (${code}) })()`)
const boot = async () => { await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`); await page.locator('.trpg-ball').click(); await page.waitForTimeout(800) }
try {
  await page.goto(url); await boot()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '断网探针', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await camp_save()
  for (const round of [1, 2, 3]) {
    phase = `reload-${round}`
    await page.reload(); await boot()
    phase = `offline-${round}`; await ctx.setOffline(true)
    await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click()
    await page.waitForTimeout(6000)
    phase = `back-online-${round}`; await ctx.setOffline(false)
    await page.waitForTimeout(3000)
  }
} catch (e) { errors.push({ phase: 'script', message: String(e?.stack ?? e).slice(0, 800) }) }
async function camp_save() { await ev('camp.save()') }
await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, errors, fails }, null, 1))
console.log(JSON.stringify({ errors: errors.map((e) => `${e.phase}: ${e.message}`), fails: fails.length }, null, 1))
await ctx.close(); server.close(); process.exit(0)
