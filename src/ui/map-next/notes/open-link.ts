// 点名字去它指的地方：笔记、人物、物品、地点、资料库条目、附件、网页、作者标签（{@creature …}）。骰式、检定不走这里（use-pills.ts）。
//   没了、看不到、没装：说一句，不报错、不乱跳。
import { placeOfArea, sectionOfArea } from './area-link'
import { bookNoteOf } from '../../../core/map/book-cut'
import { useAppStore } from '../../../stores/app'
import { useLibViewStore } from '../../../stores/libview'
import { useLibraryDiceStore } from '../../../stores/library-dice'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { splitInline } from '../../../library/inline-text'
import { parseTarget, readFvtt } from '../../../core/map/note-tags'
import { isMacroSource, macroSaid, scenesForMacro } from '../../../core/map/macro-link'
import { ASSET_PREFIX } from '../../../core/files/asset-ref'
import { resolveTagOnce } from '../../libview/useTags'
import { openEntry, openReader } from '../../libview/open'
import { openNote } from './open'
import { extOf } from '../../../core/map/note-mentions'
import { goToKey, goToPlace, infoOfPill, openPlace, openTarget as openAt, parseAreaKey, type From } from './open-target'
import type { KeyInfo } from '../../../core/map/refs'

const openTarget = (to: KeyInfo, from?: From): void => { if (to.kind === 'feature' || to.kind === 'embedded') openPlace(to, from); else openAt(to, from) }

/** source = 这段字写在哪一篇笔记里（认它出自哪本书用）。 */
export function useOpenLink(from: () => From | undefined, source?: () => string | undefined) {
  const toast = useToastStore()
  return async function onPill(raw: string): Promise<void> {
    const app = useAppStore(), map = useMapStore(), lib = useLibViewStore(), dice = useLibraryDiceStore()
    const seg = splitInline(raw)[0]
    if (!seg || seg.kind !== 'tag') return
    const info = (m: string): void => void toast.push('info', m, { ms: 3500 })
    if (seg.tag === 'link') {
      const bar = seg.content.lastIndexOf('|')
      const target = bar >= 0 ? seg.content.slice(bar + 1).trim() : ''
      if (/^https?:\/\//i.test(target)) { window.open(target, '_blank', 'noopener,noreferrer'); return }
      const source_ = readFvtt(target) // 只有 Foundry 里才有的去处
      if (source_ !== null) {
        if (!isMacroSource(source_)) { info('这是 Foundry 里的内容，这里没有'); return }
        const at = from(), note = source?.() ?? (at && 'note' in at ? at.note : undefined), label = seg.content.slice(0, Math.max(0, bar)).trim()
        const found = note ? scenesForMacro((map.wholeMap ?? {}) as { journal?: unknown; scenes?: unknown }, note, label) : []
        if (found.length === 1) goToPlace(`scene:${found[0]}`, at); else info(macroSaid(label, found.length))
        return
      }
      const t = parseTarget(target)
      if (!t) { info('这个链接读不懂，原样保留着'); return }
      const away = extOf(t)
      if (away) { info(map.whyAway(away)); return }
      if (t.kind === 'heading' && map.visibleById.get(t.note)) { openNote({ note: t.note, page: t.page, focus: `#${t.heading}` }); return } // 没有这个标题了就停在这一页开头
      if (t.kind === 'note' || t.kind === 'heading') {
        if (!map.visibleById.get(t.note)) { info('这篇笔记已经不在了，或者当前无法打开'); return }
        openTarget({ kind: 'note', note: t.note, ...(t.page ? { page: t.page } : {}) }, from()); return
      }
      if (t.kind === 'person') { openTarget({ kind: 'actor', actor: t.person }, from()); return }
      if (t.kind === 'item') { openTarget({ kind: 'item', actor: t.actor, item: t.item }, from()); return }
      if (t.kind === 'entry') { openEntry({ set: t.set, prop: t.prop, hash: t.hash }, seg.content.slice(0, Math.max(0, bar))); return }
      if (t.kind === 'file') {
        const url = await app.svc().assets.url(`${ASSET_PREFIX}${t.file}`).catch(() => null)
        if (url) window.open(url, '_blank', 'noopener,noreferrer'); else info('这个文件读不到（可能没随包带来）')
        return
      }
      const at = infoOfPill(raw)
      if (at) { openTarget(at, from()); return }
    }
    if (seg.tag === 'area') {
      const [label = '', key = ''] = seg.content.split('|')
      // 书里写的是区域编号（不是本插件的要素键）：图上的图钉 → 阅读器的那一节
      const at = from(), note = source?.() ?? (at && 'note' in at ? at.note : undefined)
      const book = note ? map.noteBooks.get(note) ?? null : null
      const k = parseAreaKey(key) ?? await placeOfArea(map, key, label, book)
      if (!k) {
        const section = await sectionOfArea(app, map, lib, key, label, book)
        // 那一节已经在战役里了：开那篇笔记，没有才开阅读器
        const own = section ? bookNoteOf(map.visibleNotes, map.noteFolders, section.set, section.prop, section.id, key) : null
        if (own) openTarget({ kind: 'note', note: own }, from()); else if (section) openReader(section); else info(`找不到区域「${label}」：${!book && map.booksHere.length > 1 ? '战役里几本书都有这个编号，名字也对不上是哪一本' : '这本书的地图没导入，资料库里也没装这本书'}`)
        return
      }
      if (k.kind === 'feature') goToKey(`${k.layer}/${k.feature}`); else openTarget(k, from())
      return
    }
    // 作者标签（{@creature …}、{@dice …} 等）：问作者函数，认得是条目就打开、是骰式交给骰盘；认不出就只显示
    const codeSet = lib.campaignLib?.codeSet
    if (codeSet) {
      try {
        const r = await resolveTagOnce(app.svc(), codeSet, `@${seg.tag}`, seg.content)
        if (r.kind === 'dice') { dice.open(r.entry, codeSet, {}); return }
        if (r.kind === 'link' && r.target.located?.kind === 'entry') { openEntry({ set: r.target.located.set, prop: r.target.located.prop, hash: r.target.located.hash }, r.label); return }
        if (r.kind === 'link' && (r.target.located?.kind === 'corpus' || r.target.located?.kind === 'document')) { const at = r.target.located; openReader({ set: at.set, prop: at.prop, id: at.id ?? at.hash, name: r.label, ...(r.target.part ? { part: r.target.part } : {}) }); return } // 书、冒险、规则速查：停在写着的那一章、那一节
        if (r.kind === 'link') { info(`库里找不到「${r.label}」：可能它所在的书或包还没装`); return }
      } catch (e) { console.warn('[trpg-assistant] 药丸解析失败', e) }
    }
    info('这个引用暂时只能显示，不能在这里打开')
  }
}
