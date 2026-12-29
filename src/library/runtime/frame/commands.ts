// 小窗里插件能叫作者程序做的事。每一件都只是转调作者自己的函数，结果原样交回，不挑字段。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者程序是没有类型的 JS，这里只做转调 */
import { yieldBudget } from '../../../core/yield-budget'
import { A, hashOf, init, sourceOf } from './author'
import { authorFields } from './field-commands'
import { renderContent } from './author-markup'
import { renderEntity } from './entity-render'
import { displayName, renderText, statblockMeta } from './entry-commands'
import { listCells, sortColumns, sortRanks } from './sort-commands'
import { brewAddFiles, brewAddSources, brewAddUrl, brewCheckUpdates, brewDependencyPreview, brewMergeCheck, brewCorpusList, brewCatalog, brewDelete, brewInstalled, brewPull, brewStorage, brewPackRows, parseBrewProp } from './brew-commands'
import { englishLocators, englishMatch, variantTemplateNames, versionOrder } from './english-commands'
import { detail, excludedFlags, search, searchIndexDump, searchIndexLoad, searchSettings } from './read-commands'
import { directory, sourceFiles } from './directory-commands'
import { dicePlan, diceRead, diceResolve, diceRoll, diceStats, diceTag } from './dice-commands'
import { tableRoll, tableRow } from './table-roll-commands'
import { aiRolls } from './ai-roll-commands'
import { tagMeta, tagRefs, checkOptions, refTag, tagLabels } from './tag-commands'
import { tokenInfo, tokenPath, tokenProps } from './image-commands'
import { corpusAreas, corpusHead, corpusMaps } from './map-commands'
import { extractTables } from './table-extract-commands'
import { brewDocIndex, brewExport, brewItemsByHash, corpusFile, brewRaw, editableAddDependencies, editableDoc, cleanEntity, editableExport, sourceTaken, editableEnsureSource, editablePut, editableRemove, editableRetargetCopies, editionOf, excludeList, fluffOf, fluffOfMany, sourceNames } from './edit-commands'
import { converters, converterSample, convertText, corpusPairs, entryTemplate, entryTypes, rawProp } from './entry-types-commands'
import { autoFieldProbe, autoTag } from './auto-field-commands'
import { linkParent, packChildren } from './child-commands'
import { flattenCopies, mergeOne, packFlattenCopies } from './copy-flatten-commands'
import { authorAt, prerequisiteText, valueLabels, authorTexts } from './field-value-commands'
import { aiEntries, aiMarkdown, blockMarkdown, markdownBlocks } from './markdown-commands'
import { brewPropPrints, traceStart, traceTake } from './trace-commands'
import { authorDataFiles, editableTake, officialSourcesOf, packFixOldCopy, packAddDependencies, packEntity, packExport, packExportEntry, packPut, packRemove, packRenameSource, packRetargetCopies } from './pack-commands'

export interface LoaderInfo {
  props: string[]
  page: string | null
  /** site：整类取；corpus：书或冒险，按作者书目逐本取。 */
  kind: 'site' | 'corpus'
  index?: string
}

export { init }

/** 作者的加载器登记表（DataLoader._DATA_TYPE_LOADER_LIST），去重后按登记顺序列出。 */
export async function loaders(): Promise<LoaderInfo[]> {
  const seen = new Set<unknown>()
  const out: LoaderInfo[] = []
  for (const loader of A.DataLoader._DATA_TYPE_LOADER_LIST) {
    if (seen.has(loader)) continue
    seen.add(loader)
    const props: string[] = [...loader.constructor.PROPS]
    const page: string | null = loader.constructor.PAGE ?? null
    if (props.some((p) => p === 'bookData' || p === 'adventureData')) out.push({ props, page, kind: 'corpus', index: A.DataUtil[props[0]!]?._FILENAME })
    else out.push({ props, page, kind: 'site' })
  }
  return out
}

export interface ParsedProp {
  items: unknown[]
  /** 作者编号，与 items 一一对应。 */
  hashes: Array<string | null>
  /** 来源（作者 SourceUtil.getEntitySource），与 items 一一对应。 */
  sources: Array<string | null>
}

/** 整类取一类（作者的 pCacheAndGetAllSite），连同作者编号、来源一起交回。 */
export async function parseProp(prop: string): Promise<ParsedProp> {
  await init()
  const items: any[] = (await A.DataLoader.pCacheAndGetAllSite(prop)) ?? []
  return {
    items,
    hashes: items.map((it) => hashOf(prop, it)),
    sources: items.map((it) => sourceOf(it)),
  }
}

/** 书或冒险的书目（作者的 books.json / adventures.json）：编号、来源、作者编号。 */
export async function corpusList(index: string, prop: string, page: string): Promise<Array<{ id: string; source: string; hash: string; name?: string }>> {
  await init()
  const json = await A.DataUtil.loadJSON(`data/${index}`)
  return (json[prop] ?? []).map((it: any) => ({ id: it.id, source: A.SourceUtil.getEntitySource(it), hash: A.UrlUtil.URL_TO_HASH_BUILDER[page](it), ...(typeof it.name === 'string' ? { name: it.name } : {}) }))
}

/** 按本取一本书或冒险的全文（作者的 pCacheAndGet，B0 已取到过 XPHB 正文）。 */
export async function parseCorpus(page: string, source: string, hash: string): Promise<unknown> {
  await init()
  return A.DataLoader.pCacheAndGet(page, source, hash, { isRequired: true })
}

/** 作者预生成的搜索索引（search/index.json + 物品变体副索引 index-item.json），按类别列出作者编号。
 *  sources 给了就只留这些来源的命中（按书安装时，索引文件仍是整套，但审计只看已选来源）。 */
export async function searchIndexHashes(sources?: string[] | null): Promise<Record<string, string[]>> {
  await init()
  const keep = sources ? new Set(sources.map((s) => s.toUpperCase())) : null
  const giveTime = yieldBudget()
  const out: Record<string, string[]> = {}
  for (const file of ['search/index.json', 'search/index-item.json']) {
    const docs: any[] = A.Omnidexer.decompressIndex(await A.DataUtil.loadRawJSON(file))
    for (const d of docs) {
      const pause = giveTime()
      if (pause) await pause
      if (keep && d.s && !keep.has(String(d.s).toUpperCase())) continue
      const prop = A.Parser.CAT_ID_TO_PROP[d.c] ?? `cat:${d.c}`
      ;(out[prop] ??= []).push(d.u)
    }
  }
  return out
}

/** 按书开关：作者屏蔽表里"整本书"一行 = {hash:'*', category:'*', source}。 */
export async function setSourceExcluded(source: string, excluded: boolean): Promise<unknown[]> {
  await init()
  const rest = A.ExcludeUtil.getList().filter((it: any) => !(it.hash === '*' && it.category === '*' && String(it.source).toLowerCase() === source.toLowerCase()))
  const next = excluded ? [...rest, { displayName: source, hash: '*', category: '*', source, isAuto: false }] : rest
  await A.ExcludeUtil.pSetList(next)
  await A.ExcludeUtil._pSave()
  return A.ExcludeUtil.getList()
}

export async function isExcluded(hash: string, prop: string, source: string): Promise<boolean> {
  await init()
  return A.ExcludeUtil.isExcluded(hash, prop, source, { isNoCount: true })
}

/** 审计第 3 层：对原始记录（不经加载器）直接用作者编号规则算编号（D2-P2 B1 设计 §11）。算不出来为 null。 */
export async function rawHashes(prop: string, records: unknown[]): Promise<Array<string | null>> {
  await init()
  return records.map((r) => hashOf(prop, r))
}

/** 这个小窗开起来以后作者抛出的全部错误（early.ts 收集，原文）。 */
export async function frameErrors(): Promise<string[]> {
  return [...(A.__trpgFrameErrors as string[])]
}

/** 等作者同步 / 异步存储的迟到写入真的落库（P5 T1）；返回写盘失败的错（作者其他报错不算，见 frameErrors）。 */
export async function storageFlush(): Promise<string[]> {
  const flush = A.__trpgStorageFlush as (() => Promise<string[]>) | undefined
  return flush ? flush() : []
}

export const COMMANDS = { frameErrors, init, loaders, parseProp, corpusList, parseCorpus, searchIndexHashes, setSourceExcluded, isExcluded, excludedFlags, detail, search, searchIndexDump, searchIndexLoad, searchSettings, englishLocators, englishMatch, variantTemplateNames, versionOrder,
  brewCatalog, brewInstalled, brewStorage, brewAddUrl, brewAddSources, brewAddFiles, brewDelete, brewPull, brewCheckUpdates, brewCorpusList, brewPackRows, parseBrewProp, rawHashes, storageFlush,
  editionOf, sourceNames, corpusFile, brewDocIndex, brewItemsByHash, brewRaw, brewExport, fluffOf, fluffOfMany, excludeList, editableDoc, editableEnsureSource, editablePut, editableRemove, editableRetargetCopies, editableAddDependencies, cleanEntity, editableExport, sourceTaken, converters, converterSample, convertText, entryTemplate, entryTypes, corpusPairs, rawProp, autoFieldProbe, autoTag, packChildren, linkParent, packEntity, packPut, packRemove, packRetargetCopies, packRenameSource, packExport, packExportEntry, authorDataFiles, packAddDependencies, officialSourcesOf, editableTake, packFixOldCopy, flattenCopies, packFlattenCopies, mergeOne, valueLabels, authorAt, authorTexts, prerequisiteText, blockMarkdown, markdownBlocks, aiMarkdown, aiEntries,
  tokenInfo, tokenProps, diceTag, diceStats, diceRead, diceRoll, dicePlan, diceResolve, aiRolls, tableRow, tableRoll, tagMeta, tagRefs, checkOptions, refTag, tagLabels, brewDependencyPreview, brewMergeCheck, sortColumns, sortRanks, listCells, authorFields, displayName, renderText, renderContent, renderEntity, statblockMeta, tokenPath, corpusMaps, corpusAreas, corpusHead, extractTables, directory, sourceFiles, traceStart, traceTake, brewPropPrints }
export type CommandName = keyof typeof COMMANDS
