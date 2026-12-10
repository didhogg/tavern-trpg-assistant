import type { KernelSaveService } from '../../core/saves/kernel'
import { executed } from './host'
import type { RestActorMeta, RestKind, RestOptions } from './rest'
import type { KernelRuntime } from './runtime'

type RestCtx = {
  saves: KernelSaveService
  runtime: KernelRuntime
  call: (ownerKey: string, fn: string, ...args: unknown[]) => Promise<{ status: string; result?: unknown; error?: string }>
}

/** 读单人的休息选项，并把物品/法术名补全为存档里的中文库名、把效果与法术位过唯一显示出口。 */
export async function readRestOptions(ctx: RestCtx, ownerKey: string, actorId: string, kind: RestKind): Promise<RestOptions> {
  const outcome = await ctx.call(ownerKey, 'restOptions', actorId, kind)
  const options = outcome.result as RestOptions | undefined
  if (!executed(outcome.status) || !options) throw new Error(outcome.error ?? '无法读取休息选项')
  if (!options.meta) return options
  const [kernel, display] = await Promise.all([
    ctx.saves.read(ownerKey),
    ctx.runtime.displayFor(ownerKey, []),
  ])
  const actor = kernel?.actors.find((a) => a.id === actorId)
  const items = { ...options.meta.items }
  for (const ref of actor?.refs ?? []) {
    if (ref.itemId && ref.label) items[ref.itemId] = ref.label
  }
  const shown = (await display.show({ effects: options.meta.effects, slots: options.meta.slots })).value as {
    effects: Record<string, string>
    slots: RestActorMeta['slots']
  }
  return {
    ...options,
    meta: { items, activities: options.meta.activities, effects: shown.effects, slots: shown.slots },
  }
}
