// 种族的基础条目 / 亚种（方案 A）：只读作者解析结果里的 _isSubRace/_baseName 关系。
// 交易 / 存档 / 作者导入都不改；找不到父条目就按单条显示，不按「本相」等名字猜。
import { shallowRef, watch, type Ref } from 'vue'
import type { EntryRef } from '../../library/scopes'
import type { ScopedRow } from '../../library/scoped'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { nameOf } from '../libview/pack-data'
import { addProp } from '../../rules/kernel/card-types'
import { sameRef } from '../libview/usePickList'

export interface RaceFamilyView {
  base: { name: string; ref: EntryRef }
}

const itemOf = (row: ScopedRow): Record<string, unknown> | null =>
  row.item && typeof row.item === 'object' ? row.item as Record<string, unknown> : null

/** 族键：作者名字 + 来源；基础条目和亚种共用它，不按 UI 文案猜。 */
export const raceKeyOf = (item: unknown): string => {
  const x = item && typeof item === 'object' ? item as { name?: unknown; source?: unknown; _isBaseRace?: unknown } : null
  const raw = String(x?.name ?? '')
  // 5etools 对有未命名亚种的基础种族加「(本相)」；去掉它只用于对族键，显示名不改。
  const name = x?._isBaseRace ? raw.replace(/\s*\(本相\)$/u, '') : raw
  return `${name}|${String(x?.source ?? '')}`
}

/** 亚种在作者数据里写的父族键；基础条目返回空。 */
export const raceParentOf = (item: unknown): string => {
  const x = item && typeof item === 'object' ? item as { _isSubRace?: unknown; _baseName?: unknown; _baseSource?: unknown; source?: unknown } : null
  if (!x?._isSubRace || typeof x._baseName !== 'string') return ''
  return `${x._baseName}|${String(x._baseSource ?? x.source ?? '')}`
}

const cache = new Map<string, Promise<RaceFamilyView | null>>()

async function rowsOfRace(): Promise<ScopedRow[]> {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const ownerKey = campaign.owner?.ownerKey
  if (!ownerKey) return []
  const library = await app.svc().backend.kernelSave.libraryOf(ownerKey)
  const prop = addProp(library.rule, 'races')
  if (!prop) return []
  return app.svc().backend.library.scoped.query(library, prop)
}

/**
 * 给选中的种族找基础条目。只认作者解析结果里的 _isSubRace/_baseName；
 * 父条目不在本战役库里、或这是基础条目时返回 null（界面就只显示选中那一条）。
 */
export function raceFamilyOf(ref: EntryRef | null | undefined): Promise<RaceFamilyView | null> {
  if (!ref) return Promise.resolve(null)
  const ownerKey = useCampaignStore().owner?.ownerKey ?? ''
  const key = `${ownerKey}:${ref.set}:${ref.prop}:${ref.hash}`
  const hit = cache.get(key)
  if (hit) return hit
  const load = (async () => {
    const rows = await rowsOfRace()
    const row = rows.find((x) => sameRef(x.ref, ref))
    if (!row) return null
    const parentKey = raceParentOf(itemOf(row))
    if (!parentKey) return null
    const base = rows.find((x) => raceKeyOf(itemOf(x)) === parentKey)
    if (!base) return null
    return { base: { name: nameOf(base.item), ref: base.ref } }
  })().catch((e) => {
    console.warn('[trpg-assistant] 读种族基础条目失败', e)
    return null
  })
  cache.set(key, load)
  return load
}

/** 组件只读：选中种族变化时换基础条目；不写人物、不触发结算。 */
export function useRaceFamily(ref: Ref<EntryRef | null | undefined>) {
  const family = shallowRef<RaceFamilyView | null>(null)
  const campaign = useCampaignStore()
  let seq = 0
  watch(
    [ref, () => campaign.owner?.ownerKey],
    async ([current]) => {
      const n = ++seq
      const next = await raceFamilyOf(current as EntryRef | null | undefined)
      if (n === seq) family.value = next
    },
    { immediate: true },
  )
  return family
}
