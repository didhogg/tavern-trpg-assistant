// 只在已核对的 Plutonium 版本借建卡组件。原件仍在 vendor；附给小窗的模块只增加出口。
/* eslint-disable @typescript-eslint/no-explicit-any -- 锁定的作者模块没有类型声明 */
import { sha256Hex } from '../../../core/hash'

const BUNDLE_SHA = '13b1a03b99eab99f4b078e11075c7092c175a365d076d5319914f376c583e245'
const EXPORTS = [
  'Charactermancer_FeatureOptionsSelect',
  'Charactermancer_AdditionalFeatsSelect',
  'StatGenUtilAdditionalFeats',
  'DataPrimerFauxFeatureClassSubclassFeat',
  'DataPrimerFauxFeatureClassSubclassOptionalfeature',
  'UtilDataConverter',
  'Config',
  'Charactermancer_AvailableProficiencyManager',
  'CharactermancerFeatureSubCompManagerProficiencyOtherBase',
  'Charactermancer_ItemMasteries_Util',
  'Charactermancer_Class_Util',
  'Charactermancer_OtherProficiencySelect',
  'Charactermancer_ExpertiseSelect',
  'Charactermancer_ImmResVulnSelect',
  'UtilAdvancementsEntry',
  'UtilAdvancements',
  'ComponentUiUtil',
  'veE',
  'EQUIPMENT_TYPE_EXPANDERS',
  'UtilEntityItem',
  // 作者问玩家的两个总入口（导入到人物的问答桥 author-ask.ts 接住它们）
  'UtilApplications',
  'InputUiUtil',
  // 作者自己画窗口等玩家的两种（起始装备、属性提升 / 专长），问答期间不画、由问答桥作答
  'EquipmentApp',
  'ActorAbilityScoreIncrease',
  // 作者给背景特性起名的规则（去掉条目名前的「Feature:」）：取名出口按编号在背景条目里定位时照它
  'UtilEntityBackgroundFeature',
  // 背景特性三种用法里「自定义背景」没有「用本背景特性」这一项（作者 Charactermancer_Background_Features.render）
  'UtilsEntityBackground',
  // 作者导入时对照的附加资料合集包（按作者设置）和它的缓存读取：问答开始时用它预读（frame/commands-equipment.ts warmItems）
  'CompendiumCacheUtil',
  'CompendiumCache',
  // 作者 5etools 体型代号 → dnd5e 体型键的换算表：特征单元按它把库里的体型写进人物（frame/sheet-traits.ts）
  'VET_SIZE_TO_ABV',
  'DataConverterRace',
  // 作者自己的升级整段（frame/class-import.ts 照搬）：读现有职业 / 子职业、把子职业并进职业、兼职的熟练给法
  'SheetLevelUpButtonManager',
  'DataPrimer',
  'Charactermancer_Class_ProficiencyImportModeSelect',
  'ConfigConsts',
  // 作者给职业起标识的算法（frame/import-grants.ts 记「这次导入加了什么」按职业对上）
  'UtilDocumentItem',
  // 作者职业导入缺的一步「已学法术」（frame/known-spells.ts）：照它自己的「选戏法」那一步，用它自己的法术组件和算数
  'Charactermancer_Spell_Modal',
  'Charactermancer_Spell_Util',
  'Charactermancer_AdditionalSpellsUtil',
  // 已学法术步骤要它的 getMaxCasterProgression（职业 / 子职业取更高的施法类型）
  'DataConverter',
  'Vetools',
  // 作者给库里物品算「导入后是哪一类官方物品」（武器 / 装备 / 消耗品 / 工具 / 容器 / 战利品；作者物品浏览的「类型」筛选就用它）：背包「＋ 从库添加」按组过滤
  'UtilsFoundryItem',
  // P8-2 库里的冒险 / 书地图：作者冒险导入按钮背后的整条流程（frame/commands-map.ts mapCorpus）——
  // 正文 → 区块对照表（ImporterAdventure / ImporterBook + ImportListAdventureBook._RunInfo）→ 取地图（CorpusMapImageExtractorFvtt）→ 导成场景（ImporterMap + ImportOpts）
  'ImporterMap',
  'ImporterAdventure',
  'ImporterBook',
  'ImportListAdventureBook',
  'CorpusMapImageExtractorFvtt',
  'ImportOpts',
  'NoteImageCreator',
]

export let plutoniumBuild: Record<string, any> | null = null

export async function loadKernelModule(url: URL): Promise<void> {
  if (!url.pathname.endsWith('/modules/plutonium/js/Bundle.js')) {
    await import(/* @vite-ignore */ url.href)
    return
  }
  const response = await fetch(url)
  if (!response.ok) throw Error(`读取 Plutonium 失败：${response.status}`)
  const text = await response.text()
  const actualUrl = new URL(response.url || url.href)
  const digest = sha256Hex(text)
  if (digest !== BUNDLE_SHA) {
    // 不是对过指纹的那一版：照常加载，不接作者内部的类（plutoniumBuild 留空，用到的地方会报清楚）
    await import(/* @vite-ignore */ actualUrl.href)
    return
  }
  plutoniumBuild = (await importBundle(text, url, `\nexport const buildAdapter = { ${EXPORTS.join(', ')} };\n`)).buildAdapter
  // P7-8 ②：作者的合集包缓存默认只留 60 秒（CompendiumCacheUtil._CACHE_DURATION_SECS，为真 Foundry 里合集包会被改而设）。
  // 结算小窗里的官方合集包是插件自带的，开着期间不会变：改成整次常驻，读过一次就一直热着（驾驶员 12-10 同意常驻内存）。
  // 小窗重开（库发布新版）时缓存随小窗一起丢，预读会重做（stores/warmup.ts）。
  const cacheUtil = plutoniumBuild?.CompendiumCacheUtil
  if (cacheUtil) cacheUtil._CACHE_DURATION_SECS = Number.POSITIVE_INFINITY
}

async function importBundle(text: string, url: URL, extra = '') {
  // 临时模块没有脚本原来的相对目录。此版本唯一的相对 import 是作者的编辑器，
  // 仍指向原目录；规则、数据及作者其余代码原样执行。
  const source = text.replace("import('../lib/ace.js')", `import(${JSON.stringify(new URL('../lib/ace.js', url).href)})`)
  const blob = URL.createObjectURL(new Blob([source, extra, `\n//# sourceURL=${url.href}\n`], { type: 'text/javascript' }))
  try { return await import(/* @vite-ignore */ blob) } finally { URL.revokeObjectURL(blob) }
}
