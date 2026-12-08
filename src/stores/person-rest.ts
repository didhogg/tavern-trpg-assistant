import type { KernelPeople } from '../rules/kernel/people'
import { executed } from '../rules/kernel/host'
import type { RestKind, RestOptions, RestPlan, RestReadout, RestRollGroup, RestRolls } from '../rules/kernel/rest'

type Owner = { owner: string; actorId: string; context: number }
export type RestSession = Owner & { options: RestOptions }
export interface RestPreview {
  session: RestSession
  plan: RestPlan
  result: RestReadout
  points: RestRolls
  revision: number
}

interface RestContext {
  ownerKey: () => string | null
  id: () => string | null
  contextVersion: () => number
  serial: <T>(task: () => Promise<T>) => Promise<T>
  backend: () => Pick<KernelPeople, 'attempt' | 'confirm' | 'cancel' | 'rev'>
  write: (label: string, action: (owner: string) => Promise<unknown>) => Promise<boolean>
}

export function personRest(c: RestContext) {
  const stale = () => new Error('人物或存档已变化，请重新打开休息并核对预览')
  const current = (s: Owner) => s.owner === c.ownerKey() && s.actorId === c.id() && s.context === c.contextVersion()

  async function beginRest(kind: RestKind): Promise<RestSession> {
    const owner = c.ownerKey(), actorId = c.id()
    if (!owner || !actorId) throw stale()
    const bound = { owner, actorId, context: c.contextVersion() }
    return c.serial(async () => {
      if (!current(bound)) throw stale()
      const { outcome } = await c.backend().attempt(owner, actorId, 'restOptions', actorId, kind)
      const options = outcome.result as RestOptions | undefined
      if (!executed(outcome.status) || !options) throw new Error(outcome.error ?? '无法读取休息选项')
      if (!current(bound)) throw stale()
      return { ...bound, options }
    })
  }

  async function simulate(session: RestSession, plan: RestPlan, points: RestRolls, fresh: boolean) {
    const { owner, actorId } = session
    if (!current(session)) throw stale()
    const revision = await c.backend().rev(owner)
    const tried = await c.backend().attempt(owner, actorId, 'restPreview', actorId, plan, points, fresh)
    const result = tried.outcome.result as RestReadout | undefined
    if (!executed(tried.outcome.status) || !result) throw new Error(tried.outcome.error ?? '规则引擎没有算完本次休息')
    if (!current(session) || (tried.preview && tried.preview.revision !== revision)) throw stale()
    return { result: { ...result, changed: !!tried.changes.length }, revision, changes: tried.changes }
  }

  function previewRest(session: RestSession, draft: RestPlan, previous: RestRolls = {}, reroll?: 'all' | RestRollGroup): Promise<RestPreview> {
    const plan = JSON.parse(JSON.stringify(draft)) as RestPlan
    const points = Object.fromEntries(Object.entries(previous).filter(([key]) =>
      !reroll || (reroll !== 'all' && !key.startsWith(`${reroll}:`))))
    return c.serial(async () => {
      if (!current(session)) throw stale()
      try {
        const { result, revision } = await simulate(session, plan, points, true)
        return { session, plan, result, points: { ...points, ...result.rolls }, revision }
      } finally { await c.backend().cancel(session.owner, [session.actorId]) }
    })
  }

  function confirmRest(p: RestPreview): Promise<boolean> {
    if (!p.result.changed) return Promise.resolve(false)
    let applied = false
    return c.write(p.plan.kind === 'short' ? '短休' : '长休', async owner => {
      if (owner !== p.session.owner || !current(p.session)) throw stale()
      try {
        if (!applied && await c.backend().rev(owner) !== p.revision) throw stale()
        const tried = await simulate(p.session, p.plan, p.result.rolls, false)
        if ((!applied && tried.revision !== p.revision) || JSON.stringify(tried.result) !== JSON.stringify(p.result)) throw stale()
        const kernel = await c.backend().confirm(owner, tried.changes, tried.revision)
        applied = true
        return kernel
      } catch (error) {
        await c.backend().cancel(owner, [p.session.actorId])
        throw error
      }
    })
  }
  return { beginRest, previewRest, confirmRest }
}
