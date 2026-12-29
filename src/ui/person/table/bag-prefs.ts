// 背包选过的分组方式和排序方式记在本机（localStorage），不进战役存档。
export interface BagPrefs { grouping: string; sort: string }
const KEY = 'trpg-assistant:bag-prefs'
const defaultStorage = (): Storage | null => {
  try { return typeof localStorage === 'undefined' ? null : localStorage } catch { return null }
}
export function readBagPrefs(storage: Storage | null = defaultStorage()): BagPrefs {
  if (!storage) return { grouping: '', sort: '' }
  try {
    const raw = storage.getItem(KEY)
    if (!raw) return { grouping: '', sort: '' }
    const v = JSON.parse(raw) as Partial<BagPrefs> | null
    return { grouping: typeof v?.grouping === 'string' ? v.grouping : '', sort: typeof v?.sort === 'string' ? v.sort : '' }
  } catch { return { grouping: '', sort: '' } }
}
export function writeBagPrefs(prefs: BagPrefs, storage: Storage | null = defaultStorage()): void {
  if (!storage) return
  try { storage.setItem(KEY, JSON.stringify({ grouping: prefs.grouping, sort: prefs.sort })) } catch { /* 本机存不了就只在这次生效 */ }
}
