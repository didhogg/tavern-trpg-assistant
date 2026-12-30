// 物品的 ⋯ 菜单（照搬 Tidy5e context-menu/tidy5e-item-context-menu.ts：每项的出现条件、写的字段都照它）。
// 写入全经人物 store（可撤销）；界面只读物品字段决定显示哪些项。没有现成后端的几项见搬运清单 §11，不在这里。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明，界面只读字段 */
import { useToastStore } from '../../../stores/toast'
import { deleteAsking } from '../../map-next/delete-asking'
import { markRaw } from 'vue'
import { usePersonStore } from '../../../stores/person'
import { useCampaignStore } from '../../../stores/campaign'
import { useModalStore } from '../../../stores/modal'
import { useActionsPrefsStore } from '../../../stores/actions-prefs'
import { categoryOf } from '../../../stores/roster'
import type { ShownActionItemMeta } from '../../../rules/kernel/action-meta'
import { isActionVisible } from '../actions-groups'
import SplitPage from './SplitPage.vue'
import PlacePage from './PlacePage.vue'
import GivePage from '../GivePage.vue'
import { otherActors } from '../give-targets'
import { openFields, openItemCard } from '../edit-open'
import { PINS_PATH, pinsOf, type DocRow } from './rows'
import { canOpenLibrary, isUnidentified } from './bag-rules'
import { MENU_OFF } from './spec'
import { hasCard, kindPhrase } from '../item-card-spec'
import { grantOff, type OffRow } from '../../../rules/kernel/frame/off'

export interface MenuEntry { key: string; label: string; danger?: boolean; disabled?: boolean; reason?: string }

/** 官方收藏（system.favorites）里这件物品的编号写法。 */
const favId = (id: string): string => `.Item.${id}`

export function useItemMenu() {
  const person = usePersonStore()
  const modal = useModalStore()
  const campaign = useCampaignStore()
  const actionsPrefs = useActionsPrefsStore()
  /** 战役里能交给的别的人物（不含自己、不含回收站）。 */
  const others = (): number => otherActors(((campaign.workspace?.data.kernel as { actors?: Array<{ id: string; adjustments?: Record<string, unknown> }> } | undefined)?.actors ?? []), person.id ?? '').length
  /** 这件物品现在在不在行动页（按当前分类的行动页显示偏好与手动标记实时判定）。 */
  const inActions = (r: DocRow): boolean => {
    const meta = (person.sheet?.view?.parts?.actions?.meta as Record<string, ShownActionItemMeta> | undefined)?.[r.id]
    if (meta) {
      const cat = person.row ? categoryOf(person.row) : 'party'
      return isActionVisible(meta, actionsPrefs.prefsFor(cat))
    }
    return ((person.sheet?.view?.parts?.actions?.sections ?? []) as any[]).some((sec) => (sec.items ?? []).some((i: any) => i.id === r.id))
  }
  const favs = (): Array<{ type: string; id: string; sort?: number }> => (person.sheet?.system.favorites ?? []) as never
  const isFav = (r: DocRow): boolean => favs().some((f) => f.id === favId(r.id))
  const set = (label: string, r: DocRow, path: string, value: unknown) => person.edit(label, [{ kind: 'item', itemId: r.id, path, value }])

  /**
   * 这件物品现在有哪些菜单项（驾驶员 12-06 瘦身）：行上已经有的不再放菜单——★ 收藏、同调 / 装备 / 准备开关、📖 展开。
   * 留下：查看资料（有库引用）· 编辑 · 放到哪个容器… · 复制 · 拆分 · 做成卷轴 / 活动设置 · 鉴定 · 行动页与置顶（置顶 = 排到本组第一个，驾驶员 12-08） · 移到自定义分组（D 单元并进「放到…」） · 删除。
   */
  function entries(r: DocRow, opts: { tab?: string } = {}): MenuEntry[] {
    const s = r.item?.system ?? {}
    const ro = person.readOnly
    const npc = person.sheet?.view?.base?.isNPC === true
    const out: MenuEntry[] = []
    if (canOpenLibrary(r.item, !!r.ref)) out.push({ key: 'lib', label: '查看资料' })
    out.push({ key: 'edit', label: hasCard(r.type) ? `编辑${kindPhrase(r.type)}` : '编辑', disabled: ro })
    if (hasCard(r.type)) out.push({ key: 'acts', label: '调整动作', disabled: ro })
    // 背包第 4 批：收藏和同调在展开区和 ⋯ 里都点得到（别的页的菜单不变）
    if (opts.tab === 'bag' && !npc) out.push({ key: 'fav', label: isFav(r) ? '取消收藏' : '收藏', disabled: ro })
    if (opts.tab === 'bag' && s.attunement && !isUnidentified(r.item)) out.push({ key: 'attune', label: s.attuned ? '取消同调' : '同调', disabled: ro })
    if (npc && 'quantity' in s) out.push({ key: 'gear', label: (s.properties ?? []).includes('gear') ? '取消随身装备' : '标为随身装备', disabled: ro })
    if ('container' in s) {
      out.push({ key: 'place', label: '放到哪个容器…', disabled: ro })
      const hasOthers = others() > 0
      out.push({ key: 'give', label: '交给…', disabled: ro || !hasOthers, ...(hasOthers ? {} : { reason: '战役里还没有别的人物' }) })
    }
    out.push({ key: 'duplicate', label: '复制一份', disabled: ro })
    if (Number(s.quantity) > 1) out.push({ key: 'split', label: '拆分堆叠…', disabled: ro })
    if (r.type === 'spell' && !s.linkedActivity) out.push({ key: 'scroll', label: '做成卷轴', disabled: ro })
    if (r.type === 'spell' && s.linkedActivity) out.push({ key: 'activity', label: '活动设置', disabled: ro })
    if (isUnidentified(r.item)) out.push({ key: 'identify', label: '鉴定', disabled: ro })
    if (!npc && r.type !== 'facility') out.push({ key: 'actionList', label: inActions(r) ? '从行动页拿掉' : '显示到行动页', disabled: ro })
    out.push({ key: 'section', label: '移到自定义分组…', disabled: ro })
    if (opts.tab) out.push({ key: `pin:${opts.tab}`, label: pinsOf(person.sheet!, opts.tab).includes(r.id) ? '取消置顶' : '置顶', disabled: ro })
    // 附带法术跟着来源物品走（§6）：菜单里去掉删除；职业学来的法术写“取下”（不标红），自己加的仍是“删除”
    const learned = r.type === 'spell' && !s.linkedActivity && r.ctx?.learned === true
    if (learned) out.push({ key: 'learnedOff', label: '取下', disabled: ro })
    else if (!(r.type === 'spell' && s.linkedActivity)) out.push({ key: 'remove', label: '删除', danger: true, disabled: ro })
    const off = MENU_OFF[r.type] ?? []
    return out.filter((e) => !off.includes(e.key))
  }

  /** 执行菜单项；lib / section 由表格自己处理（返回 false）。 */
  function run(r: DocRow, key: string): boolean {
    const s = r.item?.system ?? {}
    switch (key) {
      case 'edit':
        if (hasCard(r.type)) openItemCard(r.id)
        else openFields(r.name, { itemId: r.id, path: 'system' }, { width: 680, itemName: r.name })
        return true
      case 'acts': openItemCard(r.id, 'acts'); return true
      case 'attune': void set(`${s.attuned ? '取消同调' : '同调'}${r.name}`, r, 'system.attuned', !s.attuned); return true
      case 'equip': void set(`${s.equipped ? '卸下' : '装备'}${r.name}`, r, 'system.equipped', !s.equipped); return true
      case 'prepare': void set(`${Number(s.prepared) === 1 ? '不再准备' : '准备'}${r.name}`, r, 'system.prepared', (Number(s.prepared ?? 0) + 1) % 2); return true
      case 'fav': {
        const next = isFav(r) ? favs().filter((f) => f.id !== favId(r.id)) : [...favs(), { type: 'item', id: favId(r.id), sort: (favs().length + 1) * 100000 }]
        void person.edit(isFav(r) ? `取消收藏${r.name}` : `收藏了${r.name}`, [{ kind: 'set', path: 'system.favorites', value: next }]); return true
      }
      case 'gear': {
        const props = (s.properties ?? []) as string[]
        void set(`${props.includes('gear') ? '取消随身装备' : '标为随身装备'}：${r.name}`, r, 'system.properties', props.includes('gear') ? props.filter((p) => p !== 'gear') : [...props, 'gear']); return true
      }
      case 'activity': openFields(`${r.name} · 活动`, { itemId: r.id, path: 'system.activities' }, { width: 680 }); return true
      case 'split':
        if (Number(s.quantity) === 2) void person.splitStack(`把${r.name}拆出 1 个`, r.id, 1)
        else modal.open({ key: `person-split:${r.id}`, title: `拆分「${r.name}」`, component: markRaw(SplitPage), props: { itemId: r.id, name: r.name, quantity: Number(s.quantity) }, variant: 'dialog', width: 440, height: 320 })
        return true
      case 'scroll': void person.createScroll(`把${r.name}做成卷轴`, r.id, `法术卷轴：${r.name}`); return true
      case 'actionList': void set(inActions(r) ? `把${r.name}从行动页拿掉` : `把${r.name}显示到行动页`, r, 'flags.tavern-trpg.actionList', !inActions(r)); return true
      case 'identify': void set(`鉴定了${r.name}`, r, 'system.identified', true); return true
      case 'duplicate': void person.duplicate(`复制了${r.name}`, r.id, `${r.name}（副本）`); return true
      case 'place': modal.open({ key: `person-place:${r.id}`, title: `「${r.name}」放到哪个容器`, component: markRaw(PlacePage), props: { itemId: r.id, name: r.name, current: s.container ?? null }, variant: 'dialog', width: 460, height: 380 }); return true
      case 'give': modal.open({ key: `person-give:${r.id}`, title: '交给…', component: markRaw(GivePage), props: { itemIds: [r.id] }, variant: 'dialog', width: 560, height: 660 }); return true
      case 'learnedOff': {
        const off = ((person.sheet?.off ?? []) as OffRow[])
        void person.setOff(`取下${r.name}`, [...off, grantOff(r.id, r.name)]); return true
      }
      // 上面有只放在这里的笔记才问要不要一起删
      case 'remove': void deleteAsking([{ kind: 'item', actor: person.id ?? '', item: r.id }], `删除「${r.name}」？`, (withNotes) => person.remove(`删除了${r.name}`, r.id, { withNotes })).catch((e: unknown) => useToastStore().push('error', `没删成：${e instanceof Error ? e.message : String(e)}`)); return true
      default: {
        if (key.startsWith('pin:')) {
          const tab = key.slice(4); const cur = pinsOf(person.sheet!, tab)
          void person.edit(cur.includes(r.id) ? `取消置顶${r.name}` : `置顶了${r.name}`, [{ kind: 'set', path: `${PINS_PATH}.${tab}`, value: cur.includes(r.id) ? cur.filter((x) => x !== r.id) : [...cur, r.id] }])
          return true
        }
        return false
      }
    }
  }
  return { entries, run, isFav }
}
