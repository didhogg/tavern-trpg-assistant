// 官方物品 / 动作编辑窗在结算小窗里「内存拼整页」要用的模板（驾驶员 2026-12-10 选 A：编辑窗格子名与下拉选项读官方整页）。
// vendor-foundry-kernel.mjs 只录了启动时取过的模板；编辑窗的模板启动时不取，这里补齐，不整套重录（演示站已升版，整套重录会顺带换掉 Foundry 本体）。
//   1. dnd5e 6.1 原件 templates/ 整个目录原样放进 vendor（来源 = 参考原件，与 vendor 里的 dnd5e 同一版）。
//   2. dnd5e 模板与代码里引用到的 Foundry 核心模板（templates/...，按引用自动算出，不手列），经官方演示站同一条模板读取连接取原件。
//   3. 清单 manifest.json 的 files 补上新文件，另记 sheetTemplates（来源与演示站版本）。
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve, sep } from 'node:path'
import { chromium } from 'playwright-core'
import { root, systemRoot } from '../tests/e2e/kernel/assets.mjs'
import { loadOfficial } from '../tests/e2e/kernel/official.mjs'

const out = join(root, 'vendor/foundry')
const manifestPath = join(out, 'manifest.json')
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
const files = new Set(manifest.files)
const save = async (path, text) => {
  const file = resolve(out, path)
  if (!file.startsWith(out + sep)) throw Error(`Path escaped: ${path}`)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, text)
  files.add(path)
}

// 1. dnd5e 原件模板
let dnd5e = 0
const refs = new Set()
for (const rel of await readdir(join(systemRoot, 'templates'), { recursive: true })) {
  if (!rel.endsWith('.hbs')) continue
  const text = await readFile(join(systemRoot, 'templates', rel), 'utf8')
  await save(`systems/dnd5e/templates/${rel.split(sep).join('/')}`, text)
  dnd5e++
  for (const m of text.matchAll(/["'](templates\/[\w/.-]+\.(?:hbs|html))/g)) refs.add(m[1])
}
// dnd5e 代码里写的核心模板（模板里没出现、由代码交给渲染的）
for (const rel of await readdir(join(systemRoot, 'module'), { recursive: true })) {
  if (!rel.endsWith('.mjs')) continue
  for (const m of (await readFile(join(systemRoot, 'module', rel), 'utf8')).matchAll(/["'`](templates\/[\w/.-]+\.(?:hbs|html))/g)) refs.add(m[1])
}

// 2. 核心模板：经官方演示站的模板读取连接取原件
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
let release
try {
  const page = await (await browser.newContext({ bypassCSP: true })).newPage()
  await loadOfficial(page)
  const v = (await (await page.request.get('https://demo.foundryvtt.com/join')).text()).match(/Version (\d+) Build (\d+)/)
  if (!v) throw Error('读不到演示站版本')
  const got = await page.evaluate(async (paths) => {
    const socket = await foundry.Game.connect()
    const read = (path) => new Promise((ok, fail) => {
      const t = setTimeout(() => fail(Error(`timeout ${path}`)), 15_000)
      socket.emit('template', path, (r) => { clearTimeout(t); if (r.error || typeof r.html !== 'string') fail(Error(`${path}: ${r.error?.message ?? 'no html'}`)); else ok(r.html) })
    })
    const res = {}
    for (const p of paths) res[p] = await read(p)
    return { res }
  }, [...refs].sort())
  release = `${v[1]}.${v[2]}`
  for (const [path, html] of Object.entries(got.res)) await save(path, html)
  console.log(`core templates: ${Object.keys(got.res).length} (${Object.keys(got.res).join(', ')})`)
} finally { await browser.close() }

manifest.files = [...files].sort()
manifest.sheetTemplates = {
  note: 'Item / activity sheet templates for in-memory rendering; added by tools/vendor-sheet-templates.mjs, do not edit by hand.',
  dnd5e: `dnd5e ${JSON.parse(await readFile(join(systemRoot, 'system.json'), 'utf8')).version} templates/ (${dnd5e} files)`,
  core: { source: 'https://demo.foundryvtt.com template socket', demoRelease: release, paths: [...refs].sort() },
}
await writeFile(manifestPath, JSON.stringify(manifest, null, 1) + '\n')
console.log(`vendor/foundry: dnd5e templates ${dnd5e}, core ${refs.size}, demo ${release}`)
