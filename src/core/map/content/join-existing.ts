// 后来补的表、附属资料放到一张已经有的图上（P8-rendering 支线 2）：和图上现成的地点核对，对得上就挂上，和一起导入时一个结果。
//   做法也一样：文件作为附属资料交给那份地点文件（原件表、依赖里多一份），读取缓存按新的依赖重建；存档不多一格。
//   地点编号、上面的笔记、关联、用户的修改都在那份来源自己的记录里，这里一个不碰。
import type { SourceDoc } from '../sources/records'
import type { CatalogItem, OriginalFile } from '../sources/types'
import { homeOf } from './home'
import type { ImportAnalysis } from './import'
import type { ReadItem } from './relate'
import { figureBatches, groupOf, hang, type HostHint } from './relate-tables'

/** 图上现成的一份地点文件。 */
export interface ExistingHost { doc: SourceDoc; items: readonly CatalogItem[]; read: (item: string) => Promise<readonly unknown[]>; hint?: HostHint }
export interface Joined {
  /** 哪份新文件挂到哪份地点文件上。 */
  pairs: Array<{ from: string; to: string }>
  /** 新文件里全都对上了的列表：图上已经有它们，不再画第二遍。 */
  matched: Map<string, Set<string>>
  /** 每份新文件在图上对上了几条。 */
  hits: Map<string, number>
}

/** 这些新来源（只收表和附属资料）和图上现成的地点核对。 */
export async function joinExisting(a: ImportAnalysis, docs: readonly SourceDoc[], hosts: readonly ExistingHost[], read: ReadItem): Promise<Joined> {
  const out: Joined = { pairs: [], matched: new Map(), hits: new Map() }
  const groups = []
  for (const d of docs) groups.push(await groupOf({ a, read }, d))
  for (const h of hosts) {
    const batches = await figureBatches(h.items.filter((i) => i.what === 'thing' && homeOf(i) === 'feature'), h.read, h.hint)
    for (const g of groups) if (hang(g, batches, h.hint?.size ?? null).length) out.pairs.push({ from: g.doc.id, to: h.doc.id })
  }
  for (const g of groups) { if (g.matched.size) out.matched.set(g.doc.id, g.matched); if (g.hit) out.hits.set(g.doc.id, g.hit) }
  return out
}

/** 把几份文件交给一份地点文件；已经有同样内容的不重复加，路径撞了的换个名字。batch = 和它同一批的全部原件（按路径取，不能撞）。 */
export function handTo(host: SourceDoc, files: readonly OriginalFile[], batch: readonly OriginalFile[]): SourceDoc {
  const taken = new Map([...batch, ...host.files].map((f) => [f.path, f.hash])), have = new Set(host.files.map((f) => f.hash)), add: OriginalFile[] = []
  for (const f of files) {
    if (have.has(f.hash)) continue
    let path = f.path
    for (let n = 2; taken.has(path) && taken.get(path) !== f.hash; n++) path = f.path.replace(/(\.[^./]+)?$/, (ext) => `（${n}）${ext}`)
    have.add(f.hash); taken.set(path, f.hash); add.push(path === f.path ? f : { ...f, path, name: path.split('/').pop()! })
  }
  return add.length ? { ...host, files: [...host.files, ...add], deps: [...host.deps, ...add.map((f) => f.path)] } : host
}
