// 笔记界面共用的读取（P8-5E）：当前视角、对象怎么叫、能插进正文的链接候选、相关的上下文。界面不算数，只接 store。
import { computed } from 'vue'
import { useCampaignStore } from '../../../stores/campaign'
import { useMapStore } from '../../../stores/map'
import { sightOf } from '../../../stores/map-view'
import { usePersonStore } from '../../../stores/person'
import { useRosterStore } from '../../../stores/roster'
import { linkTag } from '../../../core/map/note-tags'
import { refKey, parseKey, type KeyInfo } from '../../../core/map/refs'
import { noteKey } from '../../../core/map/note-index'
import type { RelCtx } from '../../../core/map/note-related'
import type { LinkCandidate } from './NoteEditor.vue'

export function useNotesUi() {
  const map = useMapStore()
  const campaign = useCampaignStore()
  const roster = useRosterStore()
  const person = usePersonStore()
  /** 这个战役现在的视角；还没读出来（没有战役）= null，当成限知，不预显。 */
  const sight = computed(() => sightOf(campaign.owner?.ownerKey ?? null))
  const full = computed(() => sight.value === 'full')
  const noteName = (id: string): string | null => map.noteById.get(id)?.name ?? null

  /** 一个键（持有者 / 目标）的名字和种类；找不到（已删、没载入、看不到）= null。 */
  function describe(info: KeyInfo): { name: string; exists: boolean } | null {
    switch (info.kind) {
      case 'scene': { const s = map.scenes.find((x) => x._id === info.scene); return s ? { name: s.name, exists: true } : null }
      case 'feature': { const n = map.featureLabel(`${info.layer}/${info.feature}`); return n === null ? null : { name: n || '未命名', exists: true } }
      case 'actor': { const r = roster.rows.find((x) => x.id === info.actor); return r ? { name: r.name, exists: true } : null }
      case 'item': {
        const r = roster.rows.find((x) => x.id === info.actor)
        if (!r) return null
        // 物品名只有这个人物当前打开着才读得到；别的人物的物品只说「某人的物品」，不猜名字
        const it = person.id === info.actor ? ((person.sheet?.items ?? []) as Array<{ id: string; name: string }>).find((x) => x.id === info.item) : null
        return { name: it ? it.name : `${r.name}的一件物品`, exists: person.id === info.actor ? !!it : true }
      }
      case 'embedded': return { name: ({ tiles: '图块', drawings: '手画', notes: '地图笔记标记', walls: '墙', regions: '区域' } as Record<string, string>)[info.field] ?? info.field, exists: true }
      case 'entry': return { name: info.hash, exists: true }
      case 'note': { const n = map.visibleById.get(info.note); if (!n) return null; const p = info.page ? n.pages.find((x) => x.id === info.page) : null; return info.page ? (p ? { name: `${n.name} › ${p.name || '未命名页'}`, exists: true } : null) : { name: n.name, exists: true } }
      case 'page': { const n = map.visibleById.get(info.note); const p = n?.pages.find((x) => x.id === info.page); return n && p ? { name: `${n.name} › ${p.name || '未命名页'}`, exists: true } : null }
      case 'ext': return { name: '另一个包里的对象（还没导入）', exists: false }
    }
  }
  const describeKey = (key: string): { name: string; exists: boolean; info: KeyInfo } | null => { const info = parseKey(key); const d = info ? describe(info) : null; return info && d ? { ...d, info } : null }

  /** 相关的上下文：来源页看不看得到、持有者看不看得到、目标是否可见，都按当前视角过滤（过滤在前，计数只数过滤后的）。 */
  const relCtx = computed<RelCtx>(() => ({
    index: map.noteIndex,
    pageVisible: (note, page) => !!map.visibleById.get(note)?.pages.some((p) => p.id === page),
    holderVisible: (key) => { const info = parseKey(key); return !!info && describe(info) !== null },
    targetVisible: (key) => { const info = parseKey(key); if (!info) return false; if (info.kind === 'ext') return full.value || true; return describe(info) !== null || info.kind === 'entry' },
  }))

  /** @ / 斜杠菜单里的链接候选：笔记（和它的页）、地图、人物；都来自当前视角看得见的。 */
  function candidates(query: string): LinkCandidate[] {
    const q = query.trim().toLowerCase()
    const hit = (s: string): boolean => !q || s.toLowerCase().includes(q)
    const out: LinkCandidate[] = []
    for (const n of map.visibleNotes) {
      if (hit(n.name)) out.push({ key: `n:${n.id}`, label: n.name, hint: '笔记', raw: linkTag(n.name, { kind: 'note', note: n.id }) })
      if (n.pages.length > 1) for (const p of n.pages) if (p.id && !p.id.startsWith('#') && (hit(p.name) || hit(n.name))) out.push({ key: `n:${n.id}/${p.id}`, label: `${n.name} › ${p.name || '未命名页'}`, hint: '笔记的一页', raw: linkTag(p.name || n.name, { kind: 'note', note: n.id, page: p.id }) })
    }
    for (const r of roster.rows) if (hit(r.name)) out.push({ key: `p:${r.id}`, label: r.name, hint: '人物', raw: linkTag(r.name, { kind: 'person', person: r.id }) })
    return out.slice(0, 40)
  }
  const holderKey = refKey
  return { map, sight, full, noteName, describe, describeKey, relCtx, candidates, holderKey, noteKey }
}
