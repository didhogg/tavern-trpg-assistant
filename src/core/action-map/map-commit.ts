// 最小对象级地图补丁事务应用与撤销冲突校验（P8-7A 第一批）：
//   兼容本地场景与 overlay.ts 地图库补丁（composeMap / splitMap）；
//   撤销前逐项比对当前对象与 item.after，若后续已被用户另行修改或删除则整步拒绝（绝不半撤销）。
import { TrpgError } from '../errors'
import { embeddedIndex, embeddedOf, withEmbedded } from '../map/objects'
import { composeMap, patchesOf, splitMap, type BaseLookup, type Doc } from '../map/overlay'
import type { KernelMapOp, KernelMapUndo } from './types'

const EMPTY_LOOKUP: BaseLookup = () => undefined

function canonical(v: unknown): string {
  if (v === null || v === undefined) return 'null'
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`
  if (typeof v === 'object') {
    const obj = v as Record<string, unknown>
    const keys = Object.keys(obj).sort()
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(obj[k])}`).join(',')}}`
  }
  return JSON.stringify(v)
}

function sameDoc(a: Record<string, unknown> | null, b: Record<string, unknown> | null): boolean {
  if (a === null && b === null) return true
  if (a === null || b === null) return false
  return canonical(a) === canonical(b)
}

function scenesOf(block: Doc): Array<Record<string, unknown>> {
  return Array.isArray(block.scenes) ? block.scenes as Array<Record<string, unknown>> : []
}

function replaceScene(block: Doc, nextScene: Record<string, unknown>): Doc {
  const id = String(nextScene._id ?? '')
  const list = scenesOf(block).map((s) => (String(s._id ?? '') === id ? nextScene : s))
  return { ...block, scenes: list }
}

/**
 * 在数据库事务内应用一批最小对象级地图操作，返回更新后的 storedMap 和最小撤销记录。
 * 任一场景缺失或对象与 op.before 不一致，立即抛 E_REVISION_CONFLICT（不部分写入）。
 */
export function applyMapOpsToStored(
  storedMap: unknown,
  ops: readonly KernelMapOp[],
  lookup: BaseLookup = EMPTY_LOOKUP,
): { map: Doc; mapBefore: KernelMapUndo } {
  if (!ops.length) {
    return { map: (storedMap && typeof storedMap === 'object' ? storedMap as Doc : {}), mapBefore: { items: [] } }
  }
  const composed = composeMap(storedMap, lookup)
  let block: Doc = structuredClone(composed.block) as Doc
  const undoItems: KernelMapOp[] = []

  for (const op of ops) {
    const scene = scenesOf(block).find((s) => String(s._id ?? '') === op.scene)
    if (!scene) throw new TrpgError('E_REVISION_CONFLICT', '行动涉及的地图场景已经不存在，未写入')
    const current = embeddedOf(scene, op.field, op.id)
    if (!sameDoc(current, op.before)) {
      throw new TrpgError('E_REVISION_CONFLICT', '行动涉及的棋子或模板刚被改动，请重新预览后再确认')
    }
    const index = current ? embeddedIndex(scene, op.field, op.id) : undefined
    const updated = withEmbedded(scene, op.field, op.id, op.after ? structuredClone(op.after) : null, index)
    block = replaceScene(block, updated)
    undoItems.push({
      scene: op.scene,
      field: op.field,
      id: op.id,
      before: current ? structuredClone(current) : null,
      after: op.after ? structuredClone(op.after) : null,
      ...(index !== undefined && index >= 0 ? { index } : {}),
    })
  }

  const nextStored = splitMap(block, lookup, patchesOf(storedMap))
  return { map: nextStored, mapBefore: { items: undoItems } }
}

/**
 * 撤销前逐项校验冲突：若行动后同一棋子/模板已被用户修改或删除，整步拒绝（抛 E_REVISION_CONFLICT），绝不半撤销。
 */
export function revertMapOpsOnStored(
  storedMap: unknown,
  mapBefore: KernelMapUndo,
  lookup: BaseLookup = EMPTY_LOOKUP,
): Doc {
  if (!mapBefore.items.length) {
    return storedMap && typeof storedMap === 'object' ? storedMap as Doc : {}
  }
  const composed = composeMap(storedMap, lookup)
  let block: Doc = structuredClone(composed.block) as Doc

  // 先全量冲突校验，再逆序恢复，确保要么全撤、要么全不动
  for (const item of mapBefore.items) {
    const scene = scenesOf(block).find((s) => String(s._id ?? '') === item.scene)
    if (!scene) throw new TrpgError('E_REVISION_CONFLICT', '行动涉及的地图场景已经不存在，无法撤销这一步')
    const current = embeddedOf(scene, item.field, item.id)
    if (!sameDoc(current, item.after)) {
      throw new TrpgError('E_REVISION_CONFLICT', '这一步之后棋子或模板已被修改或删除，为避免覆盖你的修改，整步未撤销')
    }
  }

  for (const item of [...mapBefore.items].reverse()) {
    const scene = scenesOf(block).find((s) => String(s._id ?? '') === item.scene)!
    const restored = withEmbedded(scene, item.field, item.id, item.before ? structuredClone(item.before) : null, item.index)
    block = replaceScene(block, restored)
  }

  return splitMap(block, lookup, patchesOf(storedMap))
}
