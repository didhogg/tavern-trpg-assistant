// P6-R 动作名：还剩哪些没有中文（扫描工具，不是测试；交接文档 P6-R_动作名译文_执行交接.md 用）。
//   名单 = vendor/foundry/lang-packs.review.json 里 origins 含 system.activities 且 translation 为 null 的动作名；
//   再读中英两版的作者补充文件（foundry-items / class / spells / feats / optionalfeatures / races），
//   同一条条目同一个位置上中文版已写了不同于英文的名字 = 「已挂在条目上」（显示出口按条目取，sheet-view.ts markActivity），不用翻译；
//   补充文件里没有的 = 真正还剩下的。结果写 work/p6-display-fix/动作名剩余.json，并打印数字。
//   用法：SKIP_BUILD=1 perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p6-r-activity-remaining.mjs
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const review = JSON.parse(await readFile(`${process.cwd()}/vendor/foundry/lang-packs.review.json`, 'utf8'))
const wanted = review.upstreamMessages.filter((m) => m.translation == null && m.origins.some((o) => String(o).includes('system.activities'))).map((m) => ({ name: m.text, origins: m.origins }))
const [, type, options] = engines.find((e) => e[0] === 'chrome')
const { server, url } = await startStatic({ port: E2E_PORT })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase('chrome', 'p6-r-activity-remaining'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(90_000)
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
let found
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  found = await page.evaluate(async (names) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const paths = ['data/foundry-items.json', 'data/class/foundry.json', 'data/spells/foundry.json', 'data/foundry-feats.json', 'data/foundry-optionalfeatures.json', 'data/foundry-races.json']
    const chinese = new Map() // 小写英文名 → 中文集合
    for (const p of paths) {
      const en = JSON.parse((await h.readSourceFile('en-official', p)) ?? 'null'); const zh = JSON.parse((await h.readSourceFile('cn-official', p)) ?? 'null')
      if (!en || !zh) continue
      const walk = (a, b) => {
        if (Array.isArray(a)) { if (Array.isArray(b) && a.length === b.length) a.forEach((x, i) => walk(x, b[i])); return }
        if (!a || typeof a !== 'object') return
        for (const [k, v] of Object.entries(a)) {
          if (k === 'activities' && Array.isArray(v)) {
            v.forEach((act, i) => {
              const zn = b?.activities?.[i]?.name
              if (!act?.name) return
              const key = act.name.toLowerCase(); const set = chinese.get(key) ?? new Set()
              if (zn && zn !== act.name) set.add(zn)
              chinese.set(key, set)
            })
          } else if (b && typeof b === 'object') walk(v, b[k])
        }
      }
      walk(en, zh)
    }
    return names.map((n) => ({ ...n, chinese: [...(chinese.get(n.name.toLowerCase()) ?? [])] }))
  }, wanted)
} finally { clearTimeout(killer); await ctx.close(); server.close() }
const onEntry = found.filter((n) => n.chinese.length === 1)
const clash = found.filter((n) => n.chinese.length > 1)
const left = found.filter((n) => n.chinese.length === 0)
await mkdir(`${process.cwd()}/work/p6-display-fix`, { recursive: true })
await writeFile(`${process.cwd()}/work/p6-display-fix/动作名剩余.json`, JSON.stringify({ onEntry, clash, left }, null, 1))
console.log(`没有中文的动作名 ${found.length} 个：已挂在条目上（一种中文）${onEntry.length}，同名多种中文 ${clash.length}，补充文件里没有 ${left.length}`)
console.log('写到 work/p6-display-fix/动作名剩余.json（onEntry / clash / left 三组）')
