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
import { trpgLinkTag, type NoteInsert, type RefItem, type RefSource } from '../notes/registry'
import Dnd5eCheckBubble from './Dnd5eCheckBubble.vue'
import type { SystemNotes } from '../systems'

const CODESET = 'cn'
const checkInsert: NoteInsert = { id: 'check', label: '检定', icon: 'shield', order: 20, bubble: markRaw(Dnd5eCheckBubble) }
const people: RefSource = {
  id: 'people', label: '人物', order: 10,
  search: (q) => useRosterStore().rows.filter((r) => !q || r.name.toLowerCase().includes(q.toLowerCase())).map((r) => ({ key: r.id, label: `👤 ${r.name}`, tag: trpgLinkTag(r.name, 'person', r.id) })),
}
/** 5e【库】：本战役看得见的条目（库的全库搜索，同一份结果）；标签用作者写法（小窗 refTag）。没输入不搜（全库太多）。 */
const library: RefSource = {
  id: 'library', label: '库内容', order: 20,
  search: async (q) => {
    if (!q) return []
    const app = useAppStore()
    const key = useCampaignStore().owner?.ownerKey
    if (!key) return []
    // 和人物页「从库添加」同一个取法（不靠库页先打开过）
    const c = await app.svc().backend.kernelSave.libraryOf(key)
    const hits = (await app.svc().backend.library.scoped.search(c, q, { expand: true })).slice(0, 40)
    const frame = await app.svc().backend.library.service.frameOf(CODESET)
    const labels = await categoryNames(app.svc().backend.texts).catch(() => ({} as Record<string, string>))
    const out: RefItem[] = []
    for (const h of hits) {
      const name = String(h.doc.n ?? hitName(h))
      const source = hitSource(h)
      const id = h.target.kind === 'corpus' ? h.target.id : undefined
      const tag = h.prop ? await frame.call('refTag', h.prop, name, source, id) as string | null : null
      if (!tag) continue
      const shown = hitName(h)
      out.push({ key: `${h.prop}:${h.ref.hash}`, label: `📖 ${shown}`, badge: [h.prop ? labels[h.prop] ?? h.prop : '', source].filter(Boolean).join(' · '), tag: shown !== name && h.prop !== 'book' && h.prop !== 'adventure' ? tag.replace(/\}$/, `${source ? '' : '|'}|${shown.replace(/[|{}]/g, ' ')}}`) : tag })
    }
    return out
  },
}
export const notes: SystemNotes = {
  inserts: [checkInsert],
  refSources: [people, library],
  person: {
    name: (id) => useRosterStore().rows.find((r) => r.id === id)?.name ?? null,
    open: (id) => usePersonStore().open(id),
  },
}
