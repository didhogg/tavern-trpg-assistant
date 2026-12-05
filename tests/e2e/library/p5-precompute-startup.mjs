// 真实插件启动和安装入口，使用已装官方资料的浏览器副本。ADVENTURE=1 另跑联网下载。
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { writeFile } from 'node:fs/promises'
import { engines, freshProfile, work } from './chain-common.mjs'
import { P } from './p55-ui-common.mjs'
import { root, startStatic } from './static.mjs'
import { startCompanion } from '../../../tools/run-precompute-companion.mjs'

const engine = process.env.ENGINE ?? 'chrome'
const downloadAdventure = process.env.ADVENTURE === '1'
const downloadBrew = !!process.env.BREW
const fullBrew = process.env.BREW === 'full'
const [, browser, options] = engines.find(([name]) => name === engine)
const profile = freshProfile(join(work, `profile-b2-8a-${engine}`), join(work, `profile-precompute-startup-${process.pid}`))
const { server, url } = await startStatic({ port: 47318 })
const origin = new URL(url).origin
const remote = process.env.COMPANION === '1'
const companion = remote ? await startCompanion({
  root, origin, port: 0,
  jobRunner: fullBrew ? undefined : (page, args) => page.evaluate(async ([args, brew]) => {
    const { runJob } = await import('/dist/precompute-runner.js')
    return runJob({ ...args, progress: window.companionProgress }, { limit: 3, ...(brew ? { set: 'en-brew' } : {}) })
  }, [args, downloadBrew]),
}) : null
let ctx
try {
  ctx = await browser.launchPersistentContext(profile, options)
  await ctx.route((u) => u.origin !== origin && u.origin !== `http://127.0.0.1:${companion?.config.port}` && !(downloadAdventure && u.href.includes('/5etools-mirror-3/5etools-src')), (route) => route.abort())
  if (companion) await ctx.route('**/precompute-companion.local.json', route => route.fulfill({ json: companion.config }))
  const page = await ctx.newPage()
  page.setDefaultTimeout(30000)
  const ready = () => page.waitForFunction(`!!(${P})._s.get('app')?.booted`)
  await page.goto(url)
  await ready()
  // 旧版装完英文资料后写的中英全量待办。刷新带它们的库，走正式启动。
  const at = Date.now()
  await page.evaluate(async ([pin, at]) => {
    const lib = eval(pin)._s.get('app').svc().backend.library
    await lib.db.derived.bulkPut(['cn', 'en'].map((codeSet) => ({ key: `kc-pending:${codeSet}`, fingerprint: '', value: { at }, savedAt: at })))
  }, [P, at])
  await page.reload({ waitUntil: 'domcontentloaded' })
  await ready()
  const startup = await page.evaluate(async (pin) => {
    const lib = eval(pin)._s.get('app').svc().backend.library
    await lib.ready
    return lib.precomputeQueue.state()
  }, P)
  assert.deepEqual(startup, { running: null, pending: [], last: null }, '重新打开酒馆时，旧待办不启动全量换算')
  console.log(`PASS ${engine}：带两轮旧待办启动，没有开启换算`)

  if (downloadBrew) {
    assert.ok(companion, '自制包下载回归必须使用独立助手')
    const fixture = new URL('/p5-companion-brew-fixture.json', url).href
    const body = await page.evaluate(async pin => {
      const lib = eval(pin)._s.get('app').svc().backend.library
      const spell = (await lib.service.query('en-official', 'spell', { source: 'PHB' }))[0].item
      return { _meta: { sources: [{ json: 'CompanionTest', full: 'Companion Test', abbreviation: 'CT' }] },
        spell: [{ ...spell, name: 'Companion Test Spell', source: 'CompanionTest' }] }
    }, P)
    await ctx.route(fixture, route => route.fulfill({ json: body }))
    const brew = await page.evaluate(async ([pin, url]) => {
      const lib = eval(pin)._s.get('app').svc().backend.library
      lib.precompute.run = async () => { throw new Error('酒馆不能在界面进程换算') }
      const stages = []
      const before = await lib.currentView()
      const started = performance.now()
      const taskId = lib.tasks.startBrew('en-brew', url, async (signal, report) => {
        await lib.service.brewAddUrl('en-brew', url, (stage, i, n) => {
          if (!stages.includes(stage)) stages.push(stage)
          report(stage, n ? i / n : null)
        }, signal)
        return null
      })
      const task = await lib.tasks.wait(taskId)
      const view = await lib.currentView()
      const rows = await lib.service.query('en-brew', 'spell', { source: 'CompanionTest' })
      const { last } = lib.precomputeQueue.state()
      return { task, stages, ms: performance.now() - started, published: view.id !== before.id, ref: { set: 'en-brew', prop: 'spell', hash: rows[0]?.hash },
        report: last }
    }, [P, fixture])
    assert.ok(brew.published && brew.ref.hash && brew.stages.includes('convert'), JSON.stringify(brew))
    assert.equal(brew.report.done, brew.report.total, JSON.stringify(brew.report))
    assert.equal(brew.report.excludedBrews.length, 0)
    assert.ok(brew.report.converted > 0)
    // 全库如果有作者本来就不支持的条目，任务要说清楚哪些没算完。
    assert.equal(brew.task.status, brew.report.complete ? 'done' : 'failed')
    await companion.close()
    await page.reload({ waitUntil: 'domcontentloaded' })
    await ready()
    const cached = await page.evaluate(async ([pin, ref]) => {
      const backend = eval(pin)._s.get('app').svc().backend
      const ownerKey = 'char:precompute-brew-test.png'
      await backend.starter.startCampaign({ ownerKey, ownerLabel: '换算测试', name: '换算测试', ruleId: 'dnd5e2014', codeSet: 'en', picks: [] })
      const rows = await backend.kernel.entries(ownerKey, [ref])
      if (rows.status !== 'complete') throw new Error(rows.error)
      const { session } = await backend.kernel.session(ownerKey)
      const cache = backend.library.db.derived.where('key').startsWith('kc:')
      const count = await cache.count()
      try {
        const result = await session.call('importForBuild', ref.prop, rows.rows[0].entry)
        return { status: result.status, newRows: (await cache.count()) - count }
      } finally { await backend.kernel.close(ownerKey) }
    }, [P, brew.ref])
    assert.deepEqual(cached, { status: 'complete', newRows: 0 })
    await writeFile(join(work, `p5-precompute-companion-brew-${engine}.json`), JSON.stringify({ brew, cached }, null, 2))
    console.log(`PASS ${engine}：自制包下载后刷新，以缓存换算新法术（处理 ${brew.report.done} 条，${brew.report.failed.length} 条作者换算失败）`)
    process.exitCode = 0
  } else {
    const result = await page.evaluate(async ([pin, at, downloadAdventure, remote]) => {
      const lib = eval(pin)._s.get('app').svc().backend.library
      const set = 'en-official'
      const before = await lib.currentView()
      const state = await before.officialState(set)
      if (state?.status !== 'installed') throw new Error('测试资料库未装英文官方资料')
      const directory = await lib.directory.get('en')
      const picks = directory.adventures.filter((a) => directory.adventureFiles[a.id]).map((a) => ({ set, id: a.id }))
      const estimates = downloadAdventure ? (await lib.estimate({ sets: [], adventures: picks })).adventures.items : []
      const adventure = estimates.filter((a) => !a.downloaded && a.bytes > 0).sort((a, b) => a.bytes - b.bytes)[0]
      if (downloadAdventure && !adventure) throw new Error('找不到可补装的官方冒险')
      const book = directory.books.find((b) => !state.books || state.books.includes(b.id))
      if (!adventure && !book) throw new Error('测试资料库缺英文官方书')
      const monster = (await lib.service.query(set, 'monster', { source: 'MM' })).find((row) => row.hash && !row.item.spellcasting && !row.item.legendary)
      if (!monster) throw new Error('测试资料库缺《怪物图鉴》')
      const ref = { set, prop: 'monster', hash: monster.hash }
      const calls = []
      // 只缩小真实换算的样本。仍走正式安装、作者导入、写入缓存和完成状态。
      if (!remote) {
        const candidates = lib.precompute.candidates.bind(lib.precompute)
        lib.precompute.candidates = async (props, codeSet, view, noEnglish, signal, _limit, mode) => codeSet === 'en'
          ? [{ prop: 'monster', entry: monster.item, name: monster.item.name, ref, altId: null, source: monster.source }]
          : candidates(props, codeSet, view, noEnglish, signal, 1, mode)
        const run = lib.precompute.run.bind(lib.precompute)
        lib.precompute.run = async (opts) => { calls.push(opts.codeSet); return run({ ...opts, limit: 1 }) }
      }
      if (remote) {
        lib.precompute.run = async () => { throw new Error('酒馆不能在界面进程换算') }
        for (const start of ['kc:', 'kc-meta:', 'kc-failed:']) await lib.db.derived.where('key').startsWith(start).delete()
      }
      const task = adventure ? lib.tasks.startAdventure(set, adventure.id) : lib.tasks.startOfficial(set, { books: [book.id] })
      let last = performance.now()
      let maxGap = 0
      let installGap = 0
      let ticks = 0
      let preparingSettlement = false
      const timer = setInterval(() => {
        const now = performance.now()
        const state = lib.tasks.get(task)
        if (!preparingSettlement) installGap = Math.max(installGap, now - last)
        preparingSettlement = ['open-kernel', 'convert'].includes(state?.progress.stage)
        if (preparingSettlement) {
          maxGap = Math.max(maxGap, now - last)
          ticks++
        }
        last = now
      }, 50)
      const installed = await lib.tasks.wait(task).finally(() => clearInterval(timer))
      const queue = lib.precomputeQueue.state()
      const markers = await lib.db.derived.where('key').startsWith('kc-pending:').toArray()
      const corpus = adventure ? await lib.service.corpus(set, directory.adventureProp, adventure.id) : null
      return { status: installed.status, error: installed.error ?? installed.convertError, kind: installed.kind, published: before.id !== (await lib.currentView()).id, calls, queue: { running: queue.running, pending: queue.pending }, newMarkers: markers.filter((r) => r.savedAt > at).length, corpus: !!corpus, ref, reports: installed.convert, maxGap, installGap, ticks }
    }, [P, at, downloadAdventure, remote])
    assert.equal(result.status, 'done', JSON.stringify(result))
    assert.equal(result.published, true, '安装确实发布了资料版本')
    assert.ok(remote ? result.reports?.some(r => r.codeSet === 'en' && r.done > 0) : result.calls.includes('en'), '安装结束前已经准备英文结算缓存')
    assert.deepEqual(result.queue, { running: null, pending: [] }, '安装报告完成时换算已结束')
    assert.equal(result.newMarkers, 0, '不用留下重开时会续跑的全量待办')
    if (remote) assert.ok(result.ticks > 0 && result.maxGap < 1000, `准备结算时界面最久 ${result.maxGap}ms 没响应`)
    if (downloadAdventure) assert.equal(result.corpus, true, '冒险正文可读')
    console.log(`PASS ${engine}：${result.kind} 缓存准备结束才标完成（发布前最长界面间隔 ${Math.round(result.installGap)}ms，准备结算阶段 ${Math.round(result.maxGap)}ms）`)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await ready()
    if (remote) await companion.close()

    const failedScripts = new Set()
    page.on('requestfailed', (request) => {
      if (request.resourceType() === 'script') failedScripts.add(new URL(request.url()).pathname)
    })
    page.on('response', (response) => {
      if (!response.ok() && response.request().resourceType() === 'script') failedScripts.add(new URL(response.url()).pathname)
    })
    const use = await page.evaluate(async ([pin, seedRef, remote]) => {
      const backend = eval(pin)._s.get('app').svc().backend
      const ownerKey = 'char:precompute-startup-test.png'
      await backend.starter.startCampaign({ ownerKey, ownerLabel: '换算测试', name: '换算测试', ruleId: 'dnd5e2014', codeSet: 'en', picks: [] })
      const lib = backend.library
      const cache = lib.db.derived.where('key').startsWith('kc:')
      const ref = remote ? await (async () => {
        const view = await lib.currentView()
        const { fingerprint } = await lib.precompute.identity('en', view)
        const props = await lib.precompute.importableProps(async () => { throw new Error('下载时未备好作者导入列表') }, 'en', view, fingerprint)
        const rows = await lib.precompute.candidates(props, 'en', view, [], undefined, 1)
        return rows[0]?.ref ?? seedRef
      })() : seedRef
      const before = new Set(await cache.primaryKeys())
      try {
        const run = async () => {
          if (!remote || ref.prop === 'monster') return backend.kernel.createActors(ownerKey, [ref])
          const { session } = await backend.kernel.session(ownerKey)
          const entries = await backend.kernel.entries(ownerKey, [ref])
          if (entries.status !== 'complete') throw new Error(entries.error)
          return session.call('importForBuild', ref.prop, entries.rows[0].entry)
        }
        const first = await run()
        const written = (await cache.primaryKeys()).filter((key) => !before.has(key))
        const second = await run()
        return { first: first.status, second: second.status, error: first.error ?? second.error, written: written.length, secondWritten: (await cache.primaryKeys()).filter((key) => !before.has(key)).length }
      } finally {
        await backend.kernel.close(ownerKey)
      }
    }, [P, result.ref, remote]).catch((error) => { throw new Error(`${error.message}，加载失败的脚本：${[...failedScripts].join('、')}`, { cause: error }) })
    assert.equal(use.first, 'complete', JSON.stringify(use))
    assert.equal(use.second, 'complete', JSON.stringify(use))
    assert.equal(use.written, 0, '刷新后首次使用直接命中安装时写的缓存')
    assert.equal(use.secondWritten, 0, '重复使用仍然复用缓存')
    console.log(`PASS ${engine}：刷新后首次使用已命中缓存`)
    await writeFile(join(work, `p5-precompute-${remote ? "companion" : "local"}-${result.kind}-${engine}.json`), JSON.stringify({ result, use }, null, 2))
  }
} finally {
  await ctx?.close()
  if (companion) await companion.close()
  server.close()
}
