// 笔记界面共用的读取（P8-5E）：当前视角、对象怎么叫、能插进正文的链接候选、相关的上下文。界面不算数，只接 store 和核心登记（core/map/targets.ts）。
import { computed, shallowReactive } from 'vue'
import { useAppStore } from '../../../stores/app'
import { useCampaignStore } from '../../../stores/campaign'
import { useLibViewStore } from '../../../stores/libview'
import { useMapStore } from '../../../stores/map'
import { sightOf } from '../../../stores/map-view'
import { useRosterStore } from '../../../stores/roster'
import { linkTag } from '../../../core/map/note-tags'
import { refKey, parseKey, type KeyInfo } from '../../../core/map/refs'
import { noteKey } from '../../../core/map/note-index'
import type { RelCtx } from '../../../core/map/note-related'
import { actorDocName, viewOfTarget, type TargetEnv, type TargetView } from '../../../core/map/targets'
import { actorItems } from '../../../core/map/targets'
import { linkPill } from '../../../core/map/note-doc'

/** 能连的一个名字：hint = 是什么、在哪。 */
export interface LinkCandidate { key: string; label: string; hint: string; raw: string }
export type EntryView = { name: string; category: string; source?: string; closed?: boolean } | 'pending' | 'uninstalled' | 'failed'
/** 资料条目名字缓存（异步查库；本机内存，按 数据集|类别|编号）。没查到 = 未安装。 */
const entryCache = shallowReactive(new Map<string, EntryView>())

export function useNotesUi() {
  const map = useMapStore()
  const campaign = useCampaignStore()
  const roster = useRosterStore()
  const app = useAppStore()
  const lib = useLibViewStore()
  /** 这个战役现在的视角；还没读出来（没有战役）= null，当成限知，不预显。 */
  const sight = computed(() => sightOf(campaign.owner?.ownerKey ?? null))
  const full = computed(() => sight.value === 'full')
  const noteName = (id: string): string | null => map.noteById.get(id)?.name ?? null

  /** 资料库要有人问才读进来（开【库】、人物页时）：笔记里有资料、要搜资料时这里来问。读完以前一律当「还在读」，不说没装。 */
  function needLib(): void {
    if (lib.campaignLib || lib.loading || lib.error) return
    queueMicrotask(() => { if (!lib.campaignLib && !lib.loading) void lib.load(app.svc(), campaign.owner?.ownerKey ?? null) })
  }
  function entryView(set: string, prop: string, hash: string): EntryView {
    const c = lib.campaignLib
    if (!c) { needLib(); return 'pending' }
    // 资料库装 / 卸 / 换了（代数变了）：之前「未安装」「读取中」的结论作废，重装后药丸按原身份自动恢复，不按同名认领
    const key = `${app.svc().backend.library.service.generation}|${set}|${prop}|${hash}`
    const hit = entryCache.get(key)
    if (hit) return hit
    entryCache.set(key, 'pending')
    void app.svc().backend.library.scoped.detail(c, { set, prop, hash }, { browse: true }).then((d) => {
      const item = d && 'item' in d ? (d.item as { name?: unknown } | null) : null
      const name = item && typeof item.name === 'string' ? item.name : ''
      entryCache.set(key, name ? { name, category: prop, ...(d && 'item' in d ? { ...(d.source ? { source: d.source } : {}), ...(d.closed ? { closed: true } : {}) } : {}) } : 'uninstalled')
    }).catch((e: unknown) => { console.warn('[trpg-assistant] 资料条目没读出来', prop, hash, e); entryCache.set(key, 'failed') })
    return 'pending'
  }

  /** 没读出来的再试一次。 */
  function retryEntry(set: string, prop: string, hash: string): void { entryCache.delete(`${app.svc().backend.library.service.generation}|${set}|${prop}|${hash}`); entryView(set, prop, hash) }

  const env = computed<TargetEnv>(() => ({
    scene: (id) => { const s = map.scenes.find((x) => x._id === id); return s ? { name: s.name } : null },
    scenes: () => map.scenes as never,
    feature: (layer, feature) => { const n = map.featureLabel(`${layer}/${feature}`); return n === null ? null : { name: n } },
    actor: (id) => { const r = roster.rows.find((x) => x.id === id), own = r ? actorDocName(campaign.workspace?.data?.kernel, id) : null; return r ? { name: own ?? r.name } : null },
    kernel: () => campaign.workspace?.data?.kernel,
    note: (id, page) => {
      const n = map.visibleById.get(id)
      const rawJ = (Array.isArray(map.rawJournal) ? map.rawJournal : []) as Array<{ _id?: string; pages?: Array<{ _id?: string }> }>
      if (!n) return rawJ.some((j) => j._id === id) ? 'hidden' : 'gone'
      if (!page) return { name: n.name }
      const p = n.pages.find((x) => x.id === page)
      if (p) return { name: `${n.name} › ${p.name || '未命名页'}` }
      return rawJ.find((j) => j._id === id)?.pages?.some((x) => x._id === page) ? 'hidden' : 'gone'
    },
    entry: (set, prop, hash) => entryView(set, prop, hash),
    noteName: (id) => map.visibleById.get(id)?.name ?? null,
  }))
  /** 一个目标现在是什么样（名字、种类、还在不在）；限知看不到的笔记 = 空名字 + gone（调用方当没有）。 */
  const view = (info: KeyInfo): TargetView => viewOfTarget(info, env.value)
  const viewKey = (key: string): (TargetView & { info: KeyInfo }) | null => { const info = parseKey(key); return info ? { ...view(info), info } : null }
  /** 兼容旧调用：看不到 / 已经没了 = null。 */
  function describe(info: KeyInfo): { name: string; exists: boolean } | null {
    const v = view(info)
    if ((info.kind === 'note' || info.kind === 'page') && !v.name) return null
    if (v.state === 'gone' && info.kind !== 'ext') return null
    return { name: v.name, exists: v.state === 'ok' || v.state === 'unknown' }
  }
  const describeKey = (key: string): { name: string; exists: boolean; info: KeyInfo } | null => { const info = parseKey(key); const d = info ? describe(info) : null; return info && d ? { ...d, info } : null }

  /** 相关的上下文：来源页看不看得到、持有者看不看得到、目标是否可见，都按当前视角过滤（过滤在前，计数只数过滤后的）。 */
  const relCtx = computed<RelCtx>(() => ({
    index: map.noteIndex,
    pageVisible: (note, page) => !!map.visibleById.get(note)?.pages.some((p) => p.id === page),
    holderVisible: (key) => { const info = parseKey(key); return !!info && describe(info) !== null },
    // 目标：看不见的笔记 / 页、包外（名字和来源没法核对可见性）限知下一律不出；已经没了的对象仍列出（灰色「找不到了」，可以移除）
    targetVisible: (key) => {
      const info = parseKey(key)
      if (!info) return false
      if (info.kind === 'ext') return full.value
      if (info.kind === 'note' || info.kind === 'page') return !!view(info).name
      return true
    },
  }))

  /** 打 @ 找名字的候选：人物、笔记（和它的页）、地图；打了字再加上地点、图块、图钉和人物手里的物品。都来自当前视角看得见的，全部列出，不截断。 */
  function candidates(query: string): LinkCandidate[] {
    const q = query.trim().toLowerCase()
    const hit = (s: string): boolean => !q || s.toLowerCase().includes(q)
    const out: LinkCandidate[] = []
    for (const r of roster.rows) if (hit(r.name)) out.push({ key: `p:${r.id}`, label: r.name, hint: '人物', raw: linkTag(r.name, { kind: 'person', person: r.id }) })
    for (const n of map.visibleNotes) {
      if (hit(n.name)) out.push({ key: `n:${n.id}`, label: n.name, hint: '笔记', raw: linkTag(n.name, { kind: 'note', note: n.id }) })
      if (n.pages.length > 1) for (const p of n.pages) if (p.id && !p.id.startsWith('#') && (hit(p.name) || hit(n.name))) out.push({ key: `n:${n.id}/${p.id}`, label: `${n.name} › ${p.name || '未命名页'}`, hint: '笔记的一页', raw: linkTag(p.name || n.name, { kind: 'note', note: n.id, page: p.id }) })
    }
    for (const s of map.scenes) if (hit(s.name)) out.push({ key: `s:${s._id}`, label: s.name, hint: '地图', raw: `{@area ${s.name.replace(/[|{}]/g, '')}|scene:${s._id}}` })
    if (q) for (const l of map.allLayers) for (const f of l.features) {
      const name = map.featureLabel(`${l.id}/${f.id}`) ?? ''
      if (name && hit(name)) out.push({ key: `f:${l.id}/${f.id}`, label: name, hint: `地点 · ${l.name}`, raw: `{@area ${name.replace(/[|{}]/g, '')}|${l.id}/${f.id}}` })
    }
    if (q) {
      for (const s of map.scenes as Array<{ _id: string; name: string } & Record<string, unknown>>) for (const [field, what] of [['tiles', '图块'], ['notes', '图钉'], ['levels', '楼层']] as const) for (const x of Array.isArray(s[field]) ? s[field] as Array<{ _id?: string }> : []) {
        const name = x._id ? view({ kind: 'embedded', scene: s._id, field, id: x._id }).name : ''
        if (name && hit(name)) out.push({ key: `m:${s._id}/${field}/${x._id}`, label: name, hint: `${what} · ${s.name}`, raw: String(linkPill(name, `trpg:embedded/${encodeURIComponent(s._id)}/${field}/${encodeURIComponent(x._id!)}`).attrs!.raw) })
      }
      for (const i of actorItems(campaign.workspace?.data?.kernel)) if (hit(i.name)) out.push({ key: `i:${i.actor}/${i.item}`, label: i.name, hint: `物品 · ${i.actorName}`, raw: linkTag(i.name, { kind: 'item', actor: i.actor, item: i.item }) })
    }
    return out
  }
  const holderKey = refKey
  return { map, sight, full, noteName, describe, describeKey, needLib, view, viewKey, entryView, retryEntry, relCtx, candidates, holderKey, noteKey, env }
}
