// 场景里的一件东西「是谁、怎么打开、改到哪里」只在这里定（单元 3A §5.6）。纯函数，只在运行时算，不存档。
//   画布、左栏、叠选卡、附近、搜索、笔记、关联、旧链接打开它，右栏拿哪一份说明，都照这个结果。
import { claimKey, type Owner } from './content/ownership'
import { parseSourceLayerId } from './content/views'

export interface SceneObjectRef { scene: string; collection: string; id: string }
/** 选中的样子：图块、用户自己放的图钉沿用各自的编号；别的是「集合:编号」。 */
export interface ObjectSelection { kind: 'tile' | 'pin' | 'object'; id: string }
/** 改它写到哪里。source = 来源那一格（用现成的要素写入）；scene = 场景内嵌集合；none = 不写（why = 本来该能改、现在认不出的原因）。 */
export type WriteTarget = { to: 'tile' } | { to: 'pin' } | { to: 'source'; key: string } | { to: 'scene' } | { to: 'none'; why?: string }
export interface ResolvedObject { ref: SceneObjectRef; select: ObjectSelection; write: WriteTarget }

export function selectionOf(collection: string, id: string, userPin: boolean): ObjectSelection {
  if (collection === 'tiles') return { kind: 'tile', id }
  return userPin ? { kind: 'pin', id } : { kind: 'object', id: `${collection}:${id}` }
}

/**
 * owner = 这一件归谁（content/ownership.ts，只此一处判断）；keys = 来源子层里指着这一件的要素键。
 * 归来源的只改归属说的那一格；归用户的改场景自己；分不清、没读出来就只读，不猜第一条。
 */
export function resolveSceneObject(ref: SceneObjectRef, ctx: { userPin: boolean; owner: () => Owner; keys: readonly string[]; loaded: boolean }): ResolvedObject {
  const select = selectionOf(ref.collection, ref.id, ctx.userPin), out = (write: WriteTarget): ResolvedObject => ({ ref, select, write })
  if (ref.collection === 'tiles') return out({ to: 'tile' })
  if (ctx.userPin) return out({ to: 'pin' })
  if (ref.collection !== 'notes' && ref.collection !== 'drawings') return out({ to: 'none' })
  const owner = ctx.owner()
  if (owner.by === 'user') return out({ to: 'scene' })
  if (!ctx.loaded) return out({ to: 'none', why: '这张图的来源数据还没读出来，先不能改' })
  if (owner.by === 'unclear') return out({ to: 'none', why: owner.why })
  if (owner.by === 'legacy') {
    // 早先的存档：只有一条来源记着它就照旧改那条
    const records = new Set(ctx.keys.map((k) => parseSourceLayerId(k.slice(0, k.lastIndexOf('/')))?.source))
    if (!ctx.keys.length) return out({ to: 'scene' })
    return out(records.size === 1 ? { to: 'source', key: ctx.keys[0]! } : { to: 'none', why: '有两份来源都记着它，认不出改哪一份' })
  }
  const key = claimKey(owner.claim, ref.collection, ref.id)
  return out(ctx.keys.includes(key) ? { to: 'source', key } : { to: 'none', why: '来源里找不到这一件，先不能改' })
}
