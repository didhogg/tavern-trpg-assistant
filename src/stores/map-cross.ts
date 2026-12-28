// 从其他战役复制地图（P8-4 4C，store 一侧；规则和纯函数见 core/map/library/campaign-copy.ts）。
//   只读：列存档、读一次保存里的地图块，不走 loadSave（不写自动存档、不换当前数据）；
//   写：一次写入（落点地图集 + 地图），整批失败原样退回；重复点击只产生一份；成功 6 秒提示条带 [撤销]（整批一步）。
import type { Again, Hit } from '../core/map/content/again'
import type { CopyInto } from './map-overlay'
import type { ComputedRef } from 'vue'
import { pickGroupsOf, readSourceMaps, checkCopy, type CopyCheck, type PickGroups, type SourceMaps, type SourceRead } from '../core/map/library/campaign-copy'
import { peopleOut } from '../core/map/lineage'
import { peopleNames } from '../core/map/lineage-names'
import { readLineage } from '../core/saves/lineage-read'
import { readSave } from '../core/saves/helpers'
import type { MapRef } from '../core/map/overlay'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { useToastStore } from './toast'

type Doc = Record<string, unknown>
interface Deps {
  raw: ComputedRef<unknown>
  readOnly: ComputedRef<boolean>
  write: (fn: (map: unknown) => Record<string, unknown>) => void
  addCopies: (picked: Array<{ map: string; version: string; docs: SourceMaps['items'][number]['docs'] }>, target: CopyInto, from: Doc) => MapRef[]
  copiesAgain: (picked: Array<{ map: string; version: string; docs: SourceMaps['items'][number]['docs'] }>, target: CopyInto, from: Doc) => Hit[]
  /** 放进来以后有几处人物、物品是别的战役的：完成提示里说一句。 */
  awaySaid: (placed: readonly MapRef[]) => string
  /** 本战役里某本书 / 冒险装没装（'ok' / 'no-maps' = 装了）。 */
  corpusState: (set: string, prop: 'adventure' | 'book', corpus: string) => Promise<string>
}
export interface CopyTarget { auto?: boolean; /** 'new' = 新建一个地图集（名字在 newName）。 */ atlas: 'new' | string; newName: string; parent: string | null; again?: Again }

export function useMapCross(d: Deps) {
  const app = useAppStore()
  const camp = useCampaignStore()
  const toast = useToastStore()
  let inflight: Promise<MapRef[]> | null = null

  /** 列出能选的战役和存档（不带存档内容：读出整行后立刻丢掉快照，只留名字时间这些）。 */
  async function list(): Promise<PickGroups> {
    const rows: ReturnType<typeof readSave>[] = []
    await app.svc().db.saves.toCollection().each((r) => { const s = readSave(r); rows.push({ ...s, snapshot: {} }) })
    const ws = camp.workspace
    return pickGroupsOf(rows, { ownerKey: ws?.ownerKey ?? '', ruleId: ws?.ruleId ?? '', currentSaveId: ws?.currentSaveId ?? null })
  }
  const ruleName = (id: string): string => app.svc().rules.get(id)?.name ?? id

  /** 只读取出一次保存里的地图（不写任何东西）。 */
  async function read(saveId: string, campaignName: string): Promise<SourceRead> {
    try {
      const row = await app.svc().db.saves.get(saveId), save = row ? readSave(row) : null, got = readSourceMaps(save, campaignName)
      if (got.state !== 'ok' || !save) return got
      // 指着那边人物、物品的，按那份存档自己的存档线、那时候的名字换成断链：带回那个战役接得上
      const here = readLineage((await app.svc().db.saves.toArray()).map(readSave), { currentSaveId: save.id }), snap = save.snapshot as Doc | null, names = peopleNames(snap && typeof snap === 'object' ? snap.kernel : null)
      return { ...got, source: { ...got.source, items: got.source.items.map((i) => ({ ...i, docs: peopleOut(i.docs, here, names) })) } }
    } catch (e) { return { state: 'failed', why: e instanceof Error ? e.message : String(e) } }
  }

  /** 只算不写的检查结果：缺的图片按本机资产库查，缺的书按本战役的资料查。 */
  async function check(src: SourceMaps, ids: readonly string[], included?: ReadonlyMap<string, unknown>): Promise<CopyCheck> {
    const db = app.svc().db
    const have = new Set<string>()
    // 先收集这批图用到的全部哈希，再一次查本机资产库
    const want = new Set<string>()
    checkCopy(src, ids, { hasFile: (h) => { want.add(h); return true }, targetRuleId: camp.workspace?.ruleId ?? '' })
    for (const h of want) if (included?.has(h) || await db.blobs.get(h)) have.add(h)
    const books = new Map<string, string>()
    const refs = new Map<string, { set: string; prop: 'adventure' | 'book'; corpus: string; source: string }>()
    checkCopy(src, ids, { hasFile: () => true, targetRuleId: '', missingBook: (r) => { refs.set(`${r.set}|${r.prop}|${r.corpus}`, r as never); return null } })
    for (const [k, r] of refs) { const st = await d.corpusState(r.set, r.prop, r.corpus).catch(() => 'failed'); if (st !== 'ok' && st !== 'no-maps') books.set(k, r.source || r.corpus) }
    return checkCopy(src, ids, { hasFile: (h) => have.has(h), targetRuleId: camp.workspace?.ruleId ?? '', missingBook: (r) => books.get(`${r.set}|${r.prop}|${r.corpus}`) ?? null })
  }

  const picksOf = (src: SourceMaps, ids: readonly string[]) => src.items.filter((i) => ids.includes(i.id)).map((i) => ({ map: i.id, version: 'campaign', docs: i.docs }))
  const intoOf = (src: SourceMaps, target: CopyTarget): CopyInto => (target.atlas === 'new' ? { newAtlas: target.newName.trim() || src.campaignName, parent: null } : { atlas: target.atlas, parent: target.parent, ...(target.auto ? { auto: true } : {}) })
  /** 选定的图和战役里现有的哪几张重复。 */
  const again = (src: SourceMaps, ids: readonly string[], target: CopyTarget): Hit[] => d.copiesAgain(picksOf(src, ids), intoOf(src, target), src.block)
  /** 复制进本战役：一次写入，整批失败退回，重复点击只产生一份。 */
  function copyIn(src: SourceMaps, ids: readonly string[], target: CopyTarget): Promise<MapRef[]> {
    if (inflight) return inflight
    inflight = (async () => {
      if (d.readOnly.value) throw new Error('只读模式下不能复制地图（另一个窗口正在使用助手）')
      const snapshot = structuredClone(d.raw.value) as Doc
      let touched = false
      try {
        const picked = picksOf(src, ids)
        if (!picked.length) throw new Error('还没有选要复制的地图')
        touched = true
        const placed = d.addCopies(picked, { ...intoOf(src, target), ...(target.again ? { again: target.again } : {}) }, src.block)
        toast.undoable(`已复制 ${placed.length} 张地图${d.awaySaid(placed)}`, () => { if (d.readOnly.value) return; try { d.write(() => snapshot) } catch (e) { toast.error(`撤销没成功：${e instanceof Error ? e.message : String(e)}`) } })
        return placed
      } catch (e) {
        if (touched) d.write(() => snapshot)
        throw e
      }
    })().finally(() => { inflight = null })
    return inflight
  }
  /** 地图包里选定的图的检查结果（和「从其他战役复制」同一个算法）：包里自带的文件算有，不去本机资产库找。 */
  const checkPackage = (pkg: { block: Doc; images: ReadonlyMap<string, unknown>; items: Array<{ id: string; docs: SourceMaps['items'][number]['docs'] }> }, ids: readonly string[]): Promise<CopyCheck> =>
    check({ saveId: '', saveName: '', campaignName: '', ruleId: camp.workspace?.ruleId ?? '', at: 0, block: pkg.block, items: pkg.items }, ids, pkg.images)
  return { list, read, check, checkPackage, again, copyIn, ruleName }
}
