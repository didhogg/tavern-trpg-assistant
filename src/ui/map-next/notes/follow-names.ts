// 人物、物品、地点、地图、笔记改了名，正文里没另写过字的那几处跟着改（开发指令 §2.6）：存着的字和改以前的名字相同，才算没另写。
//   在插件开着的时候一直看着被提到的东西叫什么，一变就把字改掉。存进去的字是新的，所以药丸、搜索、复制、导出、给 AI 的内容都一致。
import { computed, watch } from 'vue'
import { isNameOf, labelsIn } from '../../../core/map/note-tags'
import { useCampaignStore } from '../../../stores/campaign'
import { useMapStore } from '../../../stores/map'
import { infoOfPill } from './open-target'
import { useNotesUi } from './use-notes'

const found = new WeakMap<object, string[]>()
const mentioned = (entries: unknown[]): string[] => { let l = found.get(entries); if (!l) { l = [...new Set(labelsIn(entries))]; found.set(entries, l) } return l }

export function followNames(): () => void {
  const ui = useNotesUi(), map = useMapStore(), campaign = useCampaignStore()
  /** 提到的东西现在叫什么（同一样东西可能有几种叫法，次序固定）；查不到、不在这里改名的（资料条目）不管。 */
  const names = (key: string): string[] | null => {
    const info = infoOfPill(key)
    if (!info || info.kind === 'entry') return null
    if (info.kind === 'note' || info.kind === 'page') { const n = map.noteById.get(info.note); if (!n) return null; const id = 'page' in info ? info.page : undefined, p = id ? n.pages.find((x) => x.id === id) : null; return p ? [n.name, p.name, `${n.name} › ${p.name}`] : [n.name] }
    const v = ui.view(info)
    if (v.state !== 'ok') return null
    return info.kind === 'item' ? [v.name, v.name.slice(0, v.name.lastIndexOf(' · '))] : [v.name]
  }
  const now = computed(() => {
    const out = new Map<string, string[]>()
    for (const n of map.notes) for (const p of n.pages) if (p.plain === undefined && p.entries && !p.imported) for (const k of mentioned(p.entries)) if (!out.has(k)) { const l = names(k); if (l) out.set(k, l) }
    return out
  })
  const known = new Map<string, string[]>()
  let owner: unknown = null
  return watch(now, (cur) => {
    if (campaign.owner?.ownerKey !== owner) { known.clear(); owner = campaign.owner?.ownerKey ?? null } // 换了战役、换了存档：从头记
    const changed = new Map<string, Array<[string, string]>>()
    for (const [k, l] of cur) { const old = known.get(k), diff = old?.length === l.length ? l.flatMap((x, i): Array<[string, string]> => (x && old[i] && old[i] !== x ? [[old[i]!, x]] : [])) : []; if (diff.length) changed.set(k, diff); known.set(k, l) }
    if (changed.size && !campaign.readOnly) map.renameMentions((key, text) => changed.get(key)?.find(([from]) => isNameOf(text, from))?.[1])
  }, { immediate: true })
}
