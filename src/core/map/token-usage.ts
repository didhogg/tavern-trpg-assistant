// 「用在哪」里的棋子和人物默认棋子图（P8-6A 返工 问题 8）。纯函数：画面上是哪张图就算用了哪张（样子只听 token-look.ts）。
import { assetHashOf } from '../files/asset-ref'
import { allTokens, shownTokenName, tokenFlags, type TokenAppearance } from './token-data'
import { wearLook } from './token-wear'
import { tokenLook, usableImage } from './token-look'

export interface PersonImage { id: string; name?: string; adjustments?: Record<string, unknown>; doc?: { img?: unknown; flags?: { 'tavern-trpg'?: { token?: TokenAppearance } } } }
export interface TokenUsage { scene: string; sceneName: string; id: string; name: string; folded: boolean }
export function tokenImageUsages(map: unknown, actors: readonly PersonImage[], hash: string): { tokens: TokenUsage[]; persons: Array<{ id: string; name: string }> } {
  const by = new Map(actors.map((a) => [a.id, a]))
  const scenes = new Map(((map as { scenes?: Array<{ _id: string; name?: string }> } | undefined)?.scenes ?? []).map((s) => [s._id, s.name || '未命名']))
  const tokens = allTokens(map).flatMap((s) => {
    const person = by.get(tokenFlags(s.token).personId ?? '')
    const shown = person ? wearLook(s.token, person.doc?.flags?.['tavern-trpg']?.token ?? {}, null) : s.token
    if (assetHashOf(tokenLook(shown as Parameters<typeof tokenLook>[0], usableImage(person?.doc?.img)).src) !== hash) return []
    return [{ scene: s.scene, sceneName: scenes.get(s.scene) ?? '未命名', id: s.token._id, name: shownTokenName(s.token, (id) => by.get(id)?.name) || '棋子', folded: !!s.folded }]
  })
  const persons = actors.filter((a) => a.adjustments?.trashed !== true && assetHashOf(a.doc?.flags?.['tavern-trpg']?.token?.src) === hash).map((a) => ({ id: a.id, name: a.name || '未命名' }))
  return { tokens, persons }
}
