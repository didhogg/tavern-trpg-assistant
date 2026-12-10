// P7-7 库修订（真实插件 + 真实库，联网下载作者数据）：
//   A 下载：冒险中英一起下 → 两边任务都「完成」、没有红横幅、日志里没有「请启动本机结算助手」；
//     中英配对表在下载任务里已建好（之后切语言直接读，不再现找）。
// 截图 work/p7-7/shots-<engine>/；界面验收只由驾驶员给。用法：ENGINE=chrome|webkit node tests/e2e/library/p7-7-library.mjs
import { rm, mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p7-7/shots-${engineName}`
await rm(shots, { recursive: true, force: true }); await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p7-7-library'), { ...options, viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 200)} @ ${m.location()?.url ?? ''}`) })
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const s = p._s.get('app').svc(); const be = s.backend; return (${code}) })()`)
const ADV = process.env.ADV ?? 'SLW'

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await page.locator('.trpg-window nav').getByRole('button', { name: '库', exact: true }).click()

  // ---- A 下载 ----
  const before = await ev(`(async () => { const v = await be.library.currentView(); return { cn: (await v.officialState('cn-official'))?.adventures ?? null, en: (await v.officialState('en-official'))?.adventures ?? null } })()`)
  check('A0 测试前这本冒险两边都没装', !(before.cn ?? []).includes(ADV) && !(before.en ?? []).includes(ADV), JSON.stringify(before).slice(0, 200))
  const started = await ev(`(async () => {
    const dl = p._s.get('downloads')
    const r = await be.library.downloads.adventure('cn-official', '${ADV}')
    for (const t of r.tasks) dl.rememberTask(t.taskId, '冒险《${ADV}》')
    return r
  })()`)
  check('A1 中英两个任务一起开始', started.tasks.length === 2, JSON.stringify(started))
  // 下载中截一张（中英合成一行在 ③ 加检查）
  await ev(`p._s.get('downloads').refresh()`)
  await page.getByTestId('lib-ring').waitFor({ timeout: 20_000 })
  const merged = await ev(`p._s.get('downloads').running.map((r) => ({ label: r.label, sides: (r.sides ?? []).map((x) => x.lang) }))`)
  const badge = (await page.locator('[data-testid=lib-ring] .trpg-count').first().innerText().catch(() => '')).trim()
  check('A1b 中英合成一行：下载项只有 1 行，里面中、英两份；库标签角标 1', merged.length === 1 && merged[0].sides.join('') === '中英' && badge === '1', `${JSON.stringify(merged)} 角标 ${badge}`)
  await shot('a1-downloading')
  const states = await ev(`Promise.all(${JSON.stringify(started.tasks.map((t) => t.taskId))}.map((id) => be.library.tasks.wait(id)))`)
  check('A2 两边任务都完成（不是「部分完成」或失败）', states.every((s) => s.status === 'done'), states.map((s) => `${s.set}:${s.status}${s.error ? ` ${s.error}` : ''}`).join(' | '))
  await settle(page, 1200)
  await ev(`p._s.get('downloads').refresh()`)
  await settle(page, 300)
  check('A3 没有下载失败横幅', await page.locator('#trpg-assistant-root [data-testid=download-banner], [data-testid=download-banner]').count() === 0)
  const logs = await ev(`(await be.library.logs.list({ limit: 20 })).filter((l) => /结算助手|task:convert|task:pair/.test(l.message + l.kind)).map((l) => l.kind + ' ' + l.message)`)
  check('A4 日志里没有「请启动本机结算助手」、没有配对失败', logs.length === 0, logs.join(' | '))
  const pairs = await ev(`(async () => {
    const v = await be.library.currentView()
    const rec = await v.derivedGet('english:cn-official')
    const t0 = performance.now(); const got = await be.library.service.englishPairs('cn-official'); const ms = performance.now() - t0
    return { stored: !!rec, fp: rec?.fingerprint ?? null, located: got.located, ms: Math.round(ms), convert: ${JSON.stringify(states.map((s) => s.convert ?? null))} }
  })()`)
  check('A5 配对表在下载任务里已建好并存进库', pairs.stored && pairs.convert.some((c) => c?.paired === 'cn-official'), JSON.stringify(pairs).slice(0, 300))
  check('A6 之后取配对表直接读（≤500 毫秒，不再现找）', pairs.ms <= 500, `${pairs.ms} ms`)
  await shot('a6-after-download')

  // ---- B 卸载（和界面同一个入口：removalImpactMany → removalExecuteMany）----
  const ADV2 = process.env.ADV2 ?? 'LMoP'
  const only = await ev(`(async () => { const id = be.library.tasks.startAdventure('cn-official', '${ADV2}'); const st = await be.library.tasks.wait(id); return { status: st.status, error: st.error } })()`)
  check('B0 只装中文那份冒险', only.status === 'done', JSON.stringify(only))
  const removeOnly = await ev(`(async () => {
    try {
      const batch = await be.removalImpactMany([{ kind: 'official', setId: 'cn-official', adventureIds: ['${ADV2}'] }])
      const targets = batch.targets.map((t) => t.setId)
      const r = await be.removalExecuteMany(batch)
      const v = await be.library.currentView()
      return { ok: true, targets, done: r.done, left: ((await v.officialState('cn-official'))?.adventures ?? []).includes('${ADV2}') }
    } catch (e) { return { ok: false, error: String(e?.message ?? e), name: e?.name, stack: String(e?.stack ?? '').slice(0, 400) } }
  })()`)
  check('B1 只装了一种语言时卸载：成功、只删这一边', removeOnly.ok && removeOnly.targets.join() === 'cn-official' && !removeOnly.left, JSON.stringify(removeOnly).slice(0, 500))
  const removeBoth = await ev(`(async () => {
    try {
      const batch = await be.removalImpactMany([{ kind: 'official', setId: 'en-official', adventureIds: ['${ADV}'] }])
      const targets = batch.targets.map((t) => t.setId).sort()
      const r = await be.removalExecuteMany(batch)
      const v = await be.library.currentView()
      const has = async (id) => ((await v.officialState(id))?.adventures ?? []).some((x) => x.toLowerCase() === '${ADV}'.toLowerCase())
      return { ok: true, targets, done: r.done, cn: await has('cn-official'), en: await has('en-official') }
    } catch (e) { return { ok: false, error: String(e?.message ?? e), name: e?.name, stack: String(e?.stack ?? '').slice(0, 400) } }
  })()`)
  // ---- C 缺的条目在冒险里：补下载按冒险下（P7-7 a，《冰风谷》那类）----
  const sug = await ev(`be.library.suggestDownloads([{ set: 'cn-official', prop: 'monster', hash: 'nezznar%20the%20black%20spider_lmop', label: '黑蛛' }])`)
  const sb = sug.suggestions[0]?.book
  check('C1 缺的条目来自冒险：补下载建议标明是冒险（按冒险下，不按书号）', sb?.kind === 'adventure' && sb?.id?.toLowerCase() === 'lmop', JSON.stringify(sug).slice(0, 300))
  check('B2 两种语言都装着时从英文那边卸载：两边一起删掉', removeBoth.ok && removeBoth.targets.join() === 'cn-official,en-official' && !removeBoth.cn && !removeBoth.en, JSON.stringify(removeBoth).slice(0, 500))


  // ---- D 缺包提示（读档默认全选已有；这里测存档页 ⚠、人物卡 / 人物页【去下载】、同一份勾选窗、按冒险下载）----
  const REF = { kind: 'item', set: 'cn-official', prop: 'item', hash: '%e8%9c%98%e8%9b%9b%e6%b3%95%e6%9d%96_lmop', label: '蜘蛛法杖（测试）' }
  const made = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const be = ps._s.get('app').svc().backend
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '缺包测试', codeSet: 'cn' }))
    const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'wizard')
    await be.kernel.enter(owner)
    const items = ['race', 'background', 'class'].map((key) => plan[key].ref)
    const r = await camp.backendWrite((k) => be.people.build(k, { name: '缺包者', items }, { category: 'party' }))
    await camp.save()
    return r.built.id
  }, pinia)
  check('D- 造数据：新战役建一个人并存档', !!made, String(made))
  const planted = await ev(`(async () => {
    const owner = camp.owner?.ownerKey
    if (!owner) return { error: '没有当前战役' }
    const add = (k) => { const kernel = typeof k === 'string' ? JSON.parse(k) : k; kernel.actors[0].refs.push(${JSON.stringify(REF)}); return { kernel, text: typeof k === 'string', name: kernel.actors[0].name } }
    const ws = await s.db.workspaces.get(owner)
    const w = add(ws.data.kernel); ws.data.kernel = w.text ? JSON.stringify(w.kernel) : w.kernel; await s.db.workspaces.put(ws)
    const save = (await s.db.saves.toArray()).filter((x) => x.ownerKey === owner && !x.deletedAt).sort((a, b) => b.updatedAt - a.updatedAt)[0]
    const v = add(save.snapshot.kernel); save.snapshot.kernel = v.text ? JSON.stringify(v.kernel) : v.kernel; await s.db.saves.put(save)
    return { person: w.name, save: save.name, saveId: save.id }
  })()`)
  check('D0 测试数据：当前战役和一份存档里的人物引用了没装的冒险里的东西', !planted.error, JSON.stringify(planted))
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await page.getByTestId('save-chip').click()
  await page.getByTestId('save-drawer').waitFor()
  await page.getByTestId('save-missing').first().waitFor({ timeout: 60_000 }).catch(() => {})
  const saveTag = await page.getByTestId('save-missing').allInnerTexts()
  check('D1 存档页：这份存档旁出现「缺 1 个包」', saveTag.length >= 1 && saveTag.some((t) => /缺 1 个包/.test(t)), JSON.stringify(saveTag))
  await shot('d1-save-missing')
  await page.getByTestId('save-missing').first().click()
  await page.getByTestId('missing-packs').waitFor()
  await page.getByTestId('missing-pack').first().waitFor({ timeout: 30_000 })
  const listed = await page.getByTestId('missing-pack').allInnerTexts()
  check('D2 点开是勾选清单：列出《凡戴尔的失落矿坑》（冒险），默认勾上', listed.length === 1 && /失落矿坑.*冒险/.test(listed[0]) && await page.getByTestId('missing-pack').first().locator('input').isChecked(), JSON.stringify(listed))
  await shot('d2-missing-dialog')
  await ev(`p._s.get('modal').close(true)`); await settle(page, 300)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.getByTestId('pp-missing').first().waitFor({ timeout: 60_000 }).catch(() => {})
  const rowTag = await page.getByTestId('pp-missing').allInnerTexts()
  check('D3 人物列表：缺资料的人物卡上有可点的「去下载」', rowTag.length === 1, JSON.stringify(rowTag))
  await shot('d3-roster-missing')
  await page.getByTestId('pp-missing').first().click()
  await page.getByTestId('missing-pack').first().waitFor({ timeout: 30_000 })
  const listed2 = await page.getByTestId('missing-pack').allInnerTexts()
  check('D4 人物卡点开同一份清单', listed2.length === 1 && /失落矿坑/.test(listed2[0]), JSON.stringify(listed2))
  await page.getByTestId('missing-packs-go').click()
  await settle(page, 1500)
  const dlTasks = await ev(`be.library.tasks.list().filter((t) => t.kind === 'adventure' && /lmop/i.test(t.item ?? '')).map((t) => t.id)`)
  check('D5 点【下载】按冒险开始下载（中英一起）', dlTasks.length === 2, JSON.stringify(dlTasks))
  const fin = await ev(`Promise.all(${JSON.stringify(dlTasks)}.map((id) => be.library.tasks.wait(id).then((t) => t.status)))`)
  check('D6 下载完成', fin.every((x) => x === 'done'), JSON.stringify(fin))
  await page.getByTestId('pp-row').filter({ hasText: planted.person }).first().locator('.pp-name-open').click()
  await page.getByTestId('person-page').waitFor()
  const t7 = Date.now()
  await page.getByTestId('ps-missing').waitFor({ state: 'detached', timeout: 15_000 }).catch(() => {})
  const left = await page.getByTestId('ps-missing').count()
  check('D7 装好后人物页的缺资料提示自己消失（不用刷新）', left === 0, `${left}，等了 ${Date.now() - t7} 毫秒`)
  await shot('d7-after-download')

  const bad = errors.filter((e) => !/gendata-nav-adventure-book-index|favicon\.ico|plutonium/.test(e))
  check('Z 页面没有未处理的错误', bad.length === 0, bad.slice(0, 3).join(' | '))
} catch (e) {
  check('脚本跑完', false, String(e?.stack ?? e).slice(0, 600))
  await shot('zz-error').catch(() => {})
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
console.log(failures.length ? `FAILED ${failures.length}` : 'ALL PASS')
process.exit(failures.length ? 1 : 0)
