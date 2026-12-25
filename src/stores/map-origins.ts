// 原件笔记与原件外链清单（P8-rendering 支线 2 返工 + 方案 B，store）：每份来源第一次用时分批读原件，没变就不重读；结果只在内存里。
//   哪几篇动过、删过不在这里管（看来源记录的 notes，改一下不用重读原件）。
import { computed, shallowRef, watch, type ComputedRef } from 'vue'
import type { useAppStore } from './app'
import { buildOriginDescriptions, columnKeys, descriptionColumns, rowNotes, type AttachedRow, type DrawnList, type OriginNote, type OriginUrl } from '../core/map/origin-notes'
import { detectWikiBase, normalizeWikiBase } from '../core/map/rich-text'
import { drawnUses, rowNow } from '../core/map/content/tables'
import { usesShowItem } from '../core/map/content/source-split'
import { nameFieldOf, sourceLayerId } from '../core/map/content/views'
import { refKey, type HolderRef } from '../core/map/refs'
import { useOf, type SourceDoc } from '../core/map/sources/records'
import { joinedName } from '../core/map/sources/readers/record-lists'
import { withNestedName } from '../core/map/sources/readers/name-column'
import { plainWiki } from '../core/map/wiki-text'
import type { SourceObject } from '../core/map/sources/types'

export interface OriginPlace { name: string; category: string | null; rank: number }
export interface WikiSourceInfo { hasRelative: boolean; detected: string | null; saved: string | null }
interface Deps {
  app: ReturnType<typeof useAppStore>
  sources: ComputedRef<readonly SourceDoc[]>
  attachedRows: () => Promise<AttachedRow[]>
}
const PAGE = 1000
const breathe = (): Promise<void> => new Promise((done) => setTimeout(done))

export function useMapOrigins(d: Deps) {
  const list = shallowRef<readonly OriginNote[]>([])
  /** refKey(feature) → 该地点自带的结构化外链（方案 B：放进【关联 › 其他 › 网址】）。 */
  const urls = shallowRef<ReadonlyMap<string, OriginUrl[]>>(new Map())
  /** sourceId → 词条根地址状态（有相对词条、自动嗅探到的、用户已保存的）。 */
  const wikiSources = shallowRef<ReadonlyMap<string, WikiSourceInfo>>(new Map())
  /** 画在图上的地点（图层/要素）：名字、分类原值、在自己那份里排第几。左栏排原件笔记用，不必整层读进画面。 */
  const places = shallowRef<ReadonlyMap<string, OriginPlace>>(new Map())
  /** 图层编号 → 进了笔记的说明列（【详情】› 属性不再列）。 */
  const saidColumns = shallowRef(new Map<string, ReadonlySet<string>>())
  const loaded = new Map<string, readonly SourceObject[]>(), columns = new Map<string, string[][]>()
  let turn = 0, running: Promise<void> = Promise.resolve()

  async function build(mine: number): Promise<void> {
    const svc = d.app.svc().mapContent
    if (!svc) return
    const drawn: DrawnList[] = [], said = new Map<string, ReadonlySet<string>>(), keys: string[] = [], used = new Set<string>(), at = new Map<string, OriginPlace>()
    const wikiMeta = new Map<string, { detected: string | null; saved: string | null }>()
    let rank = 0
    for (const s of d.sources.value) {
      if (s.parent || s.reader === 'none' || !s.uses.some((u) => u.as === 'data')) continue
      try {
        const l = await svc.open(s, d.sources.value)
        const saved = typeof s.open?.wikiBase === 'string' ? normalizeWikiBase(s.open.wikiBase) : null
        const detected = detectWikiBase(l.root)
        const wikiBase = saved ?? detected ?? undefined
        wikiMeta.set(s.id, { detected, saved })
        for (const it of l.items.filter((i) => i.what === 'thing')) {
          // 一份来源挂到好几张图时，这一项只算它画在的那一张（和画布同一条规矩）
          const uses = drawnUses(s, it).filter((u) => { const use = useOf(s, u); return !!use && usesShowItem(use, { parent: it.detail.parent as string | undefined, kind: it.kind }) })
          if (!uses.length) continue
          const key = `${l.key}\n${it.key}`
          used.add(key)
          let objects = loaded.get(key)
          if (!objects) {
            const all: SourceObject[] = []
            for (let off = 0; ; off += PAGE) { const page = await svc.page(l, it.key, off, PAGE); all.push(...page); if (page.length < PAGE) break; await breathe() }
            loaded.set(key, objects = all)
          }
          if (mine !== turn) return
          const field = nameFieldOf(s, it), from = it.detail.nameFrom
          const rows = objects.flatMap((o) => {
            const p = rowNow(s, it.key, o)
            if (!p) return []
            const own = Array.isArray(from) ? joinedName(p, from as string[])[0] : field ? withNestedName(it.detail.naming, p)[field] : undefined
            return [{ id: o.id, name: typeof own === 'string' && own.trim() ? plainWiki(own) : typeof own === 'number' ? String(own) : '未命名地点', value: p }]
          })
          const layers = uses.map((u) => ({ layer: sourceLayerId(s.id, u, it.key), scene: useOf(s, u)?.scene ?? '' })), by = (it.detail.category as { field?: string } | undefined)?.field
          for (const r of rows) { const c = by ? r.value[by] : undefined, place = { name: r.name, category: typeof c === 'string' || typeof c === 'number' ? String(c) : null, rank: rank++ }; for (const l of layers) at.set(`${l.layer}/${r.id}`, place) }
          // 分隔表画到图上的点：整行是行笔记，不另当说明
          if (s.reader !== 'table' && s.reader !== 'records') { drawn.push({ source: s.id, item: it.key, layers, rows, ...(wikiBase ? { wikiBase } : {}) }); keys.push(key) }
          await breathe()
        }
      } catch (error) { console.warn(`[trpg-assistant] 「${s.name}」现在读不了，它的原件笔记这次没有列出`, error) }
    }
    const byList = new Map(drawn.map((x, i) => [x, keys[i]!]))
    const columnsOf = (x: DrawnList): string[][] => { const k = byList.get(x)!; let c = columns.get(k); if (!c) columns.set(k, c = descriptionColumns(x.rows.map((r) => r.value))); return c }
    const bundle = buildOriginDescriptions(drawn, columnsOf)
    for (const x of drawn) { const c = new Set(columnKeys(columnsOf(x))); for (const l of x.layers) said.set(l.layer, c) }
    const wikiOut = new Map<string, WikiSourceInfo>()
    for (const [id, m] of wikiMeta) wikiOut.set(id, { hasRelative: bundle.relativeSources.has(id), detected: m.detected, saved: m.saved })
    let rows: AttachedRow[] = []
    try { rows = await d.attachedRows() } catch (error) { console.warn('[trpg-assistant] 对行和地点时出错，这次没有行笔记', error) }
    if (mine !== turn) return
    for (const k of loaded.keys()) if (!used.has(k)) { loaded.delete(k); columns.delete(k) }
    saidColumns.value = said
    places.value = at
    urls.value = bundle.urls
    wikiSources.value = wikiOut
    list.value = [...bundle.notes, ...rowNotes(rows)]
  }

  /** 哪些东西变了要重算：原件、挂法、读法设置（含词条根地址）、对原对象的修改。 */
  const signature = computed(() => d.sources.value.map((s) => JSON.stringify([s.id, s.files.map((f) => f.hash), s.uses.map((u) => [u.as, u.scene, u.level, u.view]), s.view, s.open?.wikiBase ?? null, s.edits ?? null])).join('\n'))
  watch(signature, () => {
    const mine = ++turn
    running = running.then(() => (mine === turn ? build(mine) : undefined)).catch((error: unknown) => console.error('[trpg-assistant] 生成原件笔记失败', error))
  }, { immediate: true })
  /** 等这一轮算完（验收脚本、导出时用）。 */
  const settled = (): Promise<void> => running
  const originUrlsOf = (h: HolderRef): readonly OriginUrl[] => urls.value.get(refKey(h)) ?? []

  return { originList: list, originUrls: urls, originUrlsOf, wikiSources, originPlaces: places, saidColumns, originsSettled: settled }
}
