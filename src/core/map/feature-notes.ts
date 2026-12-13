import { MAP_FLAG } from './data'
import { docId } from './ids'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): unknown[] => Array.isArray(v) ? v : []
const str = (v: unknown) => typeof v === 'string' ? v : ''
const flags = (o: Row) => {
  const f = object(o.flags) ? o.flags[MAP_FLAG] : null
  return object(f) ? f : {}
}

// 旧图和新包走同一转换。按层和要素编号认回原笔记，重导不覆盖手改内容。
// 7b：要素自己的 links[]（tavern-map 用户补的链接 / [关联 → 网页链接]）是要素的轻字段，留在要素上、不再挪进来源笔记；
//   只挪导入带来的来源（sourceText / description / sourceLinks / sourceUrl）。以前已经挪进笔记的链接照旧在笔记里（[网页链接] 里标「来自笔记」）。
export function collectNotes(layers: unknown[], journal: unknown[]) {
  const notes = new Map<string, Row>()
  const byOrigin = new Map<string, Row>()
  for (const j of journal) if (object(j) && typeof j._id === 'string') {
    notes.set(j._id, j)
    const origin = str(flags(j).origin)
    if (origin) byOrigin.set(origin, j)
  }
  const added: Row[] = []
  const byPersonal = new Map<string, Row>()
  for (const j of journal) if (object(j) && str(flags(j).personal)) byPersonal.set(str(flags(j).personal), j)
  /** tavern-map 包的个人笔记（7b，feature-import 记成 personalNote）：写成一条手写笔记挂上（手写 = 没有 origin），按 personal 认回，重导不重复、不盖。 */
  const personalNote = (l: Row, f: Row, i: number, name: string): string | null => {
    const p = f.properties as Row
    const text = str(p.personalNote).trim()
    if (!text) return null
    const key = JSON.stringify([l.id, String(f.id ?? ('#' + i)), 'personal'])
    const have = byPersonal.get(key)
    if (have) return str(have._id)
    const id = docId()
    const note = { _id: id, name: `${name} · 个人笔记`, pages: [{ _id: docId(), type: 'text', name, flags: { [MAP_FLAG]: { entries: text.split(/\n{2,}/).map((t) => t.trim()).filter(Boolean) } } }], flags: { [MAP_FLAG]: { manual: true, personal: key, source: 'tavern-map 个人笔记' } } }
    notes.set(id, note); byPersonal.set(key, note); added.push(note)
    return id
  }
  const next = layers.map(l => {
    if (!object(l) || !object(l.data) || !Array.isArray(l.data.features)) return l
    const fields = object(l.fields) ? l.fields : {}
    const nameKey = str(fields.name) || 'name'
    let changed = false
    const features = l.data.features.map((f0: unknown, i: number) => {
      if (!object(f0) || !object(f0.properties)) return f0
      let f: Row = f0
      if (f.properties && str((f.properties as Row).personalNote)) {
        const pn = personalNote(l, f, i, str((f.properties as Row)[nameKey]) || str((f.properties as Row).name) || str(l.name))
        const { personalNote: _drop, ...rest } = f.properties as Row
        void _drop
        const refs = new Set(Array.isArray(rest.note) ? rest.note : rest.note ? [rest.note] : [])
        if (pn) refs.add(pn)
        f = { ...f, properties: { ...rest, ...(refs.size ? { note: [...refs] } : {}) } }
        changed = true
      }
      const p = f.properties as Row
      if (Array.isArray(p.note) && p.note.some(id => notes.has(id)) && !p.sourceText && !p.sourceUrl && !p.sourceLinks) return f
      const origin = JSON.stringify([l.id, String(f.id ?? ('#' + i))])
      const old = byOrigin.get(origin)
      if (!p.description && !p.sourceText && !p.sourceUrl && !p.sourceLinks && !old) return f
      const entries = str(p.sourceText) || (nameKey !== 'description' ? str(p.description) : '')
      const links = [...list(p.sourceLinks)]
      if (p.sourceUrl) links.push({ title: p.sourceTitle, url: p.sourceUrl })
      if (!entries && !links.length && !old) return f
      const name = str(p[nameKey]) || str(p.name) || str(l.name)
      const source = str(p.sourceTitle) || (object(l.source) && str(l.source.label)) || str(l.name)
      const page = { _id: docId(), type: 'text', name, flags: { [MAP_FLAG]: { entries: [entries], links } } }
      const id = old ? str(old._id) : docId()
      if (!old) {
        const note = { _id: id, name, pages: [page], flags: { [MAP_FLAG]: { origin, source } } }
        notes.set(id, note)
        added.push(note)
      } else if (!flags(old).edited && (entries || links.length)) {
        const previous = list(old.pages)[0]
        if (object(previous)) page._id = str(previous._id)
        notes.set(id, { ...old, name, pages: [page] })
      }
      const refs = new Set(Array.isArray(p.note) ? p.note : p.note ? [p.note] : [])
      if (refs.has(id) && !entries && !links.length) return f
      refs.add(id)
      const props: Row = { ...p, note: [...refs] }
      for (const key of ['description','sourceText','sourceLinks','sourceUrl','sourceTitle']) {
        if (Object.values(fields).includes(key)) continue
        if (typeof p[key] === 'string' && key !== 'sourceLinks') delete props[key]
        if (Array.isArray(p[key]) && key === 'sourceLinks') delete props[key]
      }
      changed = true
      return { ...f, properties: props }
    })
    return changed ? { ...l, data: { ...l.data, features } } : l
  })
  return { layers: next, journal: [...journal.map(j => object(j) ? notes.get(str(j._id)) ?? j : j), ...added] }
}

export function noteIndex(journal: unknown[]) {
  const index = new Map<string, { id: string; name: string; source: string; text: string; links: { title: string; url: string }[] }>()
  for (const j of journal) {
    if (!object(j) || (!flags(j).origin && !flags(j).manual)) continue
    const page = list(j.pages)[0]
    if (!object(page)) continue
    const links = new Map<string, string>()
    for (const l of list(flags(page).links)) {
      if (object(l) && typeof l.url === 'string' && /^https?:\/\//i.test(l.url)) links.set(l.url, str(l.title) || l.url)
    }
    const id = str(j._id)
    index.set(id, { id, name: str(j.name), source: str(flags(j).source), text: list(flags(page).entries).map(str).join('\n'), links: [...links].map(([url,title]) => ({ url,title })) })
  }
  return index
}

export function reviseNote(journal: unknown[], id: string, text: string) {
  return journal.map(j => {
    if (!object(j) || j._id !== id || (!flags(j).origin && !flags(j).manual)) return j
    const pages = list(j.pages).map((page,i) => i || !object(page) ? page : {
      ...page, flags: { ...(object(page.flags) ? page.flags : {}), [MAP_FLAG]: { ...flags(page), entries: [text] } },
    })
    return { ...j, pages, flags: { ...(object(j.flags) ? j.flags : {}), [MAP_FLAG]: { ...flags(j), edited: true } } }
  })
}
