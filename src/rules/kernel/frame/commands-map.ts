// 地图（P8-1）：场景字段交官方 FVTT Scene 类洗一遍再存（执行文档 §0 第 4 条），存进存档的就是官方形状。
// 只在内存里构造文档，不建进世界、不记变更计划（不经 operate）；编号由插件主线程给（src/core/map/ids.ts）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方全局对象没有类型声明。 */
import { plutoniumBuild } from './plutonium-build'
import { authorMapKey } from '../../../library/map-identity'
const g = globalThis as any

/**
 * 库里一本冒险 / 书的地图（P8-2）：照作者 Plutonium 冒险导入按钮背后的顺序（ImportListAdventureBook._pHandleRunButtonClick）：
 *   图钉图缓存 → 正文导成日志（只为得到「区块编号 → 日志页 + 小标题」对照表）→ 取冒险里的地图（CorpusMapImageExtractorFvtt）→
 *   每张图 ImporterMap.pImportEntry（网格、缩放、区块图钉、作者场景库补墙都是作者自己做的）。
 *   小窗里的写入不进存档（server.ts：写入只记变更计划，这里不记）。导完把作者建的日志、场景、文件夹删掉，只交回场景原样（toObject）。
 *   图钉不指小窗里的临时日志：改成「这本的作者编号 + 区块编号 + 作者给的小标题锚点」（库里的正文，不复制全书）。
 *   作者存图钉图片要 Foundry 文件服务器：这里只在本次命令里给一个内存里的「data」文件源，且只收作者图钉图片那个目录；
 *   别的目录一律答不了，作者照它自己的规则退回原链接（地图大图只存链接，驾驶员 12-15）。
 */
/** maps = 只要这几张（身份照 library/map-identity.ts authorMapKey：作者编号，没有 = href:图片路径）。 */
export interface MapCorpusOp { prop: 'adventure' | 'book'; head: Record<string, unknown>; data: unknown[]; maps?: string[] }
export interface MapCorpusResult {
  scenes: Array<{ map: { key: string | null; id: string | null; imageType: string; name: string | null; href: unknown; parent: unknown; parentKey: string | null }; scene: Record<string, unknown> }>
  /** 要的图里作者导入没给出的（身份）。 */
  missing: string[]
  files: Array<{ path: string; bytes: ArrayBuffer; type: string }>
  problems: string[]
}
const PUCK_DIR = /(^|\/)puck$/

export type MapSceneOp =
  /** 新建：官方建场景前的准备（Scene#_preCreate）——没有楼层时按官方建默认楼层（官方默认编号、官方默认名），background = 第一层底图。 */
  /** 导入（P8-F）：floors = 每层楼第几层，按官方 Level 默认高度（4 × 每格距离）往上叠，同一层的几份同高；lightCells = 光源照几格，乘官方每格距离成 dim、一半成 bright（FVTT-DD-Import 写法）。 */
  | { kind: 'create'; data: Record<string, unknown>; background?: string | null; floors?: number[]; lightCells?: Record<string, number> }
  /** 改动后清洗：字段按官方结构补默认、校验。 */
  | { kind: 'clean'; data: Record<string, unknown> }
  /** 加一层：官方 Level 默认名（Level.defaultName），底图可选。 */
  | { kind: 'addLevel'; data: Record<string, unknown>; level: { _id: string; src?: string | null } }

/** 测距（UNIT 4，5e 地图模块用）：官方 foundry.grid 的网格类按核心「对角线」设定量一条折线（BaseGrid#measurePath）。type 照 CONST.GRID_TYPES（1 方格，2–5 六角）。 */
export type MapMeasureOp = { grid: { type: number; size: number; distance: number; units: string }; waypoints: Array<{ x: number; y: number }> }

/** 地图集 = 官方顶层场景文件夹（UNIT 2a 补）：字段交官方 Folder 类洗，type 默认 Scene；UNIT 7 笔记文件夹 type = JournalEntry。 */
export type MapFolderOp = { kind: 'clean'; data: Record<string, unknown>; type?: 'Scene' | 'JournalEntry' }
/** 笔记（UNIT 7，存放处 C）：整条交官方 JournalEntry 类洗（连同各页），存进存档的就是官方形状。 */
export type MapJournalOp = { kind: 'clean'; data: Record<string, unknown> }

function sceneClass(): any { return g.CONFIG.Scene.documentClass }

/** 本次命令期间的内存文件源（只收作者图钉图片目录）；结束换回原来的。 */
async function withPuckFiles<T>(run: (files: Map<string, File>) => Promise<T>): Promise<T> {
  const FP = g.foundry.applications.apps.FilePicker.implementation
  const saved = { browse: FP.browse, upload: FP.upload, createDirectory: FP.createDirectory }
  const files = new Map<string, File>()
  const dirs = new Set<string>()
  const clean = (p: string): string => String(p ?? '').replace(/^\/+|\/+$/g, '')
  FP.browse = async (source: string, target: string) => {
    const dir = clean(target)
    if (source !== 'data' || !PUCK_DIR.test(dir)) throw new Error('这个小窗没有文件服务器（只收作者图钉图片）')
    if (!dirs.has(dir)) throw new Error(`Directory ${dir} does not exist`)
    return { target: dir, dirs: [], files: [...files.keys()].filter((k) => k.startsWith(dir + '/')) }
  }
  FP.createDirectory = async (source: string, target: string) => { const dir = clean(target); if (source !== 'data') throw new Error('只有 data'); dirs.add(dir); return { path: dir } }
  FP.upload = async (source: string, target: string, file: File) => {
    const dir = clean(target)
    if (source !== 'data' || !PUCK_DIR.test(dir)) throw new Error('这个小窗只收作者图钉图片')
    const path = `${dir}/${file.name}`
    files.set(path, file)
    return { status: 'success', path }
  }
  try { return await run(files) } finally { Object.assign(FP, saved) }
}

export function createMapCommands() {
  return {
    mapCorpus: async (op: MapCorpusOp): Promise<MapCorpusResult> => {
      const P = plutoniumBuild
      if (!P?.ImporterMap) throw new Error('这一版 Plutonium 没有对过指纹，接不了作者的地图导入')
      const problems: string[] = []
      const head = structuredClone(op.head)
      const tuple = { source: head.source, _contentMetadata: head, id: head.id, data: structuredClone(op.data), __prop: `${op.prop}Tuple` }
      const runInfo = new P.ImportListAdventureBook._RunInfo()
      const taskRunner = { addLogLine: () => ({}), isCancelled: false }
      const before = { scenes: new Set<string>(g.game.scenes.keys()), journal: new Set<string>(g.game.journal.keys()), folders: new Set<string>(g.game.folders.keys()) }
      return withPuckFiles(async (files) => {
        await P.NoteImageCreator.pBuildCache()
        try {
          const Corpus = op.prop === 'book' ? P.ImporterBook : P.ImporterAdventure
          const corpus = new Corpus(); await corpus.pInit()
          await corpus.pImportJournalEntryData({ tuple, runInfo, taskRunner })
          const { availableMaps } = new P.CorpusMapImageExtractorFvtt().getMutMapMeta({ body: tuple, head, corpusType: op.prop })
          const want = op.maps ? new Set(op.maps) : null
          const entries = Object.values(availableMaps as Record<string, Record<string, any>>).flatMap((x) => Object.values(x)).filter((e: any) => !want || want.has(authorMapKey(e) ?? ''))
          // 小窗里临时日志 → 区块编号：只在这张图自己的区块里反查作者对照表（作者按 mapRegion.area 查表建图钉；几个区块编号可能共用同一页同一锚点，不能整表反查）
          const meta = runInfo.vetAreaIdToFoundryJournalMeta as Record<string, any>
          const areaOfEntry = (ent: any): Map<string, string[]> => {
            const out = new Map<string, string[]>()
            for (const g of (ent.mapRegions ?? ent._parentEntry?.mapRegions ?? []) as any[]) {
              const m = g?.area ? meta[g.area] : null
              if (!m) continue
              const k = `${m.idJournalEntry}|${m.idPage}|${m.uuidPartAnchor ?? ''}`
              const cur = out.get(k) ?? []; if (!cur.includes(g.area)) cur.push(g.area); out.set(k, cur) // 同一处正文可以有好几个区块（作者数据里同一个 area 可以有好几个多边形，每个多边形一个图钉）；不同 area 指同一处才分不清
            }
            return out
          }
          const out: MapCorpusResult['scenes'] = []
          const importer = new P.ImporterMap(); await importer.pInit()
          for (const ent of entries) {
            const had = new Set(g.game.scenes.keys())
            try { await importer.pImportEntry(ent, new P.ImportOpts({ vetAreaIdToFoundryJournalMeta: runInfo.vetAreaIdToFoundryJournalMeta })) } catch (e) { problems.push(`作者导入「${ent.name ?? ent.id}」没成功：${e instanceof Error ? e.message : String(e)}`); continue }
            const areaOf = areaOfEntry(ent)
            for (const scene of g.game.scenes.contents.filter((x: any) => !had.has(x.id))) {
              const obj = scene.toObject()
              obj.notes = (obj.notes ?? []).map((n: any) => {
                const anchor = n.flags?.plutonium?.journalPageHeaderAnchor ?? ''
                const areas = areaOf.get(`${n.entryId}|${n.pageId}|${anchor}`)
                if (!areas?.length) { problems.push(`「${obj.name}」的图钉「${n.text}」找不到作者对照表里的区块`); return n }
                const { entryId: _e, pageId: _p, ...rest } = n
                return { ...rest, entryId: null, pageId: null, flags: { ...(n.flags ?? {}), 'trpg-assistant': { ...(n.flags?.['trpg-assistant'] ?? {}), libRef: { prop: op.prop, corpus: head.id, source: head.source, area: areas[0], anchor, ...(areas.length > 1 ? { sameAnchorAreas: areas } : {}) } } } }
              })
              out.push({ map: { key: authorMapKey(ent), id: ent.id ?? null, imageType: String(ent.imageType), name: ent.name ?? null, href: ent.href ?? null, parent: ent.mapParent ?? null, parentKey: authorMapKey(ent.mapParent) }, scene: obj })
            }
          }
          const bytes = await Promise.all([...files].map(async ([path, f]) => ({ path, bytes: await f.arrayBuffer(), type: f.type })))
          const got = new Set(entries.map((e: any) => authorMapKey(e)))
          return { scenes: out, files: bytes, problems, missing: want ? [...want].filter((k) => !got.has(k)) : [] }
        } finally {
          P.NoteImageCreator.flushCache()
          // 作者建的场景、日志、文件夹都删掉（小窗是共用的，不留下临时文档）
          const gone = (coll: any, had: Set<string>) => coll.contents.filter((x: any) => !had.has(x.id)).map((x: any) => x.id)
          const del = async (cls: any, ids: string[]) => { if (ids.length) await cls.deleteDocuments(ids).catch((e: unknown) => problems.push(`清理小窗临时文档没成功：${String(e)}`)) }
          await del(g.CONFIG.Scene.documentClass, gone(g.game.scenes, before.scenes))
          await del(g.CONFIG.JournalEntry.documentClass, gone(g.game.journal, before.journal))
          await del(g.CONFIG.Folder.documentClass, gone(g.game.folders, before.folders))
        }
      })
    },
    mapScene: async (op: MapSceneOp): Promise<Record<string, unknown>> => {
      const Scene = sceneClass()
      let doc = new Scene(structuredClone(op.data))
      if (op.kind === 'create' && (op.floors || op.lightCells)) {
        const source = doc.toObject()
        const distance = Number(source.grid?.distance) || 1
        const h = 4 * distance
        if (op.floors) source.levels = source.levels.map((l: any, i: number) => (op.floors![i] === undefined ? l : { ...l, elevation: { bottom: op.floors![i]! * h, top: (op.floors![i]! + 1) * h } }))
        if (op.lightCells) source.lights = source.lights.map((l: any) => { const n = op.lightCells![l._id]; return n === undefined ? l : { ...l, config: { ...l.config, dim: n * distance, bright: (n * distance) / 2 } } })
        doc = new Scene(source)
      }
      if (op.kind === 'create') {
        const creation = { ...doc.toObject(), ...(op.background ? { background: { src: op.background } } : {}) }
        await doc._preCreate(creation, {}, g.game.user)
      } else if (op.kind === 'addLevel') {
        const name = g.foundry.documents.Level.defaultName({ parent: doc })
        const source = doc.toObject()
        const top = Math.max(0, ...source.levels.map((l: any) => Number(l.sort) || 0))
        const level = { _id: op.level._id, name, sort: top + 1, ...(op.level.src ? { background: { src: op.level.src } } : {}) }
        return new Scene({ ...source, levels: [...source.levels, level] }).toObject()
      }
      return doc.toObject()
    },
    mapMeasure: async (op: MapMeasureOp): Promise<{ distance: number; spaces: number; diagonals: number }> => {
      const { type, size, distance, units } = op.grid
      const diagonals = g.game.settings.get('core', 'gridDiagonals')
      const G = type === 1 ? g.foundry.grid.SquareGrid : g.foundry.grid.HexagonalGrid
      const grid = new G({ size, distance, units, diagonals, ...(type >= 2 ? { columns: type >= 4, even: type === 3 || type === 5 } : {}) })
      const r = grid.measurePath(op.waypoints)
      return { distance: r.distance, spaces: r.spaces, diagonals: r.diagonals }
    },
    mapFolder: async (op: MapFolderOp): Promise<Record<string, unknown>> => {
      const Folder = g.CONFIG.Folder.documentClass
      return new Folder({ ...structuredClone(op.data), type: op.type ?? 'Scene' }).toObject()
    },
    mapJournal: async (op: MapJournalOp): Promise<Record<string, unknown>> => {
      const JournalEntry = g.CONFIG.JournalEntry.documentClass
      return new JournalEntry(structuredClone(op.data)).toObject()
    },
    /**
     * FVTT 日志页正文显示（UNIT 7b ⑩）：先交官方 foundry.utils.cleanHTML 清掉脚本 / 事件属性 / javascript: 链接（探针：官方 JournalEntry 类洗不清这些），
     * 再交官方 TextEditor.enrichHTML 认官方增强写法（@UUID → 链接、[[/r]] → 行内骰）；秘密段照官方默认不显示。体系的增强写法（例 dnd5e @Check）没装体系就原样。
     */
    mapEnrich: async (html: string): Promise<string> => {
      const TE = g.foundry.applications.ux.TextEditor.implementation
      return String(await TE.enrichHTML(g.foundry.utils.cleanHTML(String(html ?? '')), { secrets: false }))
    },
  }
}
