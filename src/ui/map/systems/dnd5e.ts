import { useRosterStore } from '../../../stores/roster'
import { useAppStore } from '../../../stores/app'
import { useCampaignStore } from '../../../stores/campaign'
import type { GridSpec, Pt } from '../../../core/map/grid'

export const family = 'dnd5e'
export function load() {
  const roster = useRosterStore()
  if (!roster.rows.length) void roster.load()
}
export function members() {
  return useRosterStore().peersOf('party').map(({ id, name, img }) => ({ id, name, img }))
}
/** 5e 测距：交结算小窗官方网格类按核心「对角线」设定量（dnd5e 用核心设定；UNIT 4）。 */
export async function measure(grid: GridSpec, waypoints: readonly Pt[]): Promise<number> {
  const key = useCampaignStore().owner?.ownerKey
  if (!key) throw new Error('还没有当前战役')
  const { session } = await useAppStore().svc().backend.kernel.session(key)
  const r = await session.call('mapMeasure', { grid: { type: grid.type, size: grid.size, distance: grid.distance, units: grid.units }, waypoints: waypoints.map((p) => ({ x: p.x, y: p.y })) }) as { distance: number }
  return r.distance
}

// ───── 笔记（UNIT 7，规划 §5b：笔记里嵌的检定、链到人物、链到 5e【库】条目属 5e 地图模块） ─────
import { markRaw } from 'vue'
import { usePersonStore } from '../../../stores/person'
import { categoryNames } from '../../libview/useCategoryNames'
import { hitName, hitSource } from '../../libview/search-data'
import { trpgLinkTag, type NoteInsert, type PillIcon, type RefItem, type RefSource } from '../notes/registry'
import { pickRef } from '../notes/actions'
import { FORMAT_TAGS } from '../../../library/inline-text'
import type { SourceFolderRule } from '../../../core/map/journal'
import Dnd5eCheckBubble from './Dnd5eCheckBubble.vue'
import RelLibraryPane from '../relations/RelLibraryPane.vue'
import type { RelPane } from '../relations/registry'
import { useMapStore } from '../../../stores/map'
import { splitInline } from '../../../library/inline-text'
import type { SystemNotes } from '../systems'

const CODESET = 'cn'
const checkInsert: NoteInsert = { id: 'check', label: '检定', icon: 'shield', order: 20, bubble: markRaw(Dnd5eCheckBubble) }
const people: RefSource = {
  id: 'people', label: '人物', icon: 'user', order: 10,
  search: (q) => useRosterStore().rows.filter((r) => !q || r.name.toLowerCase().includes(q.toLowerCase())).map((r) => ({ key: r.id, label: r.name, icon: 'user', tag: trpgLinkTag(r.name, 'person', r.id) })),
}
/** 能嵌成数值摘要块的作者标签（作者 statblock 写法：{ type: 'statblock', tag, name, source }，库渲染器现成）。 */
const STATBLOCK_TAGS = new Set(['creature', 'spell', 'item', 'feat', 'background', 'race', 'optfeature', 'vehicle', 'object', 'trap', 'hazard'])
/** 5e【库】：本战役看得见的条目（库的全库搜索，同一份结果）；标签用作者写法（小窗 refTag）。没输入不搜（全库太多）。 */
const library: RefSource = {
  id: 'library', label: '库资料', icon: 'book-open', order: 60, needsQuery: true,
  search: async (q) => {
    if (!q) return []
    const app = useAppStore()
    const key = useCampaignStore().owner?.ownerKey
    if (!key) return []
    // 和人物页「从库添加」同一个取法（不靠库页先打开过）
    const c = await app.svc().backend.kernelSave.libraryOf(key)
    const hits = (await app.svc().backend.library.scoped.search(c, q, { expand: true })).slice(0, 60)
    const frame = await app.svc().backend.library.service.frameOf(CODESET)
    const labels = await categoryNames(app.svc().backend.texts).catch(() => ({} as Record<string, string>))
    const out: RefItem[] = []
    for (const h of hits) {
      // 标签用这一条在本库里自己的名字（中文库 = 中文名，条目编号按它算；用英文名在中文库里找不到）
      const name = hitName(h)
      const source = hitSource(h)
      const id = h.target.kind === 'corpus' ? h.target.id : undefined
      const tag = h.prop ? await frame.call('refTag', h.prop, name, source, id) as string | null : null
      if (!tag) continue
      const shown = name
      const authorTag = /^\{@(\w+) /.exec(tag)?.[1] ?? ''
      out.push({
        key: `${h.prop}:${h.ref.hash}`, label: shown, icon: 'book-open', kind: h.prop ? labels[h.prop] ?? h.prop : '',
        badge: [h.prop ? labels[h.prop] ?? h.prop : '', source].filter(Boolean).join(' · '),
        tag,
        // 数值摘要块按库里这一条自己的名字找（中文库 = 中文名，条目编号就是按它算的）
        ...(STATBLOCK_TAGS.has(authorTag) ? { block: { type: 'statblock', tag: authorTag, name: shown, ...(source ? { source } : {}) } } : {}),
      })
    }
    return out
  },
}
/** [＋块▾] 库数值摘要块：开 [@引用] 只看库资料、默认「嵌入数值摘要块」。 */
const statblock: NoteInsert = {
  id: 'statblock', label: '库数值摘要块', icon: 'book-open-text', order: 20,
  run: async (ctx) => { const a = await pickRef({ only: 'library', mode: 'block' }); if (a?.kind === 'block') ctx.addBlocks([a.block]); else if (a) ctx.insert(a.tag) },
}
/** 药丸图标：检定 / 豁免 / DC / 命中 = 盾牌；其余库标签 = 书本（只改样式的标签不给图标）。 */
const CHECK_TAGS = new Set(['skillCheck', 'savingThrow', 'dc', 'hit', 'd20', 'ability', 'save'])
const pillIcon: PillIcon = (tag) => (CHECK_TAGS.has(tag) ? 'shield' : FORMAT_TAGS[tag] ? null : tag === 'area' || tag === 'link' || tag === 'dice' || tag === 'damage' ? null : 'book-open')
/** 5etools 冒险导入的来源笔记（UNIT 2b 接）：图层带了作者冒险出处时按「冒险名 / 章节」分文件夹；现在没有这类图层 = 不管。 */
const adventureFolder: SourceFolderRule = (o) => {
  const src = o.layer?.source as { kind?: string; label?: string; chapter?: string } | undefined
  return src?.kind === '5etools-adventure' && src.label ? [src.label, ...(src.chapter ? [src.chapter] : [])] : null
}
/** 绑定库内容（7b，U7 决定 8）：条目按库的类别分小类——人物链接 = 人物；库标签问作者 tagMeta 是哪一类，用库的类别名。 */
async function bindGroup(tag: string): Promise<string> {
  const seg = splitInline(tag)[0]
  if (seg?.kind !== 'tag') return '其他'
  if (seg.tag === 'link' && /\|trpg:person\//.test(seg.content)) return '人物'
  const frame = await useAppStore().svc().backend.library.service.frameOf(CODESET)
  const meta = await frame.call('tagMeta', `@${seg.tag}`, seg.content) as { props?: string[] } | null
  const prop = meta?.props?.[0]
  const labels = await categoryNames(useAppStore().svc().backend.texts).catch(() => ({} as Record<string, string>))
  return (prop && labels[prop]) || prop || '其他'
}
const libraryPane: RelPane = {
  id: 'library', label: '绑定库内容', order: 30, component: markRaw(RelLibraryPane),
  count: (h) => useMapStore().libRefsOf(h).length,
}

export const notes: SystemNotes = {
  relationPanes: [libraryPane],
  bindGroup,
  inserts: [checkInsert],
  blocks: [statblock],
  refSources: [people, library],
  pillIcons: [pillIcon],
  sourceFolders: [adventureFolder],
  person: {
    name: (id) => useRosterStore().rows.find((r) => r.id === id)?.name ?? null,
    open: (id) => usePersonStore().open(id),
  },
}

export const shortName='5e'
export const title='D&D 5e'
export const ownsTag=(tag:string)=>CHECK_TAGS.has(tag)
export const ownsBlock=(block:unknown)=>(block as {type?:string}|null)?.type==='statblock'
