// 地图库里一张图自己带着的关联（只看）：对方叫什么、写的那句说明。对方不在这份底本里的，写存着的名字，不写编号。
import { extName, parseExt } from '../../../core/map/lineage'
import { readRelLinks } from '../../../core/map/note-links'
import { refKey, type TargetRef } from '../../../core/map/refs'
import { nameFromHash } from '../../../library/hash-source'

export interface ShelfRel { key: string; name: string; say?: string }
const KIND: Partial<Record<TargetRef['kind'], string>> = { feature: '地点', embedded: '地图上的东西', actor: '人物', item: '物品' }
export function shelfRels(rows: unknown, scene: string, c: { full: boolean; scene: (id: string) => string | null }): ShelfRel[] {
  const nameOf = (t: TargetRef): string => (t.kind === 'ext' ? extName(parseExt(t.ext)) : t.kind === 'entry' ? nameFromHash(t.hash).name || '资料' : t.kind === 'scene' ? c.scene(t.scene) ?? '地图' : KIND[t.kind] ?? '别的东西')
  const mine = (h: TargetRef): boolean => h.kind === 'scene' && h.scene === scene
  return readRelLinks(rows).flatMap((r): ShelfRel[] => {
    if (r.secret && !c.full) return []
    const say = r.say ? { say: r.say } : {}
    if (r.type === 'entity') { const to = mine(r.holder) ? r.to : mine(r.to) ? r.holder : null; return to ? [{ key: refKey(to), name: nameOf(to), ...say }] : [] }
    if (!mine(r.holder)) return []
    return [r.type === 'url' ? { key: `url:${r.url}`, name: r.title || r.url, ...say } : { key: `asset:${r.src}`, name: r.name || '文件', ...say }]
  })
}
