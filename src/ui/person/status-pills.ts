// 状态药丸的统一来源（驾驶员 12-08）：效果页「状态」卡和外壳「添加状态」弹窗都从这里取，不各写一份。
// 分类、名字、规则原文都来自【库】本战役能看到的「状况 / 疾病 / 状态」条目（类别由规则数据登记 addProps）；
// 开关状态：名字对得上官方状态的（目盲、中毒……）就是官方状态的开 / 关；对不上的（疾病等）= 人物身上有没有从库加的那件特性。
// 库里没有、官方却有的状态（燃烧、失血、飞行……）单列「其它」。界面只取数，不算规则。
import { computed, onMounted, shallowRef } from 'vue'
import type { EntryRef } from '../../library/scopes'
import { addProps } from '../../rules/kernel/card-types'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { usePersonStore } from '../../stores/person'
import { askConfirm } from '../kit/confirm'
import { openImport } from './edit-open'
import { categoryLabel } from './status-spec'
import { originKeys, refKeys, shownName } from './table/rows'
import { statusRows, type StatusRow } from './view-tabs'

export interface Pill {
  key: string; name: string
  /** 库里这一条（同名的 2014 / 2024 各一条都收着）；官方独有的没有。 */
  refs: EntryRef[]
  official: StatusRow | null
  /** 人物身上从库加的那件特性。 */
  owned: { id: string; name: string } | null
  on: boolean
}
export interface PillGroup { key: string; label: string; pills: Pill[] }

interface LibEntries { prop: string; entries: Array<{ name: string; refs: EntryRef[] }> }

/** all = 列库里每一条（添加弹窗）；否则只列能开关的和人物已有的（状态卡：疾病等 29 条没有开关，有了才出现）。 */
export function useStatusPills(all: boolean) {
  const person = usePersonStore()
  const app = useAppStore()
  const campaign = useCampaignStore()
  const lib = shallowRef<LibEntries[]>([])

  onMounted(async () => {
    try {
      const key = campaign.owner?.ownerKey
      if (!key) return
      const library = await app.svc().backend.kernelSave.libraryOf(key)
      const out: LibEntries[] = []
      for (const prop of addProps(library.rule, 'conditions') ?? []) {
        const byName = new Map<string, EntryRef[]>()
        for (const row of await app.svc().backend.library.scoped.query(library, prop)) {
          const name = String((row.item as { name?: unknown } | null)?.name ?? '')
          if (name) byName.set(name, [...(byName.get(name) ?? []), row.ref as EntryRef])
        }
        out.push({ prop, entries: [...byName].map(([name, refs]) => ({ name, refs })) })
      }
      lib.value = out
    } catch (e) { console.warn('[trpg-assistant] 状态条目没取到', e) }
  })

  const groups = computed<PillGroup[]>(() => {
    const s = person.sheet
    if (!s) return []
    const official = statusRows(s, person.glossary)
    const officialByName = new Map(official.map((r) => [r.name, r]))
    const owned = new Map<string, { id: string; name: string }>()
    for (const i of (s.items ?? []) as Array<{ id: string; type: string }>) {
      if (i.type !== 'feat') continue
      for (const k of originKeys(s, i.id)) owned.set(k, { id: i.id, name: shownName(s, i.id) })
    }
    const used = new Set<string>()
    const out: PillGroup[] = lib.value.map(({ prop, entries }) => {
      const pills = entries.map((e): Pill => {
        const off = officialByName.get(e.name) ?? null
        if (off) used.add(off.id)
        const own = e.refs.flatMap(refKeys).map((k) => owned.get(k)).find(Boolean) ?? null
        return { key: `${prop}:${e.name}`, name: e.name, refs: e.refs, official: off, owned: own, on: off ? off.on : !!own }
      })
      return { key: prop, label: categoryLabel(prop), pills: all ? pills : pills.filter((p) => p.official || p.owned) }
    })
    const rest = all ? [] : official.filter((r) => !used.has(r.id))
    if (rest.length) out.push({ key: 'other', label: '其它', pills: rest.map((r): Pill => ({ key: `official:${r.id}`, name: r.name, refs: [], official: r, owned: null, on: r.on })) })
    return out
  })

  /** 点一个药丸：官方状态 = 开 / 关（力竭 = 0 / 1 级）；库里的疾病等 = 没有就走作者导入加上，有了就确认后移除那件特性。 */
  async function activate(p: Pill): Promise<void> {
    const off = p.official
    if (off) {
      if (off.viaItem) return
      if (off.level !== null) { void person.edit(`${p.name}设为 ${off.on ? 0 : 1} 级`, [{ kind: 'set', path: 'system.attributes.exhaustion', value: off.on ? 0 : 1 }]); return }
      void person.edit(`${off.on ? '去掉' : '加上'}状态「${p.name}」`, [{ kind: 'status', statusId: off.id, active: !off.on }])
      return
    }
    if (p.owned) {
      const yes = await askConfirm({ title: '移除', message: `移除「${p.name}」？`, details: ['会删掉人物身上这件特性。', '可以撤销。'], confirmLabel: '移除', danger: true })
      if (yes) await person.remove(`移除了「${p.name}」`, p.owned.id)
      return
    }
    if (p.refs[0]) openImport(p.refs[0], p.name, `把「${p.name}」加给这个人`)
  }
  return { groups, activate }
}
