// 单元 3 · B2：全部旧版样本场景换算以后过官方真类（插件结算小窗）。场景由 tests/unit/map-foundry-migrate 导出（DUMP=<文件>）。
// 看三件事：一张都不报错；换算补出来的字段官方类原样收下；旧字段和改过的值进了 kept。
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { assets } from './assets.mjs'
import { openKernel, unexpectedErrors } from './kernel-page.mjs'

const scenes = JSON.parse(await readFile(process.env.DUMP, 'utf8'))
const input = await assets()
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
try {
  const errors = []
  const page = await (await browser.newContext()).newPage()
  await openKernel(page, input, errors, { moduleIds: ['lib-wrapper'] })
  const failed = [], changed = {}
  let kept = 0
  for (const { from, name, data, added } of scenes) {
    const got = await page.evaluate(async ([data]) => {
      try { return { doc: await globalThis.__kernel.call('mapScene', { kind: 'create', data, background: null }) } } catch (e) { return { error: String(e?.message ?? e) } }
    }, [data])
    if (got.error) { failed.push(`${from} ${name}: ${got.error.slice(0, 300)}`); continue }
    const all = []
    const walk = v => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (v.flags?.['trpg-assistant']?.kept) all.push(...v.flags['trpg-assistant'].kept); Object.values(v).forEach(walk) } }
    walk(got.doc)
    kept += all.length
    // 补出来的字段里，官方类改了或丢了的
    for (const k of all) {
      const shape = k.path.replace(/\.[A-Za-z0-9]{16}(?=\.|$)/g, '.*').replace(/\.\d+(?=\.|$)/g, '.*')
      if (added.some(a => shape === a || shape.startsWith(`${a}.`))) { const c = changed[shape] ??= { n: 0, from, value: k.value, why: k.why }; c.n++ }
    }
  }
  console.log(JSON.stringify({ scenes: scenes.length, failed: failed.length, first: failed.slice(0, 5), kept, changed, errors: unexpectedErrors(errors).slice(0, 5) }, null, 1))
} finally { await browser.close() }
