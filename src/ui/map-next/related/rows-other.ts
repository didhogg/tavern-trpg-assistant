// 【关联 · 其他】（稿 §5.9.11，纯计算）：网址、参考图、文件、提到这里的笔记、这里的笔记提到的笔记，有才出现。
//   网址、参考图、文件只列用户自己加的；正文里的网址、图片、附件不收过来。
import type { LinkItem } from '../../../core/map/links-of'
import { byAdded, byName, goneGroup, type RelNode, type RelSort } from './rel-tree'

export interface OtherFact { item: LinkItem; kind: 'url' | 'picture' | 'file' | 'note'; name: string; /** 图片：画小图的地址。 */ thumb?: string; /** 笔记：在哪个文件夹。 */ folder?: string; /** 不在了：为什么。 */ gone?: string }
/** 站名：网址里的主机，去掉 www.。 */
export const siteOf = (url: string): string => { try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' } }

export function otherNodes(facts: readonly OtherFact[], sort: RelSort): RelNode[] {
  const list = [...facts].sort((a, b) => (sort === 'name' ? byName(a, b) : byAdded(a.item, b.item))), url = (f: OtherFact): string => siteOf(f.item.key.slice(4))
  const node = (f: OtherFact): RelNode => ({ key: f.item.key, name: f.name, kids: [], item: f.item, icon: f.kind === 'url' ? 'link' : f.kind === 'note' ? 'file-text' : f.kind === 'picture' ? 'image' : 'file', ...(f.kind === 'url' && url(f) && url(f) !== f.name ? { lines: [url(f)] } : f.folder ? { lines: [f.folder] } : {}), ...(f.thumb ? { thumb: f.thumb } : {}), ...(f.gone ? { gone: f.gone } : {}) })
  const box = (key: string, name: string, is: (f: OtherFact) => boolean): RelNode[] => { const kids = list.filter((f) => !f.gone && is(f)).map(node); return kids.length ? [{ key: `o:${key}`, name, kids, counted: true }] : [] }
  return [...box('url', '网址', (f) => f.kind === 'url'), ...box('picture', '参考图', (f) => f.kind === 'picture'), ...box('file', '文件', (f) => f.kind === 'file'), ...box('back', '提到这里的笔记', (f) => f.kind === 'note' && !!f.item.back), ...box('note', '这里的笔记提到的笔记', (f) => f.kind === 'note' && !f.item.back), ...goneGroup('o', list.filter((f) => f.gone).map(node))]
}
