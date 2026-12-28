import { createPinia, setActivePinia } from 'pinia'
import { reactive } from 'vue'
import { afterEach, expect, it, vi } from 'vitest'
import { useAppStore } from '../../src/stores/app'
import { useCampaignStore } from '../../src/stores/campaign'
import { usePersonStore } from '../../src/stores/person'
import type { CoinPreview, CoinRequest } from '../../src/rules/kernel/frame/coins'

const req = (gp: number): CoinRequest => ({ op: 'add', purse: { actorId: 'hero' }, amounts: { gp } })
const plan = (gp: number): CoinPreview => ({ changed: true, rows: [{ purse: { actorId: 'hero' }, before: { gp: 0 }, after: { gp }, changed: ['gp'] }] })

function setup(people: object) {
  setActivePinia(createPinia())
  const person = usePersonStore(), campaign = useCampaignStore(), app = useAppStore()
  campaign.owner = { ownerKey: 'test' } as NonNullable<typeof campaign.owner>
  person.id = 'hero'
  vi.spyOn(app, 'svc').mockReturnValue({ backend: { people: { rosterSnapshot: async () => [{ id: 'hero' }], ...people } } } as never)
  vi.spyOn(campaign, 'backendWrite').mockImplementation(run => run('test'))
  return { person, campaign }
}
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })

it('防抖只问最后一笔，已发出的旧预览回来也不交给界面', async () => {
  vi.useFakeTimers()
  let resolveOld!: (value: CoinPreview) => void
  const wait = new Promise<CoinPreview>(resolve => { resolveOld = resolve })
  const backend = vi.fn(async (_key: string, request: CoinRequest) => {
    const data = structuredClone(request)
    if (data.op !== 'add') throw Error('expected add')
    return data.amounts.gp === 2 ? wait : plan(data.amounts.gp)
  })
  const { person } = setup({ previewCoins: backend })
  const first = person.previewCoins(reactive(req(1)))
  const inFlight = person.previewCoins(reactive(req(2)))
  await vi.advanceTimersByTimeAsync(149)
  expect(backend).not.toHaveBeenCalled()
  await vi.advanceTimersByTimeAsync(1)
  expect(backend).toHaveBeenCalledTimes(1)
  const last = person.previewCoins(reactive(req(3)))
  await vi.advanceTimersByTimeAsync(150)
  resolveOld(plan(2))
  await expect(first).resolves.toBeNull()
  await expect(inFlight).resolves.toBeNull()
  await expect(last).resolves.toEqual(plan(3))
})

it('走人物页写入与撤销/重做入口；重做用原请求的普通数据，不读取现有表单', async () => {
  let gp = 0
  const { person } = setup({
    applyCoins: async (_key: string, request: CoinRequest) => {
      if (request.op === 'add') gp += structuredClone(request).amounts.gp
      return { outcome: { status: 'complete' }, kernel: {} }
    }, undo: async () => { gp = 0 },
  })
  const request = reactive(req(12))
  expect(await person.applyCoins(request, '收入')).toBe(true)
  expect(gp).toBe(12)
  if (request.op === 'add') request.amounts.gp = 50
  await person.undo()
  expect(gp).toBe(0)
  await person.redo()
  expect(gp).toBe(12)
})
