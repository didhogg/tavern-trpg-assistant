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
export function collectNotes(layers: unknown[], journal: unknown[]) {
  const notes = new Map<string, Row>()
  const byOrigin = new Map<string, Row>()
  for (const j of journal) if (object(j) && typeof j._id === 'string') {
    notes.set(j._id, j)
    const origin = str(flags(j).origin)
    if (origin) byOrigin.set(origin, j)
  }
  const added: Row[] = []
  const next = layers.map(l => {
    if (!object(l) || !object(l.data) || !Array.isArray(l.data.features)) return l
    const fields = object(l.fields) ? l.fields : {}
    const nameKey = str(fields.name) || 'name'
    let changed = false
    const features = l.data.features.map((f: unknown, i: number) => {
      if (!object(f) || !object(f.properties)) return f
      const p = f.properties
      if (Array.isArray(p.note) && p.note.some(id => notes.has(id)) && !p.sourceText && !p.sourceUrl && !p.links && !p.sourceLinks) return f
      const origin = JSON.stringify([l.id, String(f.id ?? ('#' + i))])
      const old = byOrigin.get(origin)
      if (!p.description && !p.sourceText && !p.sourceUrl && !p.sourceLinks && !p.links && !old) return f
      const entries = str(p.sourceText) || (nameKey !== 'description' ? str(p.description) : '')
      const links = [...list(p.sourceLinks), ...list(p.links)]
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
      for (const key of ['description','sourceText','sourceLinks','sourceUrl','sourceTitle','links']) {
        if (Object.values(fields).includes(key)) continue
        if (typeof p[key] === 'string' && !['links','sourceLinks'].includes(key)) delete props[key]
        if (Array.isArray(p[key]) && ['links','sourceLinks'].includes(key)) delete props[key]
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
