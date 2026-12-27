// 单元 3 · B2：全部旧版样本场景换算以后过官方真类（插件结算小窗）。场景由 tests/unit/map-foundry-migrate 导出（DUMP=<文件>）。
// 看三件事：一张都不报错；换算补出来的字段官方类原样收下；旧字段和改过的值进了 kept。
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { assets } from './assets.mjs'
import { openKernel, unexpectedErrors } from './kernel-page.mjs'

const scenes = JSON.parse(await readFile(process.env.DUMP, 'utf8'))
const input = await assets()
/** 送进去有、出来没有或变了、kept 里又没记着的字段（独立比一遍，不用插件自己的比法）。_stats 是建文档时重盖的，不算。 */
function uncovered(before, after, paths) {
  const out = [], covered = p => paths.some(k => p === k || p.startsWith(`${k}.`))
  const walk = (a, b, path) => {
    if (a === b || a === undefined) return
    const lose = () => { if (!covered(path)) out.push(path) }
    if (Array.isArray(a)) {
      if (!Array.isArray(b)) return lose()
      if (!a.length) return // 空楼层表被官方补出一层：多了东西，没丢
      const ids = a.length && a.every(x => x && typeof x._id === 'string')
      if (ids) {
        const by = new Map(b.map(x => [x._id, x]))
        for (const x of a) { const p = `${path}.${x._id}`; if (by.has(x._id)) walk(x, by.get(x._id), p); else if (!covered(p)) out.push(p) }
        return
      }
      return a.length === b.length ? a.forEach((x, i) => walk(x, b[i], `${path}.${i}`)) : lose()
    }
    if (a && typeof a === 'object') {
      if (!b || typeof b !== 'object') return lose()
      for (const [k, v] of Object.entries(a)) if (k !== '_stats' && k !== 'kept') walk(v, b[k], path ? `${path}.${k}` : k)
      return
    }
    lose()
  }
  walk(before, after, '')
  return out
}
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
try {
  const errors = []
  const page = await (await browser.newContext()).newPage()
  await openKernel(page, input, errors, { moduleIds: ['lib-wrapper'] })
  const failed = [], changed = {}
  let kept = 0, lost = 0
  const missing = []
  for (const { from, name, data, added } of scenes) {
    const got = await page.evaluate(async ([data]) => {
      try { return { doc: await globalThis.__kernel.call('mapScene', { kind: 'create', data, background: null }) } } catch (e) { return { error: String(e?.message ?? e) } }
    }, [data])
    if (got.error) { failed.push(`${from} ${name}: ${got.error.slice(0, 300)}`); continue }
    const all = []
    const walk = v => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (v.flags?.['trpg-assistant']?.kept) all.push(...v.flags['trpg-assistant'].kept); Object.values(v).forEach(walk) } }
    walk(got.doc)
    kept += all.length
    // 不认识的区域行为按序号记的：按它自己的编号认
    const byId = all.flatMap(k => (k.value?._id ? [k.path.replace(/\.\d+$/, `.${k.value._id}`)] : []))
    const gone = uncovered(data, got.doc, [...all.map(k => k.path), ...byId])
    lost += gone.length
    if (gone.length && missing.length < 8) missing.push(`${from} ${name}: ${gone.slice(0, 4).join('、')}`)
    // 补出来的字段里，官方类改了或丢了的（原值在 kept）
    for (const k of all) {
      const shape = k.path.replace(/\.[A-Za-z0-9]{16}(?=\.|$)/g, '.*').replace(/\.\d+(?=\.|$)/g, '.*')
      if (added.some(a => shape === a || shape.startsWith(`${a}.`))) { const c = changed[shape] ??= { n: 0, from, value: k.value, why: k.why }; c.n++ }
    }
  }
  console.log(JSON.stringify({ scenes: scenes.length, failed: failed.length, first: failed.slice(0, 5), kept, lostNotKept: lost, missing, changed, errors: unexpectedErrors(errors).slice(0, 5) }, null, 1))
} finally { await browser.close() }
