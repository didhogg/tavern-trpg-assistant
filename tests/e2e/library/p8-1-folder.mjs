// P8-1 文件夹导入隔离复现（Chrome / WebKit，真实插件构建，隔离测试资料目录；参考库只读，只读文件、不写不删）：
//   用文件夹选择（webkitdirectory）选整个参考文件夹，走和导入工作台一样的入口（路径 = webkitRelativePath），逐个文件夹记：
//   认出了什么、没有读取器的、读不到字节的（访问失败）、停在哪一步。临时插件的历史备份（.tavern-map）只要求：如实写「没有读取器」，不算访问失败。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-1-folder.mjs   （ENGINE=webkit；SKIP_BUILD=1；FOLDERS=逗号分隔的子文件夹名）
import { mkdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-1/folder`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const REF = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据'
const FOLDERS = (process.env.FOLDERS ?? 'Trollskull_Repaired,深水城 Waterdeep · Tych 原站高清 + Fandom 增强版.tavern-map,Bandit Cave 11x16').split(',').map((x) => x.trim()).filter(Boolean)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-1-folder'), { ...options, viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(120_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
const report = []

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await page.waitForTimeout(800)
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'P8-1 文件夹导入', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await page.waitForTimeout(800)
  await page.evaluate(() => { const i = document.createElement('input'); i.type = 'file'; i.webkitdirectory = true; i.id = '__dir'; document.body.append(i) })

  for (const name of FOLDERS) {
    const dir = `${REF}/${name}`
    if (!existsSync(dir)) { check(`${name}：参考文件夹在`, false, dir); continue }
    await page.setInputFiles('#__dir', dir)
    const r = await J(`(async () => {
      const files = [...document.getElementById('__dir').files]
      const t0 = performance.now()
      try {
        const a = await map.analyzeFiles(files.map((f) => ({ path: f.webkitRelativePath || f.name, file: f })))
        const res = { picked: files.length, ms: Math.round(performance.now() - t0), saved: a.files.length, unreadable: a.unreadable ?? [], readers: Object.entries(a.docs.reduce((m, d) => ({ ...m, [d.reader]: (m[d.reader] ?? 0) + 1 }), {})), noReader: a.docs.filter((d) => d.reader === 'none').map((d) => d.entry).slice(0, 8), failed: a.states.filter((s) => !s.read.ok && s.reader !== 'none').map((s) => s.name + '：' + s.read.reason).slice(0, 5), problems: a.problems.slice(0, 5) }
        await map.discardAnalysis(a)
        return res
      } catch (e) { return { picked: files.length, error: e.message } }
    })()`)
    report.push({ name, ...r })
    console.log(JSON.stringify({ name, ...r }))
    check(`${name}：分析完成，没有整批失败`, !r.error, r.error)
    check(`${name}：每个选中的文件不是保存了就是列成访问失败`, !r.error && r.saved + r.unreadable.length === r.picked, JSON.stringify(r).slice(0, 300))
    if (/\.tavern-map$/.test(name) && !r.error) check(`${name}：临时插件备份里的自造格式如实写「没有读取器」，不算访问失败`, r.unreadable.length === 0 || r.unreadable.every((u) => !/没有读取器/.test(u.reason)), JSON.stringify(r).slice(0, 300))
  }
  check('没有中途出错', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 600))
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, pass, total: results.length, results, report }, null, 1))
  console.log(`${engine} 文件夹导入：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); await ctx.close(); server.close(); process.exit(pass === results.length ? 0 : 1)
}
