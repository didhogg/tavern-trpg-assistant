// 小窗里：怪物、物件、载具的头像（token）图片路径（P5 B-03）。头像路径怎么拼（用不用 tokenUrl / token / tokenHref、名字怎么转成文件名）
// 是作者的规则（Renderer.generic.getTokenUrl），这里直接调用作者各类的 getTokenUrl，不抄规则。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者程序是没有类型的 JS，这里只做转调 */
import { A, init } from './author'
import { stripImageRoot } from '../../images'
import type { TokenInfo } from '../../entry-images'

/** 作者里有 getTokenUrl 的类别：类别名 → 作者的类（render.js：monster、object、vehicle 各一个）。 */
const TOKEN_CLASSES: Record<string, string> = { monster: 'monster', object: 'object', vehicle: 'vehicle' }

/** 这个条目的棋子图（三种情况分开说，见 src/library/entry-images.ts）：没有 / 作者声明有但算不出地址（带原因）/ 相对路径或外链。 */
export async function tokenInfo(prop: string, ent: any): Promise<TokenInfo> {
  await init()
  const cls = TOKEN_CLASSES[prop]
  if (!cls || !A.Renderer[cls]?.getTokenUrl) return { state: 'none' }
  let declared: boolean
  try { declared = !!A.Renderer.generic.hasToken(ent) } catch (e) { return { state: 'failed', reason: reasonOf(e) } }
  if (!declared) return { state: 'none' }
  let url: string | null
  try { url = A.Renderer[cls].getTokenUrl(ent) } catch (e) { return { state: 'failed', reason: reasonOf(e) } }
  if (!url) return { state: 'failed', reason: '作者声明了棋子图，但没有给出地址' }
  return { state: 'ok', path: /^https?:/.test(url) ? url : stripImageRoot(url) }
}
const reasonOf = (e: unknown): string => `作者程序没能算出棋子图地址（${e instanceof Error ? e.message : String(e)}）`.slice(0, 200)

/** 这个条目有没有头像、路径（相对图片根）。没有头像、类别没有头像规则返回 null；作者算不出地址时抛错（旧调用方照旧）。 */
export async function tokenPath(prop: string, ent: any): Promise<string | null> {
  const t = await tokenInfo(prop, ent)
  if (t.state === 'failed') throw new Error(t.reason)
  return t.state === 'ok' ? t.path : null
}

/** 作者有棋子图规则的类别（给素材库的资料库图片区：哪些类别要逐条问棋子图）。 */
export async function tokenProps(): Promise<string[]> {
  await init()
  return Object.entries(TOKEN_CLASSES).filter(([, cls]) => A.Renderer[cls]?.getTokenUrl).map(([prop]) => prop)
}
