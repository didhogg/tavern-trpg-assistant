// 药丸现在写什么、点了去哪（稿 §5.4.3、§5.4.12）。名字按去处现查：目标改了名跟着变，自己另写过字的不变；没了、没装写明白；资料库没读完以前先写存着的名字。
import { computed } from 'vue'
import { splitInline } from '../../../library/inline-text'
import { pillText, tagsOf } from '../../../core/map/note-pill'
import { parseTarget, readFvtt } from '../../../core/map/note-tags'
import { infoOfPill, pillIcon, type From } from './open-target'
import { useNotesUi } from './use-notes'
import { usePillClick } from './pill-click'
import type { PillLook } from './views'

const ROLL_ICON: Record<string, string> = { dice: 'dice-five', autodice: 'dice-five', damage: 'sword', hit: 'target', d20: 'dice-five', initiative: 'lightning', chance: 'percent', recharge: 'timer', dc: 'seal-check', skill: 'seal-check', actSave: 'shield' }
export function usePills(from: () => From | undefined) {
  const ui = useNotesUi()
  const act = usePillClick(from)
  /** 函数随目标现状换新的，正文据此重画。 */
  const look = computed(() => {
    void ui.env.value
    return (raw: string, own: string | null): PillLook => {
      const text = pillText(raw, own), parts = tagsOf(raw), last = parts.at(-1)?.tag ?? ''
      if (ROLL_ICON[last]) return { icon: ROLL_ICON[last]!, text, role: 'roll' }
      const info = infoOfPill(raw)
      if (!info) {
        const seg = splitInline(raw)[0], to = seg?.kind === 'tag' && seg.tag === 'link' ? seg.content.slice(seg.content.lastIndexOf('|') + 1).trim() : ''
        if (/^https?:/i.test(to)) return { icon: 'link', text, role: 'link', title: to }
        if (readFvtt(to) !== null) return { icon: 'link-break', text, role: 'link', state: 'off', title: '这是 Foundry 里的内容，这里没有' }
        return { icon: parseTarget(to)?.kind === 'file' ? 'file' : pillIcon(raw), text, role: 'link' }
      }
      const v = ui.view(info), icon = v.icon || pillIcon(raw)
      if (v.state === 'gone') return { icon, text, role: 'link', state: 'gone', title: `「${text}」找不到了，可能已经删了` }
      if (v.state === 'uninstalled') return { icon, text, role: 'link', state: 'uninstalled', title: '没装这本书' }
      return { icon, text, role: 'link' }
    }
  })
  return { ui, look, act }
}
