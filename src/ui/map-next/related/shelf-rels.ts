// 地图库里一张图自己带着的关联（只看）：对方叫什么、写的那句说明。地点、图块、图钉从同一份底本里查名字；不在这份底本里的写存着的名字或种类，不写编号。
import { extName, parseExt } from '../../../core/map/lineage'
import { readRelLinks } from '../../../core/map/note-links'
import type { BaseDocs } from '../../../core/map/overlay'
import { refKey, type TargetRef } from '../../../core/map/refs'
import { embeddedInfo } from '../../../core/map/targets'
import { nameFromHash } from '../../../library/hash-source'

export interface ShelfRel { key: string; name: string; say?: string }
const KIND: Partial<Record<TargetRef['kind'], string>> = { feature: '地点', embedded: '地图上的东西', actor: '人物', item: '物品' }
export function shelfRels(rows: unknown, scene: string, c: { full: boolean; scene: (id: string) => string | null; /** 地点、图块、图钉在这份底本里叫什么；查不到 = null，写种类。 */ inside?: (t: TargetRef) => string | null }): ShelfRel[] {
  const nameOf = (t: TargetRef): string => (t.kind === 'ext' ? extName(parseExt(t.ext)) : t.kind === 'entry' ? nameFromHash(t.hash).name || '资料' : t.kind === 'scene' ? c.scene(t.scene) ?? '地图' : c.inside?.(t) ?? KIND[t.kind] ?? '别的东西')
  const mine = (h: TargetRef): boolean => h.kind === 'scene' && h.scene === scene
  return readRelLinks(rows).flatMap((r): ShelfRel[] => {
    if (r.secret && !c.full) return []
    const say = r.say ? { say: r.say } : {}
    if (r.type === 'entity') { const to = mine(r.holder) ? r.to : mine(r.to) ? r.holder : null; return to ? [{ key: refKey(to), name: nameOf(to), ...say }] : [] }
    if (!mine(r.holder)) return []
    return [r.type === 'url' ? { key: `url:${r.url}`, name: r.title || r.url, ...say } : { key: `asset:${r.src}`, name: r.name || '文件', ...say }]
  })
}
/** 从一份底本里查地点、图块、图钉的名字。来源文件里的地点不在底本里展开，查不到。 */
export function insideDocs(docs: BaseDocs | undefined, t: TargetRef): string | null {
  if (!docs) return null
  if (t.kind === 'feature') {
    const l = docs.layers.find((x) => x.id === t.layer) as { fields?: { name?: string }; data?: { features?: Array<{ id?: unknown; properties?: Record<string, unknown> }> } } | undefined
    const v = l?.data?.features?.find((f) => String(f.id) === t.feature)?.properties?.[l.fields?.name ?? 'name']
    return typeof v === 'string' && v.trim() ? v.trim() : null
  }
  if (t.kind !== 'embedded') return null
  const e = embeddedInfo(docs.scene, t.field, t.id, (id) => { const n = docs.notes.find((x) => x._id === id); return typeof n?.name === 'string' ? n.name : null })
  return e.exists ? e.name : null
}
