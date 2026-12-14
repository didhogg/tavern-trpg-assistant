// 地图（P8-1）：场景字段交官方 FVTT Scene 类洗一遍再存（执行文档 §0 第 4 条），存进存档的就是官方形状。
// 只在内存里构造文档，不建进世界、不记变更计划（不经 operate）；编号由插件主线程给（src/core/map/ids.ts）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方全局对象没有类型声明。 */
const g = globalThis as any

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

export function createMapCommands() {
  return {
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
