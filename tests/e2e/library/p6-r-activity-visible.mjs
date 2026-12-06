// P6-R 动作名：366 个“补充文件里没有”的动作名，先量玩家人物上实际出现多少（扫描工具，不是测试）。
// 做法：把每个动作名的 origins 解析到 dnd5e 资料包文档（物品 / 法术 / 特性 / 怪物特性），
// 在战役库里找同名条目，加入一个空白测试人物，读人物物品上的 activities 名字。
// 结果写 work/p6-display-fix/动作名可见.json；A = 实际出现，B = 库里有同名条目但人物上没出现，C = 库里没有 / 怪物专用。
// 用法：SKIP_BUILD=1 perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p6-r-activity-visible.mjs
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const remaining = JSON.parse(await readFile(`${process.cwd()}/work/p6-display-fix/动作名剩余.json`, 'utf8'))
const left = remaining.left
const [, type, options] = engines.find((e) => e[0] === 'chrome')
const { server, url } = await startStatic({ port: E2E_PORT })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase('chrome', 'p6-r-activity-visible'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage(); page.setDefaultTimeout(90_000)
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const packs = new Map()
const packOf = async (name) => {
  if (!packs.has(name)) {
    try { packs.set(name, JSON.parse(await readFile(`${process.cwd()}/vendor/foundry/packs/${name}`, 'utf8'))) }
    catch { packs.set(name, null) }
  }
  return packs.get(name)
}
const docOf = async (pack, id) => {
  const rows = await packOf(pack)
  return (rows ?? []).find((row) => row._id === id || row.id === id) ?? null
}
const kindOf = (pack) => {
  if (pack.includes('monsterfeatures')) return 'monster'
  if (pack.includes('spells')) return 'spell'
  if (pack.includes('items') || pack.includes('equipment')) return 'item'
  return 'feature'
}

// 1) origins → 文档（名字 / 类型 / 动作名）
const docs = new Map()
for (const row of left) {
  for (const origin of row.origins ?? []) {
    const [pack, rest] = String(origin).split(':')
    const id = String(rest ?? '').split('.')[0]
    const key = `${pack}:${id}`
    if (!docs.has(key)) {
      const doc = await docOf(pack, id)
      docs.set(key, doc ? { key, pack, id, name: String(doc.name ?? ''), type: String(doc.type ?? ''), kind: kindOf(pack), activities: Object.values(doc.system?.activities ?? {}).map((a) => a.name).filter(Boolean) } : { key, pack, id, name: '', type: '', kind: kindOf(pack), activities: [] })
    }
  }
}

let result
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  result = await page.evaluate(async ({ left, docs }) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(`(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`)
    const camp = ps._s.get('campaign'); const app = ps._s.get('app')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '动作可见', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    await be.kernel.enter(owner)
    const propOf = (doc) => {
      const t = String(doc?.type ?? '')
      if (t === 'spell') return 'spell'
      if (t === 'feat') return 'feat'
      if (t === 'class') return 'class'
      if (t === 'subclass') return 'subclass'
      if (t === 'race') return 'race'
      if (t === 'background') return 'background'
      return 'item'
    }
    const maps = {}
    const libCounts = {}
    for (const prop of ['item', 'spell', 'feat']) {
      let rows = []
      try { rows = await h.scoped.query(library, prop, { expand: true }) } catch (e) { console.warn('query failed', prop, e) }
      const map = new Map()
      for (const row of rows) {
        const key = String(row.item?.ENG_name ?? row.item?.name ?? '').trim().toLowerCase()
        if (key && !map.has(key)) map.set(key, { ref: row.ref, zh: String(row.item?.name ?? ''), source: String(row.item?.source ?? ''), eng: key })
      }
      maps[prop] = map
      libCounts[prop] = rows.length
    }
    const built = await be.people.build(owner, { name: '动作可见', items: [], blank: true }, { category: 'party' })
    if (built.built?.status !== 'complete' || !built.built.id) return { error: 'blank build failed', built, libCounts }
    const actorId = built.built.id
    const refs = new Map()
    const rows = left.map((row) => {
      const ds = (row.origins ?? []).map((o) => { const [pack, rest] = String(o).split(':'); return docs[`${pack}:${String(rest ?? '').split('.')[0]}`] }).filter(Boolean)
      const player = ds.some((d) => d.kind !== 'monster')
      const matches = []
      for (const d of ds) {
        if (!d.name || d.kind === 'monster') continue
        const prop = propOf(d)
        const entry = maps[prop]?.get(d.name.trim().toLowerCase())
        if (entry) matches.push({ doc: d, ...entry, prop })
      }
      for (const m of matches) refs.set(`${m.ref.prop}|${m.ref.hash}`, m.ref)
      return { name: row.name, origins: row.origins, docs: ds, player, matches }
    })
    const refList = [...refs.values()]
    const added = []
    const failed = []
    for (let i = 0; i < refList.length; i += 15) {
      const batch = refList.slice(i, i + 15)
      const got = await be.people.add(owner, actorId, batch)
      if (got.kernel) added.push(...batch)
      else {
        for (const ref of batch) {
          const one = await be.people.add(owner, actorId, [ref])
          if (one.kernel) added.push(ref)
          else failed.push({ ref, error: one.added?.error ?? 'add failed' })
        }
      }
    }
    const sheet = await be.people.sheet(owner, actorId, { kind: 'page' })
    const items = sheet.result?.items ?? []
    const acts = new Set()
    for (const item of items) for (const act of item.activities ?? []) if (act.name) acts.add(act.name)
    const actsLower = new Set([...acts].map((x) => String(x).toLowerCase()))
    const shownActs = new Set()
    const itemContext = sheet.result?.view?.base?.itemContext ?? {}
    for (const ctx of Object.values(itemContext)) {
      for (const act of ctx.activities ?? []) if (act.name) shownActs.add(act.name)
      for (const act of ctx.allActivities ?? []) if (act.name) shownActs.add(act.name)
    }
    const shownLower = new Set([...shownActs].map((x) => String(x).toLowerCase()))
    const A = [], B = [], C = [], already = []
    for (const row of rows) {
      const rawVisible = row.matches.length > 0 && (acts.has(row.name) || actsLower.has(String(row.name).toLowerCase()))
      const shownVisible = shownActs.has(row.name) || shownLower.has(String(row.name).toLowerCase())
      const matched = row.matches.length > 0
      if (shownVisible) A.push({ name: row.name, matches: row.matches.map((m) => ({ name: m.doc.name, zh: m.zh, source: m.source, prop: m.prop, kind: m.doc.kind, ref: m.ref })) })
      else if (rawVisible) already.push({ name: row.name, matches: row.matches.map((m) => ({ name: m.doc.name, zh: m.zh, source: m.source, prop: m.prop, kind: m.doc.kind, ref: m.ref })) })
      else if (matched && row.player) B.push({ name: row.name, matches: row.matches.map((m) => ({ name: m.doc.name, zh: m.zh, source: m.source, prop: m.prop, kind: m.doc.kind, ref: m.ref })), added: row.matches.some((m) => added.some((r) => r.prop === m.ref.prop && r.hash === m.ref.hash)) })
      else C.push({ name: row.name, reason: row.player ? 'no-library-entry' : 'monster-only', docs: row.docs.map((d) => ({ name: d.name, kind: d.kind, type: d.type })) })
    }
    const kind = (row) => row.docs.some((d) => d.kind === 'item') ? 'item' : row.docs.some((d) => d.kind === 'spell') ? 'spell' : row.docs.some((d) => d.kind === 'feature') ? 'feature' : 'monster'
    const byKind = {}
    for (const row of rows) {
      const k = kind(row)
      byKind[k] ??= { total: 0, A: 0, B: 0, C: 0, already: 0 }
      byKind[k].total++
      if (A.some((x) => x.name === row.name)) byKind[k].A++
      else if (already.some((x) => x.name === row.name)) byKind[k].already++
      else if (B.some((x) => x.name === row.name)) byKind[k].B++
      else byKind[k].C++
    }
    return { libCounts, docs: Object.values(docs), actorId, refs: refList.length, added: added.length, failed, items: items.length, activities: acts.size, shownActivities: shownActs.size, A, B, C, already, byKind }
  }, { left, docs: Object.fromEntries(docs) })
} finally { clearTimeout(killer); await ctx.close(); server.close() }
await mkdir(`${process.cwd()}/work/p6-display-fix`, { recursive: true })
await writeFile(`${process.cwd()}/work/p6-display-fix/动作名可见.json`, JSON.stringify(result, null, 1))
console.log(`366 动作名：库里有同名条目并加入人物 ${result?.added ?? 0} 个条目；A 界面仍是英文 ${result?.A?.length ?? 0}，已由现有来源显示中文 ${result?.already?.length ?? 0}，B 有同名条目但没出现 ${result?.B?.length ?? 0}，C 库里没有 / 怪物专用 ${result?.C?.length ?? 0}`)
console.log('分类：', JSON.stringify(result?.byKind ?? {}, null, 1))
console.log('写到 work/p6-display-fix/动作名可见.json')
