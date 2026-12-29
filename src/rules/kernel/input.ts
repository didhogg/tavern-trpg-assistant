// 结算小窗的启动输入（蓝图 §3.1）：系统、模块、版本信息全部从插件自带的 vendor/foundry/ 读，
// 由录制工具生成的 manifest.json 说了算（用哪个系统、启用哪些模块），这里不写死名单。
import type { KernelInput } from './frame/world'
import { hashValue } from '../../core/hash'
import { sha256Hex } from '../../core/hash'
import { ruleKernel } from './adapters'
import { officialSourceOf } from '../../library/sources'
import { applyLangPack, readLangPacks } from './lang-packs'
import registry from '../../library/sources.json'

interface VendorManifest {
  release: KernelInput['release']
  /** 例："dnd5e 6.1.0"。 */
  system: string
  /** 模块编号 → 版本。 */
  modules: Record<string, string>
  /** Foundry 核心样式表（tools/vendor-foundry-css.mjs 登记）。 */
  styles?: string[]
}

/**
 * 结算模式：结算内核只算数、不要图片（图片只存链接，见设计）。Plutonium 导入时为了给条目配图，
 * 会把 dnd5e 自带资料包整包读进来逐条校验（怪物第一次导入约 8 秒，全花在这里）。
 * 这里只用 Plutonium 自己的官方选项关掉“为找图读资料包”，不碰规则数据的合并；
 * 已用 8 类 246 条真实条目比对：关前关后除图片外逐项一致（tests/e2e/library/kernel-mode.mjs）。
 * Plutonium 启动时读世界设置 plutonium.config，缺的项自动补默认值。加一项 = 加一行。
 */
/** 墙和灯的数据仓库和书的版本锁在一起（library/sources.json）：上游改了网格，旧书配新墙会错位。 */
export const SCENE_DATA_URL = `https://raw.githubusercontent.com/${registry.plutoniumScenes.repo}/${registry.plutoniumScenes.commit}`

const KERNEL_MODE_SETTINGS: Record<string, unknown> = {
  'plutonium.config': {
    // 结算小窗离线自足：不加载作者站点的 prerelease/homebrew 索引（会去 GitHub，断网报错）。
    // 放在 import 组里让作者自己的配置迁移搬到 dataSources；直接写 dataSources 会被默认值盖掉。
    import: { isSkipCompendiumImageFetch: true, isNoPrereleaseBrewIndexes: true },
    importCreature: { isUseTokenImageAsPortrait: true },
    importVehicle: { isUseTokenImageAsPortrait: true },
    importObject: { isUseTokenImageAsPortrait: true },
    importMap: { baseSideDataUrl: SCENE_DATA_URL },
  },
}

async function readJson<T>(pluginRoot: URL, path: string, fetchImpl: typeof fetch): Promise<T> {
  const response = await fetchImpl(new URL(`vendor/foundry/${path}`, pluginRoot))
  if (!response.ok) throw new Error(`读取结算内核文件失败（${response.status}）：${path}`)
  return response.json() as Promise<T>
}

async function readManifests(pluginRoot: URL, fetchImpl: typeof fetch) {
  const manifest = await readJson<VendorManifest>(pluginRoot, 'manifest.json', fetchImpl)
  const [systemId] = manifest.system.split(' ')
  const [system, modules] = await Promise.all([
    readJson<unknown>(pluginRoot, `systems/${systemId}/system.json`, fetchImpl),
    Promise.all(Object.keys(manifest.modules).map(id => readJson<unknown>(pluginRoot, `modules/${id}/module.json`, fetchImpl))),
  ])
  return { manifest, system, modules }
}

/** 一个战役一个世界：世界编号用战役的 ownerKey，人物由重建/建卡放进去，所以启动时世界是空的。 */
export async function kernelInput(opts: {
  pluginRoot: URL
  rule: string
  world: { id: string; title: string }
  /** 战役资料集。日常小窗仍从资料集取默认显示语言。 */
  codeSet?: string
  /** 小窗界面语言（不给 = 按资料集的语言）。 */
  uiLanguage?: string
  fetchImpl?: typeof fetch
  /** 小窗给人看（开发工具 tools/p6-ref 参考实录用）：带上 Foundry 核心样式表的登记，小窗启动时挂样式。 */
  display?: boolean
}): Promise<KernelInput> {
  const fetchImpl = opts.fetchImpl ?? fetch
  const kernel = ruleKernel(opts.rule)
  if (!kernel) throw new Error(`结算内核还不支持这个规则：${opts.rule}`)
  const settings = kernel.settings
  const [{ manifest, system, modules }, langs, frame] = await Promise.all([
    readManifests(opts.pluginRoot, fetchImpl),
    readLangPacks(opts.pluginRoot, fetchImpl),
    fetchImpl(new URL('dist/kernel-frame.js', opts.pluginRoot)).then(response => response.text()),
  ])
  // 小窗的界面语言：这套资料集的语言有语言包就登记进清单（官方客户端缺的键回退英文），没有就和以前一样是英文
  const uiLanguage = opts.uiLanguage ?? (opts.codeSet ? officialSourceOf(opts.codeSet).lang : 'en')
  const { language, packHash, worldLanguages } = applyLangPack(uiLanguage, langs, system, modules)
  const allSettings = { ...KERNEL_MODE_SETTINGS, ...settings }
  // 换算缓存按小窗跑的模块版本算（和删私人完整版之前一样用清单上的版本，已有缓存照常命中）
  const cacheKey = hashValue({ release: manifest.release, system: manifest.system, modules: manifest.modules, settings: allSettings, rule: opts.rule, frame: sha256Hex(frame), lang: packHash, ...(worldLanguages ? { worldLang: worldLanguages.map(l => l.path) } : {}) })
  return {
    ...(opts.display ? { display: { styles: manifest.styles ?? [] } } : {}),
    system, modules, release: manifest.release,
    world: worldLanguages ? { ...opts.world, languages: worldLanguages } : opts.world,
    userId: 'kernelGM00000000', worldTime: 0, language,
    settings: allSettings,
    cacheKey,
    documents: { actors: [] },
  }
}
