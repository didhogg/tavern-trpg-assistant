import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import { planDelivery, uidOf } from '../../src/ai/delivery'
import { defaultAiSettings, type AiSettings } from '../../src/ai/settings'
import { buildTree } from '../../src/ai/sources'
import { activeRules, switchMode } from '../../src/ai/tree'
import { aiView } from '../../src/ai/view'
import type { Services } from '../../src/core/services'
import type { Workspace } from '../../src/schemas/campaign'
import { SCHEMA_VERSIONS } from '../../src/schemas/common'
import { useAiStore } from '../../src/stores/ai'
import { useAppStore } from '../../src/stores/app'
import { useCampaignStore } from '../../src/stores/campaign'
import { useToastStore } from '../../src/stores/toast'
import { systemSpec } from '../../src/rules/system-modules'
import { OWNER } from '../helpers/harness'
import { bookNodeId, bookOutline } from '../../src/ai/books'

// 送达那一头要读酒馆的世界书条目模板（页面地址拼出来的脚本）；单元测试里没有酒馆，给一个空模板
vi.mock('../../src/host/ai-channel', async (orig) => ({ ...(await orig<typeof import('../../src/host/ai-channel')>()), entryTemplate: async () => ({}) }))

const spec = systemSpec('dnd5e')!
const ai = spec.ai!
const data = { kernel: { actors: [
  { id: 'a1', name: '盖尔', adjustments: {}, doc: { type: 'character' } },
  { id: 'n1', name: '天狗', adjustments: { category: 'enemy' }, doc: { type: 'npc' } },
] } }

describe('给界面的视图（读）', () => {
  const tree = buildTree(data, spec)
  const on = (): AiSettings => switchMode({ ...defaultAiSettings(), enabled: true }, tree, ai, 'auto')

  it('每块的状态：常驻 / 这一轮触发 / 被预算挤掉 / 没提到 / 本轮跳过 / 出不来文字；节点按树汇总', () => {
    const s = on()
    const plan = planDelivery(tree, s, activeRules(s, ai))
    const texts = new Map([...plan.constant, ...plan.mention].filter((b) => b.id !== 'actor/a1/bio' && b.id !== 'actor/a1/features').map((b) => [b.id, { title: `【${b.id}】`, text: '正文' }]))
    const v = aiView({
      settings: s, ai, tokens: new Map([['actor/a1/core', 30], ['actor/a1/spells', 50]]),
      snapshot: { at: 1, tree, plan, texts, problems: new Map([['actor/a1/bio', '导出失败']]), empty: new Set(['actor/a1/features']) },
      run: { at: 2, dryRun: true, activated: [uidOf('actor/a1/spells')], squeezed: [uidOf('actor/a1/skills')] },
      skipped: ['actor/a1/attacks'], calibration: null,
    })
    const st = Object.fromEntries(v.blocks.map((b) => [b.id, b.status]))
    expect(st).toMatchObject({ 'actor/a1/core': 'constant', 'actor/a1/spells': 'triggered', 'actor/a1/skills': 'squeezed', 'actor/a1/traits': 'waiting', 'actor/a1/attacks': 'skipped', 'actor/a1/note': 'off', 'actor/a1/features': 'empty', 'roster/party': 'constant' })
    expect(v.blocks.find((b) => b.id === 'actor/a1/bio')).toMatchObject({ status: 'missing', reason: '导出失败' })
    const a1 = v.nodes.find((n) => n.id === 'actor/a1')!
    expect(a1).toMatchObject({ check: 'mixed', mode: 'mixed', tokens: 80, triggered: 1, squeezed: 1, missing: 1, blocks: spec.ai!.people!.length })
    expect(v.nodes.find((n) => n.id === 'people/party/core')).toMatchObject({ check: 'on', mode: 'constant', own: 'constant', blocks: 1 })
    expect(v.run).toMatchObject({ triggered: 1, squeezed: 1 })
    // 合计：实际要送 = 常驻 + 本轮触发（没提到的不算进去）；每种状态几块
    expect(v.totals).toMatchObject({ constant: 30, triggered: 50, sent: 80, waiting: 0 })
    expect(v.totals.count.triggered).toBe(1)
    expect(v.totals.count.squeezed).toBe(1)
    expect(Object.values(v.totals.count).reduce((a, b) => a + b, 0)).toBe(v.blocks.length)
    expect(v.presets.map((p) => p.id)).toEqual(ai.presets.map((p) => p.id))
    // 只给名字的一行也算常驻；本插件提示词 = 送进去的几段接成一整篇，合计和面板同一份计数
    const v2 = aiView({
      settings: s, ai, tokens: new Map([['actor/a1/core', 30], ['actor/a1/spells', 50], ['names/x', 7]]),
      snapshot: { at: 1, tree, plan, texts, problems: new Map(), empty: new Set() },
      run: { at: 2, dryRun: true, activated: [uidOf('actor/a1/spells')], squeezed: [] }, skipped: [], calibration: null,
      sent: { at: 3, dryRun: true, pieces: [{ id: 'names/x', text: '名单' }, { id: 'actor/a1/core', text: '核心' }, { id: 'actor/a1/spells', text: '法术' }], missing: [] },
    })
    expect(v2.totals).toMatchObject({ constant: 37, sent: 87 })
    expect(v2.sent).toMatchObject({ text: '名单\n核心\n法术', tokens: 87, missing: [] })
  })

  it('总开关关：树照给，块全是不送；还没算过 = 空', () => {
    const s = { ...on(), enabled: false }
    const v = aiView({ settings: s, ai, snapshot: { at: 1, tree, plan: null, texts: new Map(), problems: new Map(), empty: new Set() }, tokens: new Map(), run: null, skipped: [], calibration: null })
    expect(v.blocks.every((b) => b.status === 'off')).toBe(true)
    expect(v.nodes.length).toBe(tree.nodes.length)
    expect(aiView({ settings: s, ai, snapshot: null, tokens: new Map(), run: null, skipped: [], calibration: null })).toMatchObject({ nodes: [], blocks: [], at: null })
  })
})

const BOOK_DATA = [
  { type: 'section', name: '第 1 章', entries: ['开场', { type: 'entries', name: '岩喉洞穴', entries: ['洞'] }, { type: 'entries', name: '洞穴区域', entries: ['区'] }] },
  { type: 'section', name: '第 2 章', entries: [{ type: 'entries', name: '凡达林', entries: ['镇'] }] },
]

describe('给界面的写入口', () => {
  async function stores() {
    setActivePinia(createPinia())
    const ws: Workspace = { ownerKey: OWNER.ownerKey, ownerLabel: OWNER.ownerLabel, ruleId: 'dnd5e2014', currentSaveId: null, data: structuredClone(data), savedHash: '', schemaVersion: SCHEMA_VERSIONS.workspace, updatedAt: 1 }
    const services = {
      lock: { onChange: () => undefined, start: () => undefined, readOnly: false },
      campaign: { getWorkspace: async () => ws, putWorkspace: async () => undefined },
      rules: { get: () => ({ family: 'dnd5e' }) },
      backend: { ai: {
        pool: async () => ({ entries: [], own: [] }), library: async () => [],
        book: async (b: { set: string; prop: string; id: string }) => bookOutline(b, '矿坑', BOOK_DATA),
        renderEntries: async (_set: string, entries: unknown[]) => JSON.stringify(entries),
        texts: () => ({ entries: async () => new Map(), peek: async () => new Map() }),
      }, texts: {} },
    } as unknown as Services
    useAppStore().setServices(services)
    const campaign = useCampaignStore()
    await campaign.init(services, OWNER)
    const store = useAiStore()
    await store.delivery.refreshNow()
    return { store, toast: useToastStore() }
  }

  it('改节点按模式落位；触发词可设可清；切模式与套预设可撤销；手动模式没有数据池', async () => {
    const { store, toast } = await stores()
    expect(store.view.nodes.some((n) => n.id === 'actor/a1')).toBe(true)
    store.set('people/party', { mode: 'constant' })
    expect(store.settings.overrides['actor/a1/core']?.mode).toBe('constant')
    store.set('actor/a1/core', { keys: [' 小盖 ', ''] })
    expect(store.settings.overrides['actor/a1/core']).toMatchObject({ mode: 'constant', keys: ['小盖'] })
    store.set('actor/a1/core', { keys: null })
    expect(store.settings.overrides['actor/a1/core']?.keys).toBeUndefined()
    store.set('actor/a1', { reset: true })
    expect(store.settings.overrides['actor/a1/core']?.mode).toBeUndefined()
    expect(() => store.set('nope', { mode: 'off' })).toThrow()
    expect(() => store.setPool('library')).toThrow()

    store.setMode('auto')
    expect(store.settings).toMatchObject({ mode: 'auto', preset: ai.starter })
    store.setPool('save+library', ['spell'])
    expect(store.settings.presetTweaks[ai.starter]).toMatchObject({ pool: 'save+library', kinds: ['spell'] })
    store.setPreset('lean')
    expect(store.view.preset).toBe('lean')
    await toast.toasts.at(-1)?.undo?.()
    expect(store.settings.preset).toBe(ai.starter)
    store.toggle(true)
    expect(store.settings.enabled).toBe(true)
    store.setChannel({ depth: 4 })
    expect(store.settings.channel.depth).toBe(4)
  })

  it('眼睛单击：可见 → 不送；不送 → 恢复上次的可见送法，从没设过用给的默认；勾选框 / 一键清除手改', async () => {
    const { store, toast } = await stores()
    store.set('actor/a1/core', { mode: 'names' })
    store.flip('actor/a1/core', 'mention')
    expect(store.settings.overrides['actor/a1/core']).toMatchObject({ mode: 'off', lastVisible: 'names' })
    store.flip('actor/a1/core', 'mention')
    expect(store.settings.overrides['actor/a1/core']?.mode).toBe('names')
    store.flip('actor/a1/skills', 'mention')
    expect(store.settings.overrides['actor/a1/skills']?.mode).toBe('mention')
    expect(() => store.flip('nope', 'mention')).toThrow()

    // 勾选框：勾掉 = 不送；勾上 = 用默认送法（手动模式规则节点 = 写到当前各块）
    store.tick('people/party/bio', true, 'constant')
    expect(store.settings.overrides['actor/a1/bio']?.mode).toBe('constant')
    store.tick('people/party/bio', false, 'constant')
    expect(store.settings.overrides['actor/a1/bio']?.mode).toBe('off')

    store.resetAll()
    expect(Object.values(store.settings.overrides).some((o) => o.mode)).toBe(false)
    await toast.toasts.at(-1)?.undo?.()
    expect(store.settings.overrides['actor/a1/core']?.mode).toBe('names')
  })

  it('一颗眼睛管几块：合起来半选；点亮各自恢复；库条目不在树上也能直接点亮', async () => {
    const { store } = await stores()
    const ids = ['actor/a1/abilities', 'actor/a1/skills', 'actor/a1/traits']
    store.set('actor/a1/skills', { mode: 'constant' })
    expect(store.look(ids)).toMatchObject({ check: 'mixed', blocks: 3 })
    store.flip(ids, 'mention')
    expect(ids.map((id) => store.settings.overrides[id]?.mode)).toEqual(['off', 'off', 'off'])
    store.flip(ids, 'mention')
    expect(ids.map((id) => store.settings.overrides[id]?.mode)).toEqual(['mention', 'constant', 'mention'])

    const ref = 'ref:cn-official|spell|fireball_phb'
    store.flip(ref, 'mention')
    expect(store.settings.overrides[ref]).toMatchObject({ mode: 'mention', lastVisible: 'mention' })
    store.set(ref, { keys: ['火球'] })
    expect(store.settings.overrides[ref]?.keys).toEqual(['火球'])
    expect(() => store.set('ref:坏的', { mode: 'off' })).toThrow()
  })
  it('书（T7）：不在树上的章 / 小节能直接点亮，小节跟章显示；重算后进树、按送法计数；清空本书可撤销', async () => {
    const { store, toast } = await stores()
    const book = { set: 'cn-official', prop: 'adventure', id: 'LMoP' }
    const bid = bookNodeId(book)
    const ch0 = `${bid}/0`
    const sec = `${bid}/0/${encodeURIComponent('岩喉洞穴')}#0`
    expect(store.look(sec)).toBeNull()
    store.toggle(true)
    store.flip(ch0, 'mention')
    expect(store.settings.overrides[ch0]).toMatchObject({ mode: 'mention' })
    // 还没重算：小节先按章的手改显示
    expect(store.look(sec)).toMatchObject({ mode: 'mention', overridden: false })
    expect(store.shownOf(sec)).toBe(true)
    await store.delivery.refreshNow()
    const node = store.view.nodes.find((n) => n.id === bid)!
    expect(node.byMode.mention.n).toBe(3)
    expect(node.byMode.constant.n).toBe(0)
    expect(store.view.blocks.find((b) => b.id === sec)).toMatchObject({ mode: 'mention', keys: ['岩喉洞穴'] })
    expect((await store.outline(book)).chapters.length).toBe(BOOK_DATA.length)
    expect((await store.peek(sec)).title).toBe('【书·《矿坑》› 第 1 章 › 岩喉洞穴】')
    // 小节单独改常驻；整章确认在数不出 token（没有酒馆）时不拦
    store.set(sec, { mode: 'constant' })
    expect(await store.overLimit(ch0, 'constant')).toBeNull()
    store.clearBook(bid)
    expect(Object.keys(store.settings.overrides).some((id) => id.startsWith(bid))).toBe(false)
    await toast.toasts.at(-1)?.undo?.()
    expect(store.settings.overrides[ch0]?.mode).toBe('mention')
  })
})

describe('人物分区在人物页的位置（登记）', () => {
  it('每个分区都登记了位置，且是页头或人物页已有的分页', () => {
    const tabs = new Set((spec.people?.tabs ?? []).map((t) => t.id))
    for (const z of ai.people ?? []) expect(z.at === 'head' || tabs.has(z.at), `${z.id} → ${z.at}`).toBe(true)
  })
})
