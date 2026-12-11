import { describe, expect, it, vi } from 'vitest'
import { importSaveRefs, savePool, type SavePool } from '../../src/ai/pool'
import { defaultAiSettings } from '../../src/ai/settings'
import { buildTree } from '../../src/ai/sources'
import { AiTexts, AiTokens, entryTitle, estimateDelay, K1_MEASURED, ownText } from '../../src/ai/texts'
import { activePool, effectiveMode, setNode, switchMode } from '../../src/ai/tree'
import type { KernelRefMapper } from '../../src/core/saves/split'
import type { FetchResult } from '../../src/library/scoped'
import { systemSpec } from '../../src/rules/system-modules'

const spec = systemSpec('dnd5e')!
const ai = spec.ai!

/** 只认 book 里登记过的作者编号（对不上的 = 不在本战役【库】）。 */
const book: Record<string, string> = { 'spells.html|PHB|fireball_phb': 'spell', 'items.html|PHB|dagger_phb': 'item', 'bestiary.html|MM|goblin_mm': 'monster' }
const mapRef: KernelRefMapper = (f) => {
  const prop = book[`${f.page}|${f.source}|${f.hash}`]
  return prop ? { kind: 'entry', set: 'cn-official', prop, hash: String(f.hash), label: String(f.hash) } as never : null
}
const flag = (page: string, source: string, hash: string) => ({ plutonium: { page, source, hash } })
const item = (id: string, extra: Record<string, unknown> = {}) => ({ _id: id, name: `物品${id}`, system: { description: { value: `<p>${id} 的说明</p>` } }, ...extra })

const data = {
  kernel: {
    actors: [
      { id: 'a1', name: '盖尔', adjustments: {}, doc: { type: 'character', items: [
        item('i1', { flags: flag('spells.html', 'PHB', 'fireball_phb') }),
        item('i2', { flags: flag('items.html', 'PHB', 'dagger_phb') }),
        item('i3'),
        item('i4', { flags: flag('spells.html', 'XYZ', 'gone_xyz') }),
        item('i5', { flags: { ...flag('items.html', 'PHB', 'dagger_phb'), 'tavern-trpg': { described: true } } }),
      ], effects: [{ _id: 'e1', name: '祝福', description: '<p>+1d4</p>' }] } },
      { id: 'a2', name: '阿斯塔', adjustments: {}, doc: { type: 'character', items: [item('j1', { flags: flag('spells.html', 'PHB', 'fireball_phb') })] } },
      { id: 'm1', name: '哥布林', adjustments: { category: 'enemy' }, doc: { type: 'npc', flags: flag('bestiary.html', 'MM', 'goblin_mm'), items: [
        item('k1', { flags: flag('bestiary.html', 'MM', 'goblin_mm') }), item('k2', { name: 'Legendary Actions' }),
      ] } },
      { id: 'gone', name: '回收站', adjustments: { trashed: true }, doc: { type: 'character', items: [item('x1')] } },
    ],
  },
}

/** 作者导出没拆块时的样子。 */
const whole = (t: string) => ({ whole: t, body: t, pieces: null, fluff: null })

describe('存档池（D6 统一入口）', () => {
  const pool = savePool(data, mapRef)

  it('有出处的 → 资料块，同一条多人共用一块；怪物整只按怪物条目', () => {
    const byKey = Object.fromEntries(pool.entries.map((e) => [e.ref.hash, e.owners]))
    expect(byKey).toEqual({ fireball_phb: ['a1', 'a2'], dagger_phb: ['a1'], goblin_mm: ['m1'] })
    expect(pool.entries.every((e) => e.nodeId === `ref:${e.key}`)).toBe(true)
  })

  it('没出处、对不上库、改写过说明的 → 自建块；效果一律自建；回收站里的人不算', () => {
    const own = pool.own.map((o) => o.nodeId)
    expect(own).toEqual(['actor/a1/own/item:i3', 'actor/a1/own/item:i4', 'actor/a1/own/item:i5', 'actor/a1/own/effect:e1', 'actor/m1/own/item:k2'])
  })

  it('存档里每件东西要么进资料块要么进自建块，不漏', () => {
    const covered = new Set([...pool.own.map((o) => `${o.actorId}/${o.id}`)])
    for (const e of pool.entries) for (const a of e.owners) covered.add(`${a}/*`)
    for (const actor of data.kernel.actors) {
      if (actor.adjustments.trashed) continue
      for (const it of actor.doc.items) {
        const viaEntry = pool.entries.some((e) => e.owners.includes(actor.id) && (it as { flags?: { plutonium?: { hash?: string } } }).flags?.plutonium?.hash === e.ref.hash)
        expect(viaEntry || covered.has(`${actor.id}/${it._id}`), `${actor.id}/${it._id}`).toBe(true)
      }
    }
  })

  it('人物的作者出处整只对不上库 → 不报错，身上东西都按自建', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const p = savePool({ kernel: { actors: [{ id: 'z', name: 'Z', adjustments: {}, doc: { type: 'npc', flags: flag('bestiary.html', 'XX', 'nope'), items: [item('q1')] } }] } }, mapRef)
    expect(p.entries).toEqual([])
    expect(p.own.map((o) => o.id)).toEqual(['q1'])
    warn.mockRestore()
  })
})

describe('资料条目进开关树', () => {
  const pool = savePool(data, mapRef)
  const tree = (s = defaultAiSettings()) => buildTree(data, spec, { pool, active: activePool(s, ai), overrides: s.overrides })

  it('手动：不扫池，什么资料都不列；一键导入后存档池全部点亮', () => {
    expect(tree().blocks.filter((b) => !(b.id.startsWith('actor/') || b.id.startsWith('roster/')) || b.id.includes('/own/'))).toEqual([])
    const s = importSaveRefs(defaultAiSettings(), pool)
    const t = tree(s)
    const all = [...pool.entries.map((e) => e.nodeId), ...pool.own.map((o) => o.nodeId)]
    for (const id of all) expect(effectiveMode(t.byId.get(id)!, s, {}).mode).toBe('mention')
  })

  it('半自动仅存档池：存档池与自建全列出，按「资料条目」规则送；没有开着的库节点', () => {
    const s = switchMode(defaultAiSettings(), buildTree(data, spec), ai, 'semi')
    const t = tree(s)
    for (const e of pool.entries) expect(t.byId.get(e.nodeId)?.parent).toBe(`entry/save/${e.ref.prop}`)
    expect(t.byId.has('entry/library')).toBe(false)
    expect(effectiveMode(t.byId.get(pool.own[0].nodeId)!, s, s.rules).mode).toBe(s.rules.entry ?? 'off')
  })

  it('仅开着的库：存档池不列；库类别成节点；手动点亮的库条目落在它的类别下', () => {
    const base = switchMode(defaultAiSettings(), buildTree(data, spec), ai, 'semi')
    const s = { ...base, semiPool: 'library' as const, semiKinds: ['spell'], overrides: { 'ref:cn-official|item|longsword_phb': { mode: 'constant' as const } } }
    const t = tree(s)
    expect(t.byId.has('entry/save')).toBe(false)
    expect(t.byId.get('entry/library/spell')?.kind).toBe('group')
    expect(t.byId.get('ref:cn-official|item|longsword_phb')?.parent).toBe('entry/library/item')
  })

  it('树上关掉「存档自建」= 自建块全不送', () => {
    const s0 = switchMode(defaultAiSettings(), buildTree(data, spec), ai, 'semi')
    const t = tree(s0)
    const s = setNode(s0, t, ai, 'entry/own', 'off')
    for (const o of pool.own) expect(effectiveMode(t.byId.get(o.nodeId)!, s, s.rules).mode).toBe('off')
  })
})

describe('给 AI 的文字', () => {
  const ref = (hash: string) => ({ set: 'cn-official', prop: 'spell', hash })

  it('资料块：取本战役选定版本，作者整条导出；同一条只导出一次，库变了重来', async () => {
    let stamp = 'v1'
    const render = vi.fn(async (_r: unknown, it: unknown) => whole(`## ${(it as { name: string }).name}\n全文`))
    const fetch = vi.fn(async (refs: Array<ReturnType<typeof ref>>): Promise<FetchResult[]> => refs.map((r) => r.hash === 'missing'
      ? { ok: false, ref: r, reason: 'not-found' as const }
      : { ok: true, ref: r, source: 'PHB', item: { name: '火球术', ENG_name: 'Fireball' }, version: {} as never, closed: false }))
    const texts = new AiTexts({ fetch, render, stamp: async () => stamp })
    const out = await texts.entries([ref('fireball_phb'), ref('missing')])
    expect(out.get('cn-official|spell|fireball_phb')).toEqual({ ok: true, title: '【资料·火球术（Fireball）】', text: '## 火球术\n全文', names: ['火球术', 'Fireball'], split: { body: '## 火球术\n全文', pieces: null, fluff: null } })
    expect(out.get('cn-official|spell|missing')).toMatchObject({ ok: false })
    await texts.entries([ref('fireball_phb')])
    expect(render).toHaveBeenCalledTimes(1)
    stamp = 'v2'
    await texts.entries([ref('fireball_phb')])
    expect(render).toHaveBeenCalledTimes(2)
  })

  it('作者导出出错 → 这一块给原因，不拖垮别的', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const texts = new AiTexts({
      fetch: async (refs) => refs.map((r) => ({ ok: true, ref: r, source: null, item: { name: r.hash }, version: {} as never, closed: false })),
      render: async (r) => { if (r.hash === 'bad') throw new Error('坏了'); return whole('好的') },
      stamp: async () => 's',
    })
    const out = await texts.entries([ref('bad'), ref('good')])
    expect(out.get('cn-official|spell|bad')).toMatchObject({ ok: false })
    expect(out.get('cn-official|spell|good')).toMatchObject({ ok: true, text: '好的' })
    warn.mockRestore()
  })

  it('标题行：没有英文名或同名时不重复；自建块用自己的说明', () => {
    expect(entryTitle({ name: '匕首' }, 'x')).toBe('【资料·匕首】')
    expect(entryTitle({ name: 'Dagger', ENG_name: 'Dagger' }, 'x')).toBe('【资料·Dagger】')
    const own = (savePool(data, mapRef) as SavePool).own.find((o) => o.kind === 'effect')!
    expect(ownText(own)).toEqual({ title: '【效果·盖尔·祝福】', text: '+1d4' })
  })

  it('token：同一段文字只数一次', async () => {
    const count = vi.fn(async (t: string) => t.length)
    const tokens = new AiTokens(count)
    expect(await tokens.of('abc')).toBe(3)
    expect(await tokens.of('abc')).toBe(3)
    expect(count).toHaveBeenCalledTimes(1)
  })

  it('K1：候选条数 → 预计多等几秒，正好落在实测点上', () => {
    for (const [n, s] of K1_MEASURED) expect(estimateDelay(n)).toBeCloseTo(s)
    expect(estimateDelay(2000)).toBeGreaterThan(estimateDelay(1000))
    expect(estimateDelay(20000)).toBeGreaterThan(estimateDelay(10000))
  })
})
