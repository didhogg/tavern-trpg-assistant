import type { LibraryView } from '../../library/revision'
import type { LibraryService } from '../../library/service'
import { BrewPacks } from '../../library/brew-packs'
import { brewSourceOf, kernelDataSource } from '../../library/sources'
import { withTimeout } from '../../library/service-brew'
import { hashValue } from '../../core/hash'
import { libraryBrews, type PreparedBrew } from './brews'
import { BREW_FILE_DIR, libraryData, startKernel, type KernelInput, type KernelSession } from './host'
import type { FileProvider } from '../../library/files'
import type { KernelBrewReport, KnownBrewCheck } from './frame/brew-input'

/**
 * 交给结算小窗的自制包（拍平「复制」后的副本）。结果只由「这一版库 + 语言」决定（已发布的库版本不可变），
 * 所以按版本记在库的派生表里：同一版库重开小窗直接用，不再开作者小窗逐包拍平（P7-7 ⑦，真机开机省约 2 秒）。库一改就是新版本，自然重算。
 */
export async function prepareKernelBrews(service: LibraryService, view: LibraryView, codeSet: string): Promise<{ brews: PreparedBrew[]; itemMasteries: unknown[] }> {
  const cacheable = view.published && !view.legacy
  const key = `kernel-brews:${codeSet}`
  if (cacheable) {
    const hit = await view.derivedGet(key)
    if (hit?.fingerprint === view.id && hit.value) return hit.value as { brews: PreparedBrew[]; itemMasteries: unknown[] }
  }
  const out = await prepareKernelBrewsNow(service, view, codeSet)
  if (cacheable) await view.derivedPut(key, view.id, out).catch((e: unknown) => console.warn('[trpg-assistant] 记下结算用自制包没成功（下次开机重算）', e))
  return out
}

async function prepareKernelBrewsNow(service: LibraryService, view: LibraryView, codeSet: string): Promise<{ brews: PreparedBrew[]; itemMasteries: unknown[] }> {
  const brews = await libraryBrews(view, codeSet, async () => ({
    packs: await new BrewPacks(service).list(brewSourceOf(codeSet).id, view),
    flatten: async (body, sources, includedSources) => (await service.frameOf(codeSet, view)).call('flattenCopies', body, sources, { officialOnly: true, includedSources }),
  }))
  const itemMasteries = brews.length && codeSet !== kernelDataSource().codeSet
    ? (await (await service.frameOf(codeSet, view)).call('parseProp', 'itemMastery')).items
    : []
  return { brews, itemMasteries }
}

export async function openKernel(opts: {
  pluginRoot: URL
  container: HTMLElement
  files: FileProvider
  view: LibraryView
  fetchImpl?: typeof fetch
  timeoutMs?: number
  input: KernelInput
  brews: PreparedBrew[]
  itemMasteries: unknown[]
  /** 小窗给人看（铺满 container；开发工具 tools/p6-ref 参考实录用）。 */
  visible?: boolean
}): Promise<{ session: KernelSession; boot: unknown; report: KernelBrewReport; brewFingerprint: string | undefined; brewFiles: string[]; stages: Record<string, number> }> {
  // 作者收下的自制包按文件供应（host.ts file）：作者自己的「额外自制文件」入口按地址读
  const brewFiles = new Map<string, string>()
  const stages: Record<string, number> = {}
  let t = performance.now()
  const lap = (name: string): void => { const now = performance.now(); stages[name] = Math.round(now - t); t = now }
  const session = await startKernel({ ...opts, data: libraryData(opts.files, opts.view), timeoutMs: opts.timeoutMs ?? 180_000, moduleRoots: opts.input.moduleRoots, brewFiles })
  lap('小窗载入')
  try {
    const { boot, report } = await withTimeout(async () => {
      const boot = await session.boot(opts.input)
      lap('规则启动')
      const known = opts.brews.length ? await knownBrewCheck(opts.view, opts.input) : null
      const report = opts.brews.length ? await session.call('loadBrews', opts.brews, opts.itemMasteries, known) : { loaded: [], flattened: 0, excluded: [] }
      if (opts.brews.length && !known) await rememberBrewCheck(opts.view, opts.input, report)
      lap('载入自制')
      return { boot, report }
    }, '准备结算资料', opts.timeoutMs)
    const loaded = new Set(report.loaded)
    const accepted = opts.brews.filter(({ doc }) => loaded.has(doc.head.docIdLocal))
    const docs = accepted.map(({ doc }) => doc.body)
    for (const { doc } of accepted) brewFiles.set(`${BREW_FILE_DIR}${doc.head.docIdLocal}/${(doc.head.filename || `${doc.head.docIdLocal}.json`).replace(/[\\/]/g, '_')}`, JSON.stringify(doc.body))
    return { session, boot, report, brewFingerprint: docs.length ? hashValue([opts.itemMasteries, docs]) : undefined, brewFiles: [...brewFiles.keys()], stages }
  } catch (e) {
    session.close()
    throw e
  }
}

/** 自制包试算结果按「已发布库版本 + 结算内核版本」记住（brew-input.ts KnownBrewCheck）；旧格式库不记。 */
const BREW_CHECK_KEY = 'kernel-brew-check'
const brewCheckPrint = (view: LibraryView, input: KernelInput): string => `${view.id}|${input.cacheKey ?? hashValue(input)}`
async function knownBrewCheck(view: LibraryView, input: KernelInput): Promise<KnownBrewCheck | null> {
  if (!view.published || view.legacy) return null
  const hit = await view.derivedGet(`${BREW_CHECK_KEY}:${input.language}`).catch(() => undefined)
  return hit?.fingerprint === brewCheckPrint(view, input) ? hit.value as KnownBrewCheck : null
}
async function rememberBrewCheck(view: LibraryView, input: KernelInput, report: KernelBrewReport): Promise<void> {
  if (!view.published || view.legacy) return
  const value: KnownBrewCheck = { loaded: report.loaded, excluded: report.excluded.map((x) => ({ docIdLocal: x.docIdLocal, reason: x.reason })) }
  await view.derivedPut(`${BREW_CHECK_KEY}:${input.language}`, brewCheckPrint(view, input), value).catch((e: unknown) => console.warn('[trpg-assistant] 记下自制包试算结果没成功（下次开机重算）', e))
}
