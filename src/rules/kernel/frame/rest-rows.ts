/* eslint-disable @typescript-eslint/no-explicit-any -- Foundry 文档对象无类型声明。 */
import type { RestPlan, RestPool, RestRow, RestRowKind } from '../rest'

const g = globalThis as any
const hdPath = 'system.hd.spent'
const bodyPath = 'system.attributes.hd.spent'

export function restPools(actor: any): RestPool[] {
  const hd = actor.system.attributes.hd
  if (!hd) return []
  if (actor.system.isNPC) return hd.max > 0 ? [{ id: 'body', die: `d${hd.denomination}`, max: hd.max, value: hd.value }] : []
  return Array.from(hd.classes ?? [], (item: any) => ({ id: item.id, die: item.system.hd.denomination, max: item.system.hd.max, value: item.system.hd.value }))
}

export function restRows(actor: any, plan: RestPlan) {
  const rows = new Map<string, RestRow>()
  const reasons = new Map<string, string>()
  const skipped = (key: string) => plan.skip.includes(key)
  const get = (doc: any, path: string) => g.foundry.utils.getProperty(doc, path)

  function update(doc: any, data: any, itemId?: string): Record<string, unknown> {
    const out: Record<string, unknown> = {}
    for (const [path, value] of Object.entries(g.foundry.utils.flattenObject(data ?? {}))) {
      if (path === '_id') { out[path] = value; continue }
      if (!itemId && path === 'system.attributes.hp.value' && plan.health !== 'full') continue
      const key = itemId ? `i:${itemId}:${path}` : path
      const old = get(doc, path)
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        if (!skipped(key)) out[path] = value
        continue
      }
      const activityId = /^system\.activities\.([^.]+)\.uses\.spent$/.exec(path)?.[1]
      const slot = /^system\.spells\.([^.]+)\.value$/.exec(path)?.[1]
      const resource = /^system\.resources\.([^.]+)\.(?:value|spent)$/.exec(path)?.[1]
      const dice = path === hdPath || path === bodyPath
      const uses = path === 'system.uses.spent' || !!activityId
      const kind: RestRowKind = dice ? 'dice' : uses ? 'uses' : slot ? 'slots' : resource ? 'resource'
        : path.startsWith('system.attributes.hp.') ? 'health' : 'status'
      const maximum = dice || uses || path.endsWith('.spent') ? Number(get(doc, path.replace(/\.spent$/, '.max')))
        : slot || resource ? Number(get(doc, path.replace(/\.value$/, '.max'))) : NaN
      const spent = path.endsWith('.spent') && Number.isFinite(maximum)
      const display = (n: number) => spent ? maximum - n : n
      const before = display(Number(old ?? 0))
      const suggested = display(value)
      const row = rows.get(key)
      const bounded = (slot || resource || uses) && Number.isFinite(maximum)
      const requested = plan.targets[key]
      const after = skipped(key) ? (row?.before ?? before)
        : bounded && Number.isFinite(requested) ? Math.max(0, Math.min(maximum, Math.trunc(requested))) : suggested
      if (row || before !== suggested) {
        rows.set(key, {
          key, kind, path, itemId, activityId, before: row?.before ?? before, suggested, after,
          ...(bounded ? { min: 0, max: maximum } : {}),
          ...(reasons.has(key) ? { period: reasons.get(key) } : {}),
          ...(resource ? { label: get(doc, `system.resources.${resource}.label`) || resource } : {}),
        })
      }
      if (!skipped(key)) {
        const next = spent ? maximum - after : after
        if (next !== old) out[path] = next
      }
    }
    return out
  }

  function removal(key: string, id: string, itemId?: string) {
    const keep = skipped(key)
    rows.set(key, { key, path: '', kind: 'effect', effectId: id, itemId, before: 1, suggested: 0, after: keep ? 1 : 0, removed: !keep })
    return !keep
  }

  function select(actorUpdates: any) {
    const items = (actorUpdates.item ?? []) as any[]
    const actorData = actorUpdates.actor ?? {}
    const diceRows = items.flatMap(item => {
      const spent = g.foundry.utils.flattenObject(item)[hdPath]
      return typeof spent === 'number' ? [{ id: item._id, spent }] : []
    })
    if (typeof g.foundry.utils.flattenObject(actorData)[bodyPath] === 'number') {
      diceRows.push({ id: 'body', spent: g.foundry.utils.flattenObject(actorData)[bodyPath] })
    }
    const diceBefore = new Map(restPools(actor).map(p => [p.id, p.max - p.value]))
    const capacity = diceRows.reduce((sum, r) => sum + Math.max(0, (diceBefore.get(r.id) ?? 0) - r.spent), 0)
    if (plan.returns && plan.kind === 'long') {
      let left = capacity
      for (const [id, spent] of diceBefore) {
        const requested = Math.min(left, spent, Math.max(0, Math.trunc(plan.returns[id] ?? 0)))
        left -= requested
        if (id === 'body') actorData[bodyPath] = spent - requested
        else {
          let item = items.find(i => i._id === id)
          if (!item) { item = { _id: id }; items.push(item) }
          // 移除可能同键的嵌套值，以选择覆盖引擎的默认分配。
          if (item.system?.hd) delete item.system.hd.spent
          item[hdPath] = spent - requested
        }
      }
    }
    return {
      ...actorUpdates,
      actor: update(actor, actorData),
      item: items.map(item => update(actor.items.get(item._id), item, item._id)).filter(item => Object.keys(item).length > 1),
      delete: (actorUpdates.delete ?? []).filter((id: string) => {
        const key = `delete:${id}`
        const keep = skipped(key)
        rows.set(key, { key, path: '', itemId: id, kind: 'uses', before: 1, suggested: 0, after: keep ? 1 : 0, removed: !keep })
        return !keep
      }),
      operations: (actorUpdates.operations ?? []).flatMap((op: any) => {
        if (op.documentName !== 'ActiveEffect' || op.action !== 'delete') return [op]
        const itemId = op.parent === actor ? undefined : op.parent.id
        const ids = op.ids.filter((id: string) => removal(`effect:${itemId ?? 'actor'}:${id}`, id, itemId))
        return ids.length ? [{ ...op, ids }] : []
      }),
    }
  }

  return { rows, reasons, select, skipped }
}
