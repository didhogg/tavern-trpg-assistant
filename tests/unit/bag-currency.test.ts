/* eslint-disable @typescript-eslint/no-explicit-any -- 界面组件内部状态与官方数据结构原样看 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createRenderer, h, nextTick, ssrContextKey } from 'vue'
import CurrencyPage from '../../src/ui/person/CurrencyPage.vue'
import { openCurrency } from '../../src/ui/person/edit-open'
import { containerCoinRows, depositStart, withdrawStart } from '../../src/ui/person/table/bag-container'
import { purseKey } from '../../src/rules/kernel/frame/coins'
import { useCampaignStore } from '../../src/stores/campaign'
import { useModalStore } from '../../src/stores/modal'
import { usePersonStore } from '../../src/stores/person'

type Row = Record<string, any>
const node = (): Row => ({}), none = (): void => undefined
const { createApp } = createRenderer<Row, Row>({ createElement: node, createText: node, createComment: node, insert: none, remove: none, setText: none, setElementText: none, patchProp: none, parentNode: () => null, nextSibling: () => null })
let stop: (() => void) | null = null
afterEach(() => { stop?.(); stop = null; vi.restoreAllMocks() })
async function settle(): Promise<void> { for (let i = 0; i < 6; i++) { await Promise.resolve(); await nextTick() } }

const full = (gp: number) => ({ pp: 0, gp, ep: 0, sp: 0, cp: 0 })

function setup() {
  const pinia = createPinia(); setActivePinia(pinia)
  const person = usePersonStore(), campaign = useCampaignStore()
  person.id = 'hero'; person.sheet = { name: '爱丽丝', items: [], view: { base: {}, parts: { inventory: { sections: [] } } } } as never
  campaign.workspace = { data: { kernel: { actors: [{ id: 'hero', name: '爱丽丝', type: 'character', adjustments: {}, refs: [] }] } } } as never
  const cp = vi.spyOn(person, 'coinPurses').mockResolvedValue({
    keys: ['pp', 'gp', 'ep', 'sp', 'cp'],
    wallets: [
      { purse: { actorId: 'hero' }, name: '爱丽丝', path: [], currency: full(100) },
      { purse: { actorId: 'hero', containerId: 'bag' }, name: '次元袋', path: ['次元袋'], currency: full(0) },
    ],
  })
  const pc = vi.spyOn(person, 'previewCoins').mockResolvedValue(null)
  const ac = vi.spyOn(person, 'applyCoins').mockResolvedValue(true)
  const ed = vi.spyOn(person, 'edit').mockResolvedValue(true)
  return { pinia, person, campaign, cp, pc, ac, ed }
}

async function mountPage(pinia: ReturnType<typeof createPinia>, props: Record<string, unknown>) {
  let state!: Row
  const app = createApp({ ...(CurrencyPage as object), render(this: Row) { state = this.$.setupState; return h('i') } } as never, props)
  app.provide(ssrContextKey, {}); app.use(pinia); app.mount({})
  stop = () => app.unmount()
  await settle()
  return state
}

describe('容器钱币条与存入取出起点', () => {
  const keys = ['pp', 'gp', 'ep', 'sp', 'cp']
  it('只列出真有钱的币种，没钱是空的', () => {
    const bag = { id: 'bag2', type: 'container', system: { currency: { pp: 0, gp: 200, ep: 0, sp: 5, cp: 0 } } }
    expect(containerCoinRows(bag, keys)).toEqual([{ key: 'gp', value: 200 }, { key: 'sp', value: 5 }])
    expect(containerCoinRows({ id: 'empty', type: 'container', system: { currency: { gp: 0 } } }, keys)).toEqual([])
    expect(containerCoinRows({ id: 'none', type: 'container', system: {} }, keys)).toEqual([])
  })

  it('存入 = 随身 → 容器；取出 = 容器 → 随身，都是第 3 批的转账页', () => {
    expect(depositStart('hero', 'bag')).toEqual({ tab: 'transfer', from: { actorId: 'hero', containerId: null }, to: [{ actorId: 'hero', containerId: 'bag' }] })
    expect(withdrawStart('hero', 'bag')).toEqual({ tab: 'transfer', from: { actorId: 'hero', containerId: 'bag' }, to: [{ actorId: 'hero', containerId: null }] })
  })

  it('openCurrency 把起点交给转账页', () => {
    setActivePinia(createPinia())
    const modal = useModalStore()
    const start = depositStart('hero', 'bag')
    openCurrency(start)
    expect(modal.top?.component).toBe(CurrencyPage)
    expect(modal.top?.props?.start).toEqual(start)
  })
})

describe('存入取出打开后两边钱包正确、不写存档', () => {
  it('存入：从随身到该容器，自动停在转账页，读钱包和预览不算写入', async () => {
    const { pinia, person, pc, ac, ed } = setup()
    const start = depositStart('hero', 'bag')
    const state = await mountPage(pinia, { start })
    expect(state.tab).toBe('transfer')
    expect(state.source).toBe(purseKey({ actorId: 'hero', containerId: null }))
    expect(state.recipients).toEqual([{ actorId: 'hero', containerId: 'bag' }])
    expect(state.wallet?.purse).toEqual({ actorId: 'hero' })
    expect(state.walletName(state.recipients[0])).toBe('次元袋')
    // 填金额后请求里两边钱包正确（只是预览）
    state.fields = { gp: '5' }
    await settle()
    expect(state.request).toEqual({ op: 'transfer', from: { actorId: 'hero' }, to: [{ actorId: 'hero', containerId: 'bag' }], amounts: { gp: 5 }, each: false })
    expect(pc.mock.calls.some(([r]) => r && r.op === 'transfer' && r.from.actorId === 'hero' && r.to[0]?.containerId === 'bag')).toBe(true)
    expect(ac).not.toHaveBeenCalled()
    expect(ed).not.toHaveBeenCalled()
    void person
  })

  it('取出：从该容器回到随身', async () => {
    const { pinia, ac } = setup()
    const start = withdrawStart('hero', 'bag')
    const state = await mountPage(pinia, { start })
    expect(state.tab).toBe('transfer')
    expect(state.source).toBe(purseKey({ actorId: 'hero', containerId: 'bag' }))
    expect(state.recipients).toEqual([{ actorId: 'hero', containerId: null }])
    expect(state.wallet?.purse).toEqual({ actorId: 'hero', containerId: 'bag' })
    expect(state.walletName(state.recipients[0])).toBe('爱丽丝 · 随身')
    state.fields = { gp: '2' }
    await settle()
    expect(state.request).toEqual({ op: 'transfer', from: { actorId: 'hero', containerId: 'bag' }, to: [{ actorId: 'hero', containerId: null }], amounts: { gp: 2 }, each: false })
    expect(ac).not.toHaveBeenCalled()
  })
})
