// 书 / 来源的版本判断（2014 / 2024 等，作者 editionOf）。从 scoped.ts 拆出（单文件 ≤400 行）。
// 内存里按「库版本 | 语言 | 来源」记；已发布的库版本不可变，所以另外按版本记在派生表里：
// 刷新后第一次看书架不用为它冷开作者小窗（P7-7 ⑦，真机约 2–5 秒）。
import type { LibraryService } from './service'
import type { LibraryView } from './revision'
import type { EditionInfo } from './scopes'

export async function editionsOf(lib: LibraryService, cache: Map<string, EditionInfo>, codeSet: string, sources: string[], view: LibraryView): Promise<Record<string, EditionInfo>> {
  const prefix = `${view.id}|${codeSet}|`
  const k = (s: string) => `${prefix}${s.toLowerCase()}`
  let want = [...new Set(sources)].filter((s) => !cache.has(k(s)))
  const stored = view.published && !view.legacy ? `editions:${codeSet}` : null
  if (want.length && stored) {
    const hit = await view.derivedGet(stored)
    if (hit?.fingerprint === view.id) for (const [s, e] of Object.entries(hit.value as Record<string, EditionInfo>)) cache.set(k(s), e)
    want = want.filter((s) => !cache.has(k(s)))
  }
  if (want.length) {
    const got = await (await lib.frameOf(codeSet, view)).call('editionOf', want)
    for (const [s, e] of Object.entries(got)) cache.set(k(s), e)
    if (stored) {
      const all = Object.fromEntries([...cache].filter(([key]) => key.startsWith(prefix)).map(([key, e]) => [key.slice(prefix.length), e]))
      await view.derivedPut(stored, view.id, all).catch((e: unknown) => console.warn('[trpg-library] 记下书的版本判断没成功（下次再问）', e))
    }
  }
  return Object.fromEntries(sources.map((s) => [s, cache.get(k(s))!]))
}
