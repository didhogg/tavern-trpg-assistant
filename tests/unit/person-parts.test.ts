import { createPinia, setActivePinia } from 'pinia'
import { afterEach, expect, it, vi } from 'vitest'
import { useAppStore } from '../../src/stores/app'
import { useCampaignStore } from '../../src/stores/campaign'
import { usePersonStore } from '../../src/stores/person'
import { useRosterStore } from '../../src/stores/roster'
import type { SheetRequest } from '../../src/rules/kernel/person-views'

afterEach(() => vi.restoreAllMocks())

function setup() {
  setActivePinia(createPinia())
  const app = useAppStore(), campaign = useCampaignStore(), roster = useRosterStore()
  Object.defineProperty(campaign, 'owner', { value: { ownerKey: 'test-owner' } })
  vi.spyOn(roster, 'prioritize').mockImplementation((run) => run())
  vi.spyOn(roster, 'waitForContext').mockResolvedValue(undefined)
  vi.spyOn(roster, 'loadActor').mockResolvedValue(undefined)
  const section = (who: string, part: string) => ({ toolbar: `${part}:${who}` })
  const reads: Array<[string, string, string[]]> = []
  let omit = '', fail = false, beforeRead: (() => void) | undefined
  const partsOf = (who: string, parts: string[]) => Object.fromEntries(parts.map(part => [part, section(who, part)]))
  const page = async (_key: string, who: string, request: SheetRequest) => {
    if (request.kind !== 'page') throw Error('expected a page request')
    reads.push([who, 'page', request.parts])
    beforeRead?.()
    return { status: 'complete', print: null, result: { name: who, view: { parts: partsOf(who, request.parts.filter(p => p !== omit)) } } }
  }
  const part = async (_key: string, who: string, request: SheetRequest) => {
    if (request.kind !== 'parts') throw Error('expected a parts request')
    reads.push([who, 'parts', request.parts])
    if (fail) return { status: 'failed', error: '分页读数失败' }
    return { status: 'complete', result: { parts: partsOf(who, request.parts) } }
  }
  vi.spyOn(app, 'svc').mockReturnValue({ backend: {
    views: { cachedSheet: async () => null, sheet: page, remember: async () => {} },
    people: { glossary: async () => ({}), sheet: part },
  } } as unknown as ReturnType<typeof app.svc>)
  return { person: usePersonStore(), reads, omit: (name: string, fails = false) => { omit = name; fail = fails }, before: (run: () => void) => { beforeRead = run } }
}

it('换人物时不沿用旧页签读数，后台重读遗漏当前页时补齐', async () => {
  const { person, reads, omit, before } = setup()
  person.open('甲')
  await person.selectParts(['inventory'])
  expect(person.sheet?.view.parts.inventory).toEqual({ toolbar: 'inventory:甲' })
  person.open('乙')
  await vi.waitFor(() => expect(person.sheet?.view.parts.actions).toEqual({ toolbar: 'actions:乙' }))
  omit('actions')
  await person.reload()
  expect(reads.at(-1)).toEqual(['乙', 'parts', ['actions']])
  expect(person.sheet?.view.parts.actions).toEqual({ toolbar: 'actions:乙' })
  expect(person.partsReady).toBe(true)
  before(() => { void person.selectParts(['spells']); void person.selectParts(['features']) })
  await person.reload()
  expect(person.sheet?.view.parts.features).toEqual({ toolbar: 'features:乙' })
})

it('补读只尝试一次，显示失败原因；不需要读数的页签仍可用', async () => {
  const { person, reads, omit } = setup()
  omit('actions', true)
  person.open('甲')
  await vi.waitFor(() => expect(person.partsError).toBe('分页读数失败'))
  expect(person.partsReady).toBe(false)
  expect(reads.filter(([, kind]) => kind === 'parts')).toEqual([['甲', 'parts', ['actions']]])
  await person.selectParts([])
  expect(person.partsReady).toBe(true)
  expect(person.partsError).toBeNull()
})

it('物品大类整批算失败照实抛出，不吞成一排「算不出」（吞了会被当成算好、按大类筛出空列表）', async () => {
  setup()
  vi.spyOn(useAppStore(), 'svc').mockReturnValue({ backend: { importFlow: { kinds: () => Promise.reject(new Error('小窗没开')) } } } as never)
  await expect(usePersonStore().pickKinds([{ set: 'cn-official', prop: 'item', hash: 'x' }] as never)).rejects.toThrow('小窗没开')
})
