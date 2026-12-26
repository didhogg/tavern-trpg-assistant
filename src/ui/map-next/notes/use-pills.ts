// 药丸现在写什么、点了做什么（稿 §5.4.2 那张表、§5.4.3、§5.4.12）。名字按去处现查：目标改了名跟着变，自己另写过字的不变；没了、没装写明白；资料库没读完以前先写存着的名字。
//   掷骰不靠资料库：骰式直接交给骰盘，检定按规则体系的登记开检定页；没登记的说一句，不丢。
import { computed } from 'vue'
import { splitInline } from '../../../library/inline-text'
import { pillText, tagsOf } from '../../../core/map/note-pill'
import { checkOf, pillNames, readPill, rollOf, systemKindOf, type PillModel } from '../../../core/map/note-pill-edit'
import { parseTarget, readFvtt } from '../../../core/map/note-tags'
import { systemNotes } from '../../../rules/system-modules'
import { useActivityRollStore } from '../../../stores/activity-roll'
import { useAppStore } from '../../../stores/app'
import { useCampaignStore } from '../../../stores/campaign'
import { useCheckTrayStore } from '../../../stores/check-tray'
import { useDiceStore } from '../../../stores/dice'
import { usePillTextStore } from '../../../stores/pill-texts'
import { useToastStore } from '../../../stores/toast'
import { useUiStore } from '../../../stores/ui'
import { triggerCheck } from '../../dice/entry'
import { infoOfPill, pillIcon, type From } from './open-target'
import { useNotesUi } from './use-notes'
import { useOpenLink } from './open-link'
import type { PillLook } from './views'

const ROLL_ICON: Record<string, string> = { dice: 'dice-five', autodice: 'dice-five', damage: 'sword', hit: 'target', d20: 'dice-five', initiative: 'lightning', chance: 'percent', recharge: 'timer', dc: 'seal-check', skill: 'seal-check', actSave: 'shield' }
export interface Near { /** 同一段里，这颗前面、后面的药丸（近的在前）。 */ before: string[]; after: string[] }

export function usePills(from: () => From | undefined, source?: () => string | undefined) {
  const ui = useNotesUi(), campaign = useCampaignStore(), app = useAppStore(), toast = useToastStore(), openLink = useOpenLink(from, source)
  /** 这个战役的规则体系给笔记登记了什么；没登记 = null。 */
  const spec = computed(() => (campaign.workspace ? systemNotes(app.svc().rules.get(campaign.workspace.ruleId)?.family) : null))
  const texts = usePillTextStore()
  /** 函数随目标现状换新的，正文据此重画。 */
  const look = computed(() => {
    void ui.env.value; void texts.version
    const names = pillNames(spec.value)
    return (raw: string, own: string | null): PillLook => {
      texts.want(raw)
      const text = pillText(raw, own, names), parts = tagsOf(raw), last = parts.at(-1)?.tag ?? ''
      if (ROLL_ICON[last]) return { icon: ROLL_ICON[last]!, text, role: 'roll' }
      const info = infoOfPill(raw)
      if (!info) {
        const seg = splitInline(raw)[0], to = seg?.kind === 'tag' && seg.tag === 'link' ? seg.content.slice(seg.content.lastIndexOf('|') + 1).trim() : ''
        if (/^https?:/i.test(to)) return { icon: 'link', text, role: 'link', title: to }
        if (readFvtt(to) !== null) return { icon: 'link-break', text, role: 'link', state: 'off', title: '这是 Foundry 里的内容，这里没有' }
        return { icon: parseTarget(to)?.kind === 'file' ? 'file' : pillIcon(raw), text, role: 'link' }
      }
      const v = ui.view(info), icon = v.icon || pillIcon(raw)
      if (v.state === 'gone' && !v.name) return { icon: '', text, role: 'plain' } // 这个视角看不到的那篇：只留字，不说有没有
      if (v.state === 'gone') return { icon, text, role: 'link', state: 'gone', title: info.kind === 'ext' ? ui.map.whyAway(info.ext) : `「${text}」找不到了，可能已经删了` }
      if (v.state === 'uninstalled') return { icon, text, role: 'link', state: 'uninstalled', title: '没装这本书' }
      if (v.state === 'failed') return { icon, text, role: 'link', title: '没读出来，点一下再试' }
      return { icon, text, role: 'link' }
    }
  })

  /** 骰式放进骰盘；按住 Shift 直接掷。 */
  async function rollFree(r: NonNullable<ReturnType<typeof rollOf>>, now: boolean): Promise<void> {
    const dice = useDiceStore(), tray = useCheckTrayStore()
    useActivityRollStore().clear()
    tray.tab = 'free'; tray.collapsed = false; useUiStore().diceOpen = true
    dice.setText(r.formula)
    dice.setOutcome(r.formula, r.success ? { atLeast: r.success.atLeast, successText: r.success.successText ?? null, failureText: r.success.failureText ?? null } : null)
    if (now) await dice.roll()
  }
  /** 单独写的 [察觉] 和 [DC 15]：往同一段的前后找另一半，填得更全。 */
  function other(m: Extract<PillModel, { kind: 'check' }>, near?: Near): { dc: number | null; what: string | null } {
    if (!near || (m.dc !== null && m.what)) return m
    const checks = (l: string[]) => l.map((x) => readPill(x)).filter((x): x is typeof m => x?.kind === 'check')
    if (m.what) return { ...m, dc: checks([...near.before, ...near.after]).find((x) => x.dc !== null && !x.what)?.dc ?? null }
    return { ...m, what: checks([...near.after, ...near.before]).find((x) => x.what && x.dc === null)?.what ?? null }
  }
  /** 查看时点一下（编辑时按住 Ctrl 点、小窗里点 [掷] [打开] 也是它）。 */
  async function act(raw: string, own: string | null, event?: { shiftKey?: boolean }, near?: Near): Promise<void> {
    const m = readPill(raw, own), kind = m && systemKindOf(m)
    if (kind && !spec.value?.pills.some((p) => p.id === kind.id)) { toast.push('info', `这个战役的规则里没有「${kind.label}」`, { ms: 3500 }); return }
    if (m?.kind === 'check') {
      const full = { ...m, ...other(m, near) }, req = checkOf(full, spec.value)
      triggerCheck(req ?? { kind: 'skill', ...(full.dc === null ? {} : { dc: full.dc }) }, req ? event as MouseEvent | undefined : undefined)
      return
    }
    const r = m && rollOf(m)
    if (r) { await rollFree(r, !!event?.shiftKey); return }
    await openLink(raw)
  }
  return { ui, look, act, spec }
}
