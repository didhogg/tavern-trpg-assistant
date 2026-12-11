import { afterEach, describe, expect, it, vi } from 'vitest'
import { autoKeys, containedIn, extensionKey, KEY_PREFIX, nameVariants, planDelivery, recursionFlags, scanResult, triggerKeys, uidOf, WI_WORLD, withCandidates, worldInfoEntry } from '../../src/ai/delivery'
import { defaultAiSettings, type AiSettings } from '../../src/ai/settings'
import { buildTree } from '../../src/ai/sources'
import { activeRules, setNode, switchMode } from '../../src/ai/tree'
import { AiChannelHost } from '../../src/host/ai-channel'
import { systemSpec } from '../../src/rules/system-modules'

const spec = systemSpec('dnd5e')!
const ai = spec.ai!
const data = { kernel: { actors: [
  { id: 'a1', name: '盖尔', adjustments: {}, doc: { type: 'character' } },
  { id: 'n1', name: '凝视者眼魔（Gazer）', adjustments: { category: 'enemy' }, doc: { type: 'npc' } },
  { id: 'n2', name: '天狗', adjustments: { category: 'enemy' }, doc: { type: 'npc' } },
] } }
const tree = buildTree(data, spec)
const auto = (): AiSettings => switchMode({ ...defaultAiSettings(), enabled: true }, tree, ai, 'auto')

describe('送达分三条路', () => {
  it('均衡预设：队伍核心与当前状况、各分类名单常驻；其余提到才送；敌人设成只给名字时每人一次', () => {
    let s = auto()
    let plan = planDelivery(tree, s, activeRules(s, ai))
    const constant = plan.constant.map((b) => b.id)
    expect(constant).toEqual(expect.arrayContaining(['actor/a1/core', 'actor/a1/status', 'roster/party', 'roster/enemy']))
    expect(constant).not.toContain('actor/a1/note')
    expect(plan.mention.map((b) => b.id)).toContain('actor/a1/spells')
    s = setNode(s, tree, ai, 'people/enemy', 'names')
    plan = planDelivery(tree, s, activeRules(s, ai))
    expect(plan.names.get('people/enemy')?.map((n) => n.label)).toEqual(['凝视者眼魔（Gazer）', '天狗'])
    expect(plan.mention.some((b) => b.id.startsWith('actor/n1/'))).toBe(false)
    expect(plan.constant.map((b) => b.id)).toContain('roster/enemy')
  })

  it('开着的库候选按类别展开，走类别规则；存档池里已有的、没有这个类别节点的不加', () => {
    const t = buildTree(data, spec, { pool: { entries: [], own: [] }, active: { pool: 'library', kinds: ['spell'] }, overrides: {} })
    const out = withCandidates(t, [{ nodeId: 'ref:cn|spell|fireball', prop: 'spell', label: '火球术' }, { nodeId: 'ref:cn|item|dagger', prop: 'item', label: '匕首' }])
    expect(out.byId.get('ref:cn|spell|fireball')?.ruleChain).toEqual(['entry/library/spell', 'entry/library', 'entry'])
    expect(out.byId.has('ref:cn|item|dagger')).toBe(false)
  })
})

describe('触发词与条目', () => {
  it('人物分区块用人的名字（括号里外都算）；资料加中英名；手改填了只用手改的', () => {
    expect(nameVariants('凝视者眼魔（Gazer）')).toEqual(['凝视者眼魔（Gazer）', '凝视者眼魔', 'Gazer'])
    const b = tree.byId.get('actor/n1/core')!
    expect(triggerKeys(tree, b, undefined)).toEqual(['凝视者眼魔（Gazer）', '凝视者眼魔', 'Gazer'])
    expect(triggerKeys(tree, b, { keys: [' 小眼 ', ''] })).toEqual(['小眼'])
  })

  it('不当触发词：自动生成的词遇到名单里的就不用（不分大小写）；手填的不受影响', () => {
    const b = tree.byId.get('actor/n1/core')!
    expect(triggerKeys(tree, b, undefined, [], ['gazer', '凝视者眼魔（Gazer）'])).toEqual(['凝视者眼魔'])
    expect(triggerKeys(tree, b, { keys: ['Gazer'] }, [], ['gazer'])).toEqual(['Gazer'])
    expect(autoKeys([' 贵族 ', 'Noble', '贵族'], ['贵族'])).toEqual(['Noble'])
  })

  it('资料条目有作者给的叫法时只用它们（显示名可能只是编号）', () => {
    const t = withCandidates(tree, [])
    const node = { id: 'ref:cn-official|class|%e5%9c%a3_xphb', label: '%e5%9c%a3_xphb', kind: 'block' as const, parent: 'entry' }
    expect(triggerKeys(t, node, undefined, ['圣武士', 'Paladin'])).toEqual(['圣武士', 'Paladin'])
  })

  it('连锁三档 → 世界书条目的两个开关；只一层 = 人物分区块只认聊天、能带出别的，其余能被带出、不再往下带', () => {
    expect(recursionFlags('off', 'ref:a|spell|x')).toEqual({ excludeRecursion: true, preventRecursion: true })
    expect(recursionFlags('all', 'actor/a1/core')).toEqual({ excludeRecursion: false, preventRecursion: false })
    expect(recursionFlags('one', 'actor/a1/spells')).toEqual({ excludeRecursion: true, preventRecursion: false })
    expect(recursionFlags('one', 'ref:a|spell|x')).toEqual({ excludeRecursion: false, preventRecursion: true })
    expect(recursionFlags('one', 'actor/a1/own/item:i1')).toEqual({ excludeRecursion: false, preventRecursion: true })
  })

  it('编号稳定且为正整数；条目照模板复制再填，模板本身不被改', () => {
    expect(uidOf('actor/a1/core')).toBe(uidOf('actor/a1/core'))
    expect(uidOf('actor/a1/core')).not.toBe(uidOf('actor/a1/spells'))
    expect(uidOf('x')).toBeGreaterThan(0)
    const template = { key: [], content: '', order: 100, nested: { a: 1 } }
    const s = defaultAiSettings()
    const e = worldInfoEntry(template, tree.byId.get('actor/a1/spells')!, '【人物·盖尔·法术】…', ['盖尔'], s.channel, 'off', { sticky: 2 })
    expect(e).toMatchObject({ world: WI_WORLD, uid: uidOf('actor/a1/spells'), key: ['盖尔'], order: 100, sticky: 2, excludeRecursion: true, preventRecursion: true, constant: false })
    ;(e.nested as { a: number }).a = 9
    expect(template.nested.a).toBe(1)
  })

  it('扫描结果：认出本插件触发的；命中却被预算挤掉的单列（只在超预算时）', () => {
    const ours = (uid: number) => ({ world: WI_WORLD, uid })
    const got = scanResult({ new: { successful: [ours(1), ours(2), { world: 'x', uid: 3 }] }, activated: { entries: new Map([['a', ours(1)], ['b', { world: 'x', uid: 3 }]]) }, budget: { overflowed: true } })
    expect(got).toEqual({ activated: [1], squeezed: [2] })
    expect(scanResult({ new: { successful: [ours(2)] }, activated: { entries: new Map() }, budget: { overflowed: false } }).squeezed).toEqual([])
  })

  it('实发校准不受换行与空白差异影响', () => {
    expect(containedIn('前文\n【人物·盖尔·核心数值】\n# 盖尔   AC 19', '【人物·盖尔·核心数值】 # 盖尔 AC 19')).toBe(true)
    expect(containedIn('别的', '【人物·盖尔】')).toBe(false)
  })
})

describe('酒馆那一头', () => {
  afterEach(() => { vi.unstubAllGlobals() })
  function fakeHost() {
    const prompts: Record<string, { value: string; filter?: () => boolean }> = { 'other-plugin': { value: '别人的' }, [`${KEY_PREFIX}old`]: { value: '上次留下的' } }
    const handlers = new Map<string, (...a: unknown[]) => unknown>()
    const ctx = {
      event_types: { WORLDINFO_ENTRIES_LOADED: 'wl', WORLDINFO_SCAN_DONE: 'sd', CHAT_COMPLETION_PROMPT_READY: 'pr', GENERATION_AFTER_COMMANDS: 'gc' },
      eventSource: { on: (n: string, f: (...a: unknown[]) => unknown) => handlers.set(n, f), removeListener: (n: string) => handlers.delete(n) },
      extensionPrompts: prompts,
      setExtensionPrompt: (key: string, value: string, _p: number, _d: number, _s: boolean, _r: number, filter?: () => boolean) => { prompts[key] = { value, filter } },
    }
    vi.stubGlobal('window', { SillyTavern: { getContext: () => ctx } })
    return { prompts, handlers }
  }

  it('常驻键差量增删、只动带前缀的；世界书事件里放条目不重复；本轮跳过只管下一次真发送；清理时连上次留下的一起清，别人的不碰', async () => {
    const { prompts, handlers } = fakeHost()
    const runs: unknown[] = []
    const cal: Array<{ missing: string[] }> = []
    const host = new AiChannelHost({ ready: async () => undefined, onRun: (r) => runs.push(r), onCalibrate: (c) => cal.push(c) })
    host.attach()
    host.apply({ constants: [{ key: extensionKey('a'), id: 'a', text: '甲', scan: true }, { key: extensionKey('b'), id: 'b', text: '乙', scan: false }], entries: [{ uid: 7, world: WI_WORLD, content: '丙的原文', comment: 'c' }], channel: { position: 1, depth: 1, role: 0 } })
    host.apply({ constants: [{ key: extensionKey('a'), id: 'a', text: '甲2', scan: true }], entries: [{ uid: 7, world: WI_WORLD, content: '丙的原文', comment: 'c' }], channel: { position: 1, depth: 1, role: 0 } })
    expect(prompts[extensionKey('a')].value).toBe('甲2')
    expect(extensionKey('b') in prompts).toBe(false)
    const chatLore: unknown[] = [{ world: 'w', uid: 1 }]
    handlers.get('wl')!({ chatLore }); handlers.get('wl')!({ chatLore })
    expect(chatLore.filter((e) => (e as { world: string }).world === WI_WORLD)).toHaveLength(1)
    handlers.get('sd')!({ new: { successful: [{ world: WI_WORLD, uid: 7 }] }, activated: { entries: new Map([['x', { world: WI_WORLD, uid: 7 }]]) }, budget: { overflowed: false } })
    handlers.get('pr')!({ dryRun: false, chat: [{ content: '甲2' }] })
    expect(cal.at(-1)!.missing).toEqual(['c'])
    host.skipOnce(['a', 'c'])
    expect(prompts[extensionKey('a')].filter!()).toBe(false)
    const lore2: unknown[] = []
    handlers.get('wl')!({ chatLore: lore2 })
    expect(lore2).toEqual([])
    handlers.get('pr')!({ dryRun: true, chat: [] })
    expect(host.skippedBlocks()).toEqual(['a', 'c'])
    handlers.get('pr')!({ dryRun: false, chat: [{ content: '甲2' }] })
    expect(prompts[extensionKey('a')].filter!()).toBe(true)
    host.clear()
    expect(Object.keys(prompts)).toEqual(['other-plugin'])
  })

  it('本插件提示词：只留本插件送进去的原文、按在提示词里的先后排；别人的内容不留；没进去的单列', () => {
    const { handlers } = fakeHost()
    const sent: Array<{ pieces: Array<{ id: string; text: string }>; missing: string[]; dryRun: boolean }> = []
    const host = new AiChannelHost({ ready: async () => undefined, onRun: () => undefined, onCalibrate: () => undefined, onSent: (p) => sent.push(p) })
    host.attach()
    host.apply({
      constants: [{ key: extensionKey('a'), id: 'a', text: '【甲】甲的全文', scan: false }, { key: extensionKey('names/g'), id: 'names/g', text: '【乙组】乙1、乙2', scan: false }, { key: extensionKey('z'), id: 'z', text: '【没进去】', scan: false }],
      entries: [{ uid: 7, world: WI_WORLD, content: '【丙】丙的原文', comment: 'c' }, { uid: 8, world: WI_WORLD, content: '【丁】没提到', comment: 'd' }],
      channel: { position: 1, depth: 1, role: 0 },
    })
    handlers.get('sd')!({ new: { successful: [{ world: WI_WORLD, uid: 7 }] }, activated: { entries: new Map([['x', { world: WI_WORLD, uid: 7 }]]) }, budget: { overflowed: false } })
    handlers.get('pr')!({ dryRun: true, chat: [{ role: 'system', content: '角色卡设定……\n【丙】丙的原文\n别的插件的字' }, { role: 'system', content: '【乙组】乙1、乙2\n【甲】甲的全文' }, { role: 'user', content: '你好' }] })
    const s = sent.at(-1)!
    expect(s.dryRun).toBe(true)
    expect(s.pieces.map((p) => p.id)).toEqual(['c', 'names/g', 'a'])
    expect(s.pieces.map((p) => p.text).join('')).not.toMatch(/角色卡|别的插件|你好/)
    expect(s.missing).toEqual(['z'])
  })
})
