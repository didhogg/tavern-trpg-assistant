import { describe, expect, it } from 'vitest'
import { defaultAiSettings, type AiSettings } from '../../src/ai/settings'
import { buildTree } from '../../src/ai/sources'
import { activePool, activeRules, clearOverrides, effectiveMode, nodeState, resetPreset, setNode, switchMode, type AiTree } from '../../src/ai/tree'
import { ROSTER_CATEGORIES } from '../../src/rules/kernel/people-roster'
import { systemSpec } from '../../src/rules/system-modules'

const spec = systemSpec('dnd5e')!
const ai = spec.ai!
const zones = ai.people!.map((z) => z.id)
const [firstZone, secondZone] = zones

type Actor = { id: string; name?: string; category?: string; trashed?: boolean; type?: string }
const dataOf = (actors: Actor[]) => ({
  kernel: {
    actors: actors.map((a) => ({
      id: a.id, name: a.name ?? a.id,
      adjustments: { ...(a.category ? { category: a.category } : {}), ...(a.trashed ? { trashed: true } : {}) },
      doc: { type: a.type ?? 'character' },
    })),
  },
})
const treeOf = (actors: Actor[]): AiTree => buildTree(dataOf(actors), spec)
const modeOf = (tree: AiTree, s: AiSettings, id: string) => effectiveMode(tree.byId.get(id)!, s, activeRules(s, ai))
const settings = (patch: Partial<AiSettings> = {}): AiSettings => ({ ...defaultAiSettings(), ...patch })

describe('体系登记（D16）', () => {
  it('交给 AI 的模块都是体系已启用的；人物掷骰、战斗、地图只留位不进树', () => {
    for (const m of ai.sources) expect(spec.modules).toContain(m)
    expect(ai.sources).not.toContain('diceCheck')
    const tree = treeOf([{ id: 'a1' }])
    expect(tree.nodes.every((n) => n.id === 'people' || n.id.startsWith('people/') || n.id.startsWith('actor/') || n.id.startsWith('roster/'))).toBe(true)
  })

  it('预设里写的规则节点都是树上真有的（资料节点 entry 由 T2b 接上）', () => {
    const tree = treeOf([])
    for (const p of ai.presets) {
      for (const id of Object.keys(p.rules)) if (!id.startsWith('entry')) expect(tree.byId.has(id), `${p.id} → ${id}`).toBe(true)
    }
    expect(ai.presets.map((p) => p.id)).toContain(ai.starter)
  })

  it('没登记 AI 的体系 → 空树', () => {
    expect(buildTree(dataOf([{ id: 'a1' }]), null).nodes).toEqual([])
    expect(buildTree(dataOf([{ id: 'a1' }]), { family: 'x', modules: ['people'] }).nodes).toEqual([])
  })
})

describe('人物进树', () => {
  it('每个分组下有全部分区规则与名单规则；每人一节点、每分区一块；有人的分类各一块名单；回收站里的人不出现', () => {
    const tree = treeOf([{ id: 'a1' }, { id: 'n1', category: 'npc' }, { id: 'gone', trashed: true }])
    for (const c of ROSTER_CATEGORIES) for (const z of zones) expect(tree.byId.get(`people/${c}/${z}`)?.kind).toBe('zone')
    expect(tree.byId.get('actor/a1')?.parent).toBe('people/party')
    expect(tree.byId.get('actor/n1')?.parent).toBe('people/npc')
    expect(tree.byId.has('actor/gone')).toBe(false)
    expect(tree.blocks.length).toBe(2 * zones.length + 2)
    for (const c of ROSTER_CATEGORIES) expect(tree.byId.get(`people/${c}/list`)?.kind).toBe('zone')
    expect(tree.blocks.filter((b) => b.id.startsWith('roster/')).map((b) => [b.id, b.ruleChain![0]])).toEqual([['roster/party', 'people/party/list'], ['roster/npc', 'people/npc/list']])
  })

  it('没分类的怪物算 NPC，和人物列表同一条规则', () => {
    expect(treeOf([{ id: 'm1', type: 'npc' }]).byId.get('actor/m1')?.parent).toBe('people/npc')
  })
})

describe('手动：静态白名单', () => {
  it('默认什么都不送；树上勾分组 = 当前已有的人当场勾上，以后新来的人默认不送', () => {
    const before = treeOf([{ id: 'a1' }])
    expect(modeOf(before, settings(), `actor/a1/${firstZone}`).mode).toBe('off')
    const s = setNode(settings(), before, ai, 'people/party', 'mention')
    expect(s.rules).toEqual({})
    const after = treeOf([{ id: 'a1' }, { id: 'a2' }])
    expect(modeOf(after, s, `actor/a1/${firstZone}`)).toEqual({ mode: 'mention', overridden: true })
    expect(modeOf(after, s, `actor/a2/${firstZone}`).mode).toBe('off')
  })

  it('勾分区规则只勾当前各人的这一分区', () => {
    const tree = treeOf([{ id: 'a1' }, { id: 'a2' }])
    const s = setNode(settings(), tree, ai, `people/party/${secondZone}`, 'constant')
    expect(modeOf(tree, s, `actor/a2/${secondZone}`).mode).toBe('constant')
    expect(modeOf(tree, s, `actor/a2/${firstZone}`).mode).toBe('off')
  })
})

describe('半自动：骨架 + 变动自动跟上', () => {
  const base = () => switchMode(settings({ rules: { 'people/party': 'mention' } }), treeOf([]), ai, 'semi')

  it('新来的人、改分组的人按所在分组规则；回收站撤回', () => {
    const s = setNode(base(), treeOf([]), ai, `people/npc/${firstZone}`, 'constant')
    expect(modeOf(treeOf([{ id: 'a9' }]), s, `actor/a9/${firstZone}`).mode).toBe('mention')
    const moved = treeOf([{ id: 'a9', category: 'npc' }])
    expect(modeOf(moved, s, `actor/a9/${firstZone}`).mode).toBe('constant')
    expect(modeOf(moved, s, `actor/a9/${secondZone}`).mode).toBe('off')
    expect(treeOf([{ id: 'a9', trashed: true }]).blocks).toEqual([])
  })

  it('单块手改优先于规则，标手改；改分组后手改跟着人走；可一键清除', () => {
    const tree = treeOf([{ id: 'a1' }])
    const s = setNode(base(), tree, ai, `actor/a1/${firstZone}`, 'off')
    expect(modeOf(tree, s, `actor/a1/${firstZone}`)).toEqual({ mode: 'off', overridden: true })
    expect(modeOf(treeOf([{ id: 'a1', category: 'enemy' }]), s, `actor/a1/${firstZone}`).mode).toBe('off')
    expect(modeOf(tree, clearOverrides(s, tree), `actor/a1/${firstZone}`).mode).toBe('mention')
  })

  it('改上级规则 = 下级规则清掉、全跟上级', () => {
    const tree = treeOf([{ id: 'a1' }])
    let s = setNode(base(), tree, ai, `people/party/${firstZone}`, 'constant')
    s = setNode(s, tree, ai, 'people/party', 'off')
    expect(s.rules).toEqual({ 'people/party': 'off' })
  })

  it('整人设置作用于这人全部分区；之前单改的分区跟着整人走', () => {
    const tree = treeOf([{ id: 'a1' }])
    let s = setNode(base(), tree, ai, `actor/a1/${firstZone}`, 'off')
    s = setNode(s, tree, ai, 'actor/a1', 'constant')
    for (const z of zones) expect(modeOf(tree, s, `actor/a1/${z}`).mode).toBe('constant')
  })
})

describe('自动：预设 + 微调', () => {
  const auto = (preset = ai.starter) => switchMode(settings({ preset }), treeOf([]), ai, 'auto')

  it('预设填满规则与数据池；新来的人自动按预设', () => {
    for (const p of ai.presets) {
      const s = auto(p.id)
      expect(activeRules(s, ai)).toEqual(p.rules)
      expect(activePool(s, ai)).toEqual({ pool: p.pool, kinds: [...p.kinds] })
    }
    const s = auto()
    const tree = treeOf([{ id: 'new' }])
    const expected = (ai.presets.find((p) => p.id === ai.starter)!.rules)
    const zone = ai.people!.find((z) => z.head)!.id
    expect(modeOf(tree, s, `actor/new/${zone}`).mode).toBe(expected[`people/party/${zone}`] ?? expected['people/party'] ?? 'off')
  })

  it('改上级 = 预设里的下级规则被「跟上级」盖掉；恢复预设默认后回来', () => {
    const tree = treeOf([{ id: 'a1' }])
    const s = setNode(auto(), tree, ai, 'people/party', 'off')
    for (const z of zones) expect(modeOf(tree, s, `actor/a1/${z}`).mode).toBe('off')
    const back = resetPreset(s)
    expect(activeRules(back, ai)).toEqual(ai.presets.find((p) => p.id === ai.starter)!.rules)
  })

  it('手动模式不扫数据池', () => {
    expect(activePool(settings(), ai)).toBeNull()
  })
})

describe('勾选三态', () => {
  it('全送 = 勾，全不送 = 空，有送有不送 = ⊟；送法一样时给出那个送法', () => {
    const tree = treeOf([{ id: 'a1' }, { id: 'a2' }])
    let s = setNode(settings(), tree, ai, 'people/party', 'mention')
    expect(nodeState(tree, 'people/party', s, {})).toMatchObject({ check: 'on', mode: 'mention' })
    s = setNode(s, tree, ai, `actor/a2/${firstZone}`, 'off')
    expect(nodeState(tree, 'people/party', s, {})).toMatchObject({ check: 'mixed', mode: 'mixed' })
    expect(nodeState(tree, `people/party/${firstZone}`, s, {})).toMatchObject({ check: 'mixed', blocks: 2 })
    expect(nodeState(tree, 'people/npc', s, {}).check).toBe('empty')
    s = setNode(s, tree, ai, 'people/party', 'mention')
    expect(nodeState(tree, 'people/party', s, {}).check).toBe('on')
  })
})

describe('切模式不丢配置（D4b）', () => {
  it('手动 → 半自动：勾选带过去成为手改；什么都没设时预填体系的温和默认', () => {
    const tree = treeOf([{ id: 'a1' }])
    const manual = setNode(settings(), tree, ai, 'actor/a1', 'constant')
    const semi = switchMode(manual, tree, ai, 'semi')
    expect(semi.rules).toEqual({})
    expect(modeOf(tree, semi, `actor/a1/${firstZone}`)).toEqual({ mode: 'constant', overridden: true })
    const empty = switchMode(settings(), tree, ai, 'semi')
    expect(empty.rules).toEqual(ai.presets.find((p) => p.id === ai.starter)!.rules)
  })

  it('半自动 → 手动：保留当前生效的成为白名单，或恢复之前的手动清单', () => {
    const tree = treeOf([{ id: 'a1' }])
    const manual = setNode(settings(), tree, ai, `actor/a1/${firstZone}`, 'names')
    const semi = setNode(switchMode(manual, tree, ai, 'semi'), tree, ai, 'people/party', 'mention')
    const keep = switchMode(semi, tree, ai, 'manual', 'current')
    expect(keep.rules).toEqual(semi.rules)
    for (const z of zones) expect(modeOf(tree, keep, `actor/a1/${z}`).mode).toBe(z === firstZone ? 'names' : 'mention')
    const previous = switchMode(semi, tree, ai, 'manual', 'previous')
    expect(previous.overrides).toEqual(manual.overrides)
    expect(modeOf(tree, previous, `actor/a1/${secondZone}`).mode).toBe('off')
  })

  it('半自动 ↔ 自动：骨架和预设微调各自保留', () => {
    const tree = treeOf([])
    const semi = setNode(switchMode(settings(), tree, ai, 'semi'), tree, ai, 'people/npc', 'names')
    const auto = setNode(switchMode(semi, tree, ai, 'auto'), tree, ai, 'people/enemy', 'off')
    const back = switchMode(auto, tree, ai, 'semi')
    expect(back.rules).toEqual(semi.rules)
    expect(switchMode(back, tree, ai, 'auto').presetTweaks).toEqual(auto.presetTweaks)
  })
})
