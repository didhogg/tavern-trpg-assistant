// 导出再导回的比较（P8-5-R 第 5c 步，规划 §4.11）：把一份地图块里每张图的全部内容列成一条条事实，编号换成名字和路径，两份清单逐条比。
//   不调用导出 / 导回用的任何函数：场景、文件夹、图层、来源用途、修改、笔记、挂接、关联都直接从存档字段数。
type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): Doc[] => (Array.isArray(v) ? v.filter(isObject) as Doc[] : [])
const idOf = (d: Doc): string => String(d._id ?? d.id ?? '')
const sorted = (v: unknown): unknown => (Array.isArray(v) ? v.map(sorted) : isObject(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v)

/** 用途里的 part 是原件自己的编号（只出原件的哪一部分），导回后不该变，原样比。
 * sceneName：场景编号 → 标签（导出前后同一张图给同一个标签）。only = 只列这些图。 */
export function mapFacts(raw: unknown, sceneName: ReadonlyMap<string, string>): string[] {
  const b = isObject(raw) ? raw : {}
  const folders = new Map(list(b.folders).map((f) => [idOf(f), f]))
  const pathOf = (id: unknown): string => { const out: string[] = []; for (let c = folders.get(String(id ?? '')), n = 0; c && n < 20; c = folders.get(String(c.folder ?? '')), n++) out.unshift(String(c.name)); return out.join(' › ') }
  const label = new Map<string, string>()
  for (const [id, f] of folders) label.set(id, `〔夹 ${pathOf(id)}${f.type === 'Scene' ? '' : '（笔记）'}〕`)
  for (const [id, n] of sceneName) label.set(id, `〔图 ${n}〕`)
  for (const s of list(b.sources)) label.set(idOf(s), `〔源 ${String(s.name)}｜${String(s.entry)}〕`)
  for (const n of list(b.journal)) label.set(idOf(n), `〔笔记 ${String(n.name)}〕`)
  for (const l of list(b.layers)) if (!idOf(l).startsWith('src.')) label.set(idOf(l), `〔层 ${sceneName.get(String(l.scene)) ?? '?'}｜${String(l.name)}〕`)
  // Compendium.… 是「原来出自哪个合集」的出处，指的是包外的合集，不换
  const text = (v: unknown): string => JSON.stringify(sorted(v)).replaceAll('%3A', ':').replace(/Compendium\.[^"]+|[A-Za-z0-9_-]{6,}/g, (t) => label.get(t) ?? t)
  /** 出包时盖的来源章、官方的统计时间不算内容。 */
  const bare = (d: Doc): Doc => {
    const { _stats, from: _from, ...rest } = d
    const mine = isObject(rest.flags) && isObject(rest.flags['trpg-assistant']) ? rest.flags['trpg-assistant'] : null
    if (!mine || !('from' in mine)) return rest
    const { from: _f, ...flags } = mine
    return { ...rest, flags: { ...(rest.flags as Doc), 'trpg-assistant': flags } }
  }
  const out: string[] = []
  const used = new Set<string>()
  for (const s of list(b.scenes)) {
    const id = idOf(s), at = sceneName.get(id)
    if (!at) continue
    for (let c = folders.get(String(s.folder ?? '')), n = 0; c && n < 20; c = folders.get(String(c.folder ?? '')), n++) used.add(idOf(c))
    const { regions, notes, levels, sort: _sort, ...rest } = bare(s)
    out.push(`${at} 场景 ${text(rest)}`)
    for (const l of list(levels)) out.push(`${at} 楼层 ${text(l)}`)
    for (const n of list(notes)) out.push(`${at} 图钉 ${text(n)}`)
    for (const r of list(regions)) out.push(`${at} 区域 ${text(r)}`)
    // 同级里排第几
    const mates = list(b.scenes).filter((x) => sceneName.has(idOf(x)) && pathOf(x.folder).split(' › ')[0] === pathOf(s.folder).split(' › ')[0] && parentOf(x) === parentOf(s)).sort((x, y) => Number(x.sort ?? 0) - Number(y.sort ?? 0))
    out.push(`${at} 同级次序 ${mates.findIndex((x) => idOf(x) === id) + 1}/${mates.length}`)
    for (const l of list(b.layers).filter((x) => x.scene === id)) out.push(`${at} 图层 ${text(bare(l))}`)
    const here = list(b.sources).filter((x) => list(x.uses).some((u) => u.scene === id))
    for (const x of here) { const { uses, edits, ...meta } = x; out.push(`${at} 来源 ${text(meta)}`); for (const u of list(uses).filter((y) => y.scene === id)) { const { part, ...r } = u; out.push(`${at} 用途 ${String(x.name)} ${text(r)} 部分=${String(part ?? '')}`) }; for (const [k, e] of Object.entries(isObject(edits) ? edits : {})) out.push(`${at} 修改 ${String(x.name)} ${k} ${text(e)}`) }
  }
  for (const id of used) { const { _id, sort: _sort, ...f } = bare(folders.get(id)!); out.push(`文件夹 ${pathOf(id)} ${text(f)}`) }
  // 页按官方的 sort 排（界面也这么排），存放的先后不算
  for (const n of list(b.journal)) out.push(`笔记 ${text({ ...bare(n), pages: list(n.pages).map((p, i) => ({ p, i })).sort((x, y) => Number(x.p.sort ?? 0) - Number(y.p.sort ?? 0) || x.i - y.i).map((x) => x.p) })}`)
  for (const l of list(b.noteLinks)) { const { id: _i, ...r } = l; out.push(`笔记挂接 ${text(r)}`) }
  for (const l of list(b.relLinks)) { const { id: _i, ...r } = l; out.push(`关联 ${text(r)}`) }
  return out.sort()
}
const parentOf = (s: Doc): string => { const f = isObject(s.flags) && isObject(s.flags['trpg-assistant']) ? s.flags['trpg-assistant'] : {}; return typeof f.parent === 'string' ? f.parent : '' }

/** 两份清单的差别（多重集合）：只在一边有的。 */
export function factsDiff(before: readonly string[], after: readonly string[]): { lost: string[]; extra: string[] } {
  const count = new Map<string, number>()
  for (const x of before) count.set(x, (count.get(x) ?? 0) + 1)
  const extra: string[] = []
  for (const x of after) { const n = count.get(x) ?? 0; if (n) count.set(x, n - 1); else extra.push(x) }
  return { lost: [...count].flatMap(([x, n]) => Array.from({ length: n }, () => x)), extra }
}
