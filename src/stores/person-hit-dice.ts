import type { HitDieResult } from '../rules/kernel/frame/hit-dice'
import { executed } from '../rules/kernel/host'
import type { KernelPeople } from '../rules/kernel/people'

export interface HitDiePreview {
  owner: string
  actorId: string
  contextVersion: number
  itemId: string | null
  point: number
  revision: number
  result: HitDieResult
}

interface HitDiceContext {
  ownerKey: () => string | null
  id: () => string | null
  contextVersion: () => number
  roll: (formula: string) => Promise<number>
  serial: <T>(task: () => Promise<T>) => Promise<T>
  backend: () => Pick<KernelPeople, 'attempt' | 'confirm' | 'cancel'>
  write: (label: string, action: (owner: string) => Promise<unknown>) => Promise<boolean>
}

const stale = () => new Error('人物或存档已变化，请重新预览生命骰')

export function personHitDice(c: HitDiceContext) {
  const isCurrent = (p: Pick<HitDiePreview, 'owner' | 'actorId' | 'contextVersion'>) =>
    p.owner === c.ownerKey() && p.actorId === c.id() && p.contextVersion === c.contextVersion()

  async function simulate(owner: string, actorId: string, itemId: string | null, point: number) {
    const tried = await c.backend().attempt(owner, actorId, 'hitDieForPool', actorId, itemId, [point])
    const result = tried.outcome.result as HitDieResult | undefined
    if (!executed(tried.outcome.status) || !result || !tried.preview) {
      throw new Error(tried.outcome.error ?? '未能结算这颗生命骰')
    }
    return { result, changes: tried.changes, revision: tried.preview.revision }
  }

  async function previewHitDie(itemId: string | null, denomination: string): Promise<HitDiePreview> {
    const owner = c.ownerKey(), actorId = c.id(), contextVersion = c.contextVersion()
    if (!owner || !actorId) throw stale()
    const target = { owner, actorId, contextVersion }
    return c.serial(async () => {
      if (!isCurrent(target)) throw stale()
      const point = await c.roll(`1${denomination}`)
      if (!isCurrent(target)) throw stale()
      try {
        const { result, revision } = await simulate(owner, actorId, itemId, point)
        if (!isCurrent(target) || result.denomination !== denomination) throw stale()
        return { ...target, itemId, point, revision, result }
      } finally {
        // 预览使用官方真实结算，拿到结果后立即恢复小窗。等用户期间别的操作仍读正式数据。
        await c.backend().cancel(owner, [actorId])
      }
    })
  }

  function confirmHitDie(label: string, p: HitDiePreview): Promise<boolean> {
    // 页头「重做」沿用同一动作和骰点，撤销后的版本号则从重放时重新取。
    let applied = false
    return c.write(label, async (owner) => {
      if (p.owner !== owner || !isCurrent(p)) throw stale()
      try {
        const tried = await simulate(owner, p.actorId, p.itemId, p.point)
        if (!isCurrent(p) || (!applied && tried.revision !== p.revision)
          || JSON.stringify(tried.result) !== JSON.stringify(p.result)) throw stale()
        const kernel = await c.backend().confirm(owner, tried.changes, tried.revision)
        applied = true
        return kernel
      } catch (error) {
        await c.backend().cancel(owner, [p.actorId])
        throw error
      }
    })
  }

  return { previewHitDie, confirmHitDie }
}
