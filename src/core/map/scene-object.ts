// 场景里的一件东西「是谁、怎么打开、改到哪里」只在这里定（单元 3A §5.6）。纯函数，只在运行时算，不存档。
//   画布、左栏、叠选卡、附近、搜索、笔记、关联、旧链接打开它，右栏拿哪一份说明，都照这个结果。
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
 * keys = 来源子层里指着这一件的要素键；covered = 这张图挂着带场景物件的来源（它没读出来时不能当成只在场景里）。
 * 对不上唯一的一处就只读，不猜第一条。
 */
export function resolveSceneObject(ref: SceneObjectRef, ctx: { userPin: boolean; keys: readonly string[]; covered: boolean; loaded: boolean }): ResolvedObject {
  const select = selectionOf(ref.collection, ref.id, ctx.userPin), out = (write: WriteTarget): ResolvedObject => ({ ref, select, write })
  if (ref.collection === 'tiles') return out({ to: 'tile' })
  if (ctx.userPin) return out({ to: 'pin' })
  if (ref.collection !== 'notes' && ref.collection !== 'drawings') return out({ to: 'none' })
  if (ctx.keys.length === 1) return out({ to: 'source', key: ctx.keys[0]! })
  if (ctx.keys.length > 1) return out({ to: 'none', why: '有两份来源都记着它，认不出改哪一份' })
  if (ctx.covered && !ctx.loaded) return out({ to: 'none', why: '这张图的来源数据还没读出来，先不能改' })
  return out({ to: 'scene' })
}
