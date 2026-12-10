// 自制内容的解析（D2-P2 B1 设计 §8.4：装、删、更新自制之后"重开小窗 → 重跑解析"）。
// 和官方的全量解析一样：按作者加载器登记表逐类调作者加载器（读已装自制用 pCacheAndGetAllBrew），结果原样存进库。
// P5 T1/T3：解析写进准备版本；旧的解析结果不删，先写删除记号把父层挡住，失败时旧版本仍可读。
import { buildAlternatives, altsKey, type AltIndex } from './alternatives'
import { brewDepsKey, brewWorld, loadBrewDeps, propPrint, reusableProps, type BrewDeps } from './brew-reuse'
import { precomputeSource, preKey, rebasePrecompute, type PrecomputeReport } from './cache'
import type { LibraryDatabase } from './db'
import { parsedKey } from './install'
import type { AuthorFrame } from './runtime/host'
import type { LibraryView } from './revision'
import type { SourceEntry } from './sources'

/** 自制里的书 / 冒险目录：类别（book / adventure）→ 每本的编号、名称、来源、作者编号。 */
export interface CorpusRow { id: string; name: string; source: string; hash: string }
export type BrewCorpora = Record<string, CorpusRow[]>
export const brewCorporaKey = (brewSetId: string): string => `corpora:${brewSetId}`

export interface BrewParseReport {
  source: string
  /** 已装的自制包（作者包头）。 */
  installed: Array<Record<string, unknown>>
  parse: {
    props: Record<string, { count: number; noHash: number }>
    notRun: Array<{ props: string[]; reason: string }>
    errors: Array<{ prop: string; error: string }>
    /** 自制里的书和冒险正文（B-29）：每类解析了几本、失败的。 */
    corpora: Record<string, { count: number; failed: Array<{ id: string; error: string }> }>
    /** 解析期间作者自己报的错误原文（例：自制内容引用了找不到的条目）。内容问题归自制作者，原样交给体检。 */
    authorErrors: string[]
    /** 作者明确找不到的依赖来源与需要它的包。有它就不发布（修法 A，P5 T6）。 */
    missingDeps?: Array<{ source: string; packs: Array<{ docIdLocal: string; filename: string | null }> }>
  }
  /** 同编号挂备选（P3-1）：挂了几条、取备选失败的。 */
  alternatives: { targets: number; errors: AltIndex['errors'] }
  /** 改完自制后重算的离线缓存（配图描述、屏蔽标记）。 */
  precompute?: PrecomputeReport
  /** T2 换算段失败原因（不冒充作者解析错误）。 */
  precomputeError?: string
  ms: number
  /** 各段用时（毫秒，P7-8 ④ 查慢用）：标记旧结果、开小窗、合并检查、逐类解析、书 / 冒险正文、同编号备选、离线缓存。 */
  stages?: Record<string, number>
  /** P7-9 ①：作者读过的原文都没变、沿用上一版结果的类。 */
  reused?: string[]
}

const msg = (e: unknown): string => (e instanceof Error ? e.message : String(e))

/**
 * 用一个新开的小窗在准备版本里重解析这套程序已装的自制内容；旧版本数据不删。
 * P7-9 ①：作者读过的原文都没变的类沿用上一版结果（brew-reuse.ts），只重解析受影响的类。
 */
export async function parseBrew({ source, db, view, openFrame, openFrameIn }: {
  source: SourceEntry
  db: LibraryDatabase
  view: LibraryView
  openFrame: () => Promise<AuthorFrame>
  openFrameIn: (kvScope: string) => Promise<AuthorFrame>
}): Promise<BrewParseReport> {
  const t0 = Date.now()
  const report: BrewParseReport = { source: source.id, installed: [], parse: { props: {}, corpora: {}, notRun: [], errors: [], authorErrors: [] }, alternatives: { targets: 0, errors: [] }, ms: 0, stages: {}, reused: [] }
  let lap = Date.now()
  const stage = (name: string): void => { const now = Date.now(); report.stages![name] = (report.stages![name] ?? 0) + now - lap; lap = now }
  const corpora: BrewCorpora = {}
  const frame = await openFrame()
  stage('frame')
  try {
    report.installed = (await frame.call('brewInstalled')).map((b) => b.head)
    // 先让作者合并一次，接住本来会丢给网页的错误，避免发布被置空的自制库。
    const merge = await frame.call('brewMergeCheck')
    if (!merge.ok) {
      if (merge.missing.length) report.parse.missingDeps = merge.missing
      report.parse.errors.push({ prop: '*', error: `自制包合并失败：${merge.error ?? ''}` })
      return report
    }
    stage('merge')
    // 先记下这一版的已装清单：离线缓存的「资料基线」按它算（以前解析完才写，刚算的缓存一发布就被判过期）
    await view.derivedPut(`audit:${source.id}`, 'brew', report)
    const prints = await frame.call('brewPropPrints')
    const world = await brewWorld(source, view)
    const prev = await loadBrewDeps(view, source.id)
    const stored = new Set([...(await view.derivedKeys(`parsed:${source.id}:`)).keys()].map((k) => k.slice(`parsed:${source.id}:`.length)))
    const keep = reusableProps(prev, world, prints, stored)
    report.reused = [...keep].sort()
    // 记录名：整类用类别名，书 / 冒险正文用 corpus:<类>:<编号>（= 解析结果键去掉 parsed:<源>: 前缀）
    const kept = new Set([...keep].flatMap((n) => n.startsWith('corpus:') ? [`parsed:${source.id}:${n}`] : [parsedKey(source.id, n), preKey(source.id, 'fluff', n), preKey(source.id, 'excluded', n)]))
    stage('prints')
    const records: BrewDeps['props'] = {}
    // 给父层的旧结果写删除记号（沿用的类除外）；下面解析成功再写新结果（某一类没了也不会把旧结果带回来）
    for (const prefix of [`parsed:${source.id}:`, `pre:${source.id}:`, brewCorporaKey(source.id), altsKey(source.id)]) {
      const old = await view.derivedKeys(prefix)
      for (const key of old.keys()) if (!kept.has(key)) await view.derivedDelete(key)
    }
    stage('mark')
    for (const loader of await frame.call('loaders')) {
      if (loader.kind === 'corpus') {
        // 自制里的书和冒险（B-29）：目录取自作者合并后的自制数据，正文走作者加载器（和官方书同一条 parseCorpus）。本地文件，没有"按需下载"
        const prop = loader.props[0]
        const entry: BrewParseReport['parse']['corpora'][string] = (report.parse.corpora[prop] = { count: 0, failed: [] })
        const listed: CorpusRow[] = []
        try {
          for (const it of await frame.call('brewCorpusList', prop, loader.page!)) {
            const name = `corpus:${prop}:${it.id}`
            try {
              const before = prev?.props[name]
              if (keep.has(name) && before) {
                records[name] = before
              } else {
                await frame.call('traceStart')
                await view.derivedPut(parsedKey(source.id, prop, it.id), 'brew', await frame.call('parseCorpus', loader.page!, it.source, it.hash))
                const reads = [...new Set([prop, ...(await frame.call('traceTake'))])]
                records[name] = { reads, print: propPrint(world, name, reads, prints), count: 1, noHash: 0 }
              }
              listed.push(it)
              entry.count++
            } catch (e) {
              entry.failed.push({ id: it.id, error: msg(e) })
            }
          }
          if (listed.length) corpora[prop] = listed
        } catch (e) {
          report.parse.errors.push({ prop, error: msg(e) })
        }
        stage('corpus')
        continue
      }
      for (const prop of loader.props) {
        if (prop.startsWith('raw_')) continue
        const before = prev?.props[prop]
        if (keep.has(prop) && before) {
          records[prop] = before
          report.parse.props[prop] = { count: before.count, noHash: before.noHash }
          continue
        }
        try {
          await frame.call('traceStart')
          const parsed = await frame.call('parseBrewProp', prop)
          const reads = await frame.call('traceTake')
          if (!parsed.items.length) continue
          await view.derivedPut(parsedKey(source.id, prop), 'brew', parsed)
          const noHash = parsed.hashes.filter((h) => h === null).length
          report.parse.props[prop] = { count: parsed.items.length, noHash }
          records[prop] = { reads: [...new Set([prop, ...reads])], print: '', count: parsed.items.length, noHash }
        } catch (e) {
          report.parse.errors.push({ prop, error: msg(e) })
        }
        stage(`prop:${prop}`)
      }
    }
    await view.derivedPut(brewCorporaKey(source.id), 'brew', corpora)
    report.parse.authorErrors = await frame.call('frameErrors')
    stage('corpus')
    const alts = await buildAlternatives({ source, db, view, frame, openFrameIn })
    report.alternatives = { targets: Object.keys(alts.targets).length, errors: alts.errors }
    stage('alternatives')
    // 离线缓存：重解析过的类重算（同时记作者读了哪些类）；沿用的类只改资料基线章
    for (const [prop, rec] of Object.entries(records)) {
      if (keep.has(prop) || prop.startsWith('corpus:')) continue
      try {
        await frame.call('traceStart')
        const pre = await precomputeSource({ source, db, frame, view, prop, fluff: true, excluded: true, search: false })
        rec.reads = [...new Set([...rec.reads, ...(await frame.call('traceTake'))])]
        rec.print = propPrint(world, prop, rec.reads, prints)
        report.precompute = report.precompute
          ? { ...report.precompute, props: report.precompute.props + pre.props, fluff: report.precompute.fluff + pre.fluff, excluded: report.precompute.excluded + pre.excluded, ms: report.precompute.ms + pre.ms }
          : pre
      } catch (e) {
        report.precomputeError = msg(e)
      }
    }
    await rebasePrecompute(source, db, view, [...keep].filter((n) => !n.startsWith('corpus:')))
    await view.derivedPut(brewDepsKey(source.id), 'brew', { world, props: records } satisfies BrewDeps)
    stage('precompute')
  } finally {
    frame.close()
  }
  report.ms = Date.now() - t0
  await view.derivedPut(`audit:${source.id}`, 'brew', report)
  return report
}
