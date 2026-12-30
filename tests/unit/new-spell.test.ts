/* eslint-disable @typescript-eslint/no-explicit-any, vue/one-component-per-file -- 界面组件的内部状态原样看 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createRenderer, h, nextTick, ssrContextKey } from 'vue'
import NewSpellPage from '../../src/ui/person/table/NewSpellPage.vue'
import { usePersonStore } from '../../src/stores/person'
import { buildNewSpellData, NEW_SPELL_OPEN_AFTER_KEY, newSpellName, spellFormulaError, type NewSpellFormState } from '../../src/ui/person/table/NewSpellPage.vue'
import { NEW_ITEM_LEAVE_KEY, NEW_SPELL_LEAVE_KEY } from '../../src/ui/person/item-leave'
import { spellOriginOf } from '../../src/rules/kernel/frame/spell-origin'
import { originGrowth } from '../../src/rules/kernel/frame/origin-view'

type Row = Record<string, any>
const node = (): Row => ({}), none = (): void => undefined
const { createApp } = createRenderer<Row, Row>({ createElement: node, createText: node, createComment: node, insert: none, remove: none, setText: none, setElementText: none, patchProp: none, parentNode: () => null, nextSibling: () => null })
let stop: (() => void) | null = null
afterEach(() => { stop?.(); stop = null; vi.restoreAllMocks() })
const leaf = (path: string, kind: string, value: unknown, more: Record<string, unknown> = {}) => ({ path: `system.${path}`, label: path, hint: null, kind, value, onPage: true, ...more })
const SPELL_TREE = { path: 'system', label: null, hint: null, children: [
  leaf('level', 'select', 1, { choices: [{ value: '0', label: '戏法' }, { value: '1', label: '1 环' }, { value: '2', label: '2 环' }] }),
  leaf('school', 'select', '', { choices: [{ value: '', label: '' }, { value: 'evo', label: '塑能系' }] }),
  leaf('method', 'select', '', { choices: [{ value: '', label: '' }, { value: 'spell', label: '施法' }, { value: 'pact', label: '契约魔法' }] }),
  leaf('ability', 'select', '', { choices: [{ value: '', label: '默认' }, { value: 'dex', label: '敏捷' }, { value: 'cha', label: '魅力' }] }),
] }
async function settle(): Promise<void> { for (let i = 0; i < 5; i++) { await Promise.resolve(); await nextTick() } }
function mountNewSpell(items: any[] = [], level?: number): { state: Row; person: ReturnType<typeof usePersonStore> } {
  const pinia = createPinia(); setActivePinia(pinia)
  const person = usePersonStore()
  person.id = 'hero'
  person.sheet = { name: '测试人物', items } as never
  person.glossary = { tables: { damageTypes: { cold: '寒冷', fire: '火焰' }, abilities: { str: '力量', dex: '敏捷', cha: '魅力' } } } as never
  vi.spyOn(person, 'itemDraftFields').mockResolvedValue({ tree: SPELL_TREE, effects: [], attribution: null, derived: null, modes: [] } as never)
  let state!: Row
  const app = createApp({ ...(NewSpellPage as object), render(this: Row) { state = this.$.setupState; return h('i') } } as never, { level })
  app.provide(ssrContextKey, {}); app.use(pinia); app.mount({})
  stop = () => app.unmount()
  return { state, person }
}
const caster = (id: string, name: string, identifier: string, progression: string) => ({ id, type: 'class', name, system: { identifier, levels: 1, spellcasting: { progression } }, flags: {} })

const base = (o: Partial<NewSpellFormState> = {}): NewSpellFormState => ({
  name: '寒冰射线', level: 1, school: 'evo', method: 'spell', prepared: 1, effect: 'utility', ...o,
})
const activityOf = (d: ReturnType<typeof buildNewSpellData>) => Object.values(d.system.activities as Record<string, Record<string, unknown>>)[0]!

describe('自定义法术数据（纯函数）', () => {
  it('只填名字 / 环阶：默认名「新戏法」「新 2 环法术」；官方字段和标记都在', () => {
    expect(newSpellName({ name: '   ', level: 0 })).toBe('新戏法')
    expect(newSpellName({ name: '', level: 2 })).toBe('新 2 环法术')
    const d = buildNewSpellData(base({ name: ' ', level: 0, method: 'spell', prepared: 2 }), 'a1')
    expect(d.name).toBe('新戏法')
    expect(d.type).toBe('spell')
    expect(d.flags).toEqual({ 'tavern-trpg': { named: true, manual: true } })
    expect(d.system).toMatchObject({ level: 0, school: 'evo', method: 'spell', prepared: 2, properties: [], activation: { type: 'action', value: 1 } })
    expect(activityOf(d)).toMatchObject({ type: 'utility', consumption: { spellSlot: false } })
  })

  it('四种效果：仅施放 / 法术攻击 / 要求豁免 / 治疗各有官方活动字段，戏法不扣位、1 环以上扣位', () => {
    const u = buildNewSpellData(base({ effect: 'utility' }), 'a1')
    expect(activityOf(u)).toMatchObject({ type: 'utility', consumption: { spellSlot: true } })
    const atk = buildNewSpellData(base({ effect: 'attack', attackMode: 'ranged', damageFormula: '2d8', damageType: 'cold' }), 'a1')
    expect(activityOf(atk)).toMatchObject({
      type: 'attack', attack: { type: { value: 'ranged', classification: 'spell' } },
      damage: { parts: [{ number: 2, denomination: 8, bonus: '', types: ['cold'] }] },
    })
    const sv = buildNewSpellData(base({ effect: 'save', saveAbility: 'dex', damageFormula: '1d8 + @mod', damageType: 'fire', saveOn: 'none' }), 'a1')
    expect(activityOf(sv)).toMatchObject({
      type: 'save', save: { ability: ['dex'], dc: { calculation: 'spellcasting' } },
      damage: { onSave: 'none', parts: [{ number: 1, denomination: 8, bonus: '@mod', types: ['fire'] }] },
    })
    const hl = buildNewSpellData(base({ effect: 'heal', healingFormula: '1d8 + @mod' }), 'a1')
    expect(activityOf(hl)).toMatchObject({ type: 'heal', healing: { number: 1, denomination: 8, bonus: '@mod', types: ['healing'] } })
    const cantripAtk = buildNewSpellData(base({ level: 0, effect: 'attack', attackMode: 'melee', damageFormula: '1d10' }), 'a1')
    expect(activityOf(cantripAtk)).toMatchObject({ type: 'attack', consumption: { spellSlot: false }, attack: { type: { value: 'melee', classification: 'spell' } } })
    const noDamage = buildNewSpellData(base({ effect: 'attack' }), 'a1')
    expect(activityOf(noDamage)).toMatchObject({ type: 'attack', damage: { parts: [] } })
  })

  it('归属三种：没有不写 sourceItem，一个 / 多个按传入写 system.sourceItem', () => {
    expect(buildNewSpellData(base({ sourceItem: null }), 'a1')).not.toHaveProperty('system.sourceItem')
    expect(buildNewSpellData(base({ sourceItem: 'class:wizard' }), 'a1').system.sourceItem).toBe('class:wizard')
    expect(buildNewSpellData(base({ sourceItem: '' }), 'a1')).not.toHaveProperty('system.sourceItem')
  })

  it('坏骰式解析不了：伤害/豁免/治疗都拒绝加入；留空合法', () => {
    expect(spellFormulaError('')).toBeNull()
    expect(spellFormulaError('2d8')).toBeNull()
    expect(spellFormulaError('1d8 + @mod')).toBeNull()
    expect(spellFormulaError('2d')).not.toBeNull()
    expect(spellFormulaError('abc')).not.toBeNull()
    expect(() => buildNewSpellData(base({ effect: 'attack', damageFormula: '2d' }), 'a1')).toThrow(/伤害骰/)
    expect(() => buildNewSpellData(base({ effect: 'heal', healingFormula: 'nonsense' }), 'a1')).toThrow(/治疗骰/)
  })

  it('折叠区交回的施法时间 / 射程 / 持续 / 成分 / 说明并进 system；说明转 HTML，不覆盖固定表单字段', () => {
    const d = buildNewSpellData(base({
      level: 2, method: 'spell', description: '第一段\n换行\n\n第二段',
      extra: { activation: { type: 'bonus', value: 1 }, range: { value: 60, units: 'ft' }, duration: { value: '1', units: 'minute' }, properties: ['vocal', 'somatic'], materials: { value: '冰晶', cost: 0 }, level: 9 },
    }), 'a1')
    expect(d.system).toMatchObject({
      level: 2, method: 'spell', activation: { type: 'bonus', value: 1 }, range: { value: 60, units: 'ft' }, duration: { value: '1', units: 'minute' },
      properties: ['vocal', 'somatic'], materials: { value: '冰晶', cost: 0 }, description: { value: '<p>第一段<br>换行</p><p>第二段</p>' },
    })
    const nested = buildNewSpellData(base({ extra: { activation: { type: 'reaction', condition: '被击中时' } } }), 'a1')
    expect(nested.system.activation).toMatchObject({ type: 'reaction', value: 1, condition: '被击中时' })
  })

  it('离开确认和“添加后打开法术卡”的键都和自定义物品分开', () => {
    expect(NEW_SPELL_LEAVE_KEY).not.toBe(NEW_ITEM_LEAVE_KEY)
    expect(NEW_SPELL_OPEN_AFTER_KEY).toBe('trpg-assistant:new-spell-open-card')
    expect(NEW_SPELL_OPEN_AFTER_KEY).not.toBe('trpg-assistant:new-item-open-card')
  })

  it('spellOriginOf 判成手动；成长里没有它', () => {
    const d = buildNewSpellData(base({ sourceItem: 'class:wizard' }), 'a1')
    const cls = { id: 'c1', type: 'class', name: '法师', system: { identifier: 'wizard', levels: 3 } }
    const item = { ...d, _id: 'new1', id: 'new1' }
    expect(spellOriginOf(item, { items: [cls], nameOf: () => '法师' })).toEqual({ kind: 'manual', label: '手动' })
    const actor = {
      items: [cls, item],
      flags: { 'tavern-trpg': { grants: [] } },
    }
    const growth = originGrowth(actor, [], [])
    expect(JSON.stringify(growth)).not.toContain('new1')
    expect(JSON.stringify(growth)).not.toContain('寒冰射线')
  })
})

describe('自定义法术：小窗状态（内核选项 / 归属三种 / 默认值与标记）', () => {
  it('没有施法职业：不写 sourceItem，method / prepared 用官方字段默认值（空 / 0），选项来自字段表与术语表', async () => {
    const { state, person } = mountNewSpell([])
    await settle()
    expect(state.loading).toBe(false)
    expect(state.casters).toEqual([])
    expect(state.sourceItem).toBeNull()
    expect(state.method).toBe(''); expect(state.prepared).toBe(0)
    expect(state.levelOptions.map((o: Row) => o.value)).toEqual([0, 1, 2])
    expect(state.schoolOptions).toEqual([{ value: 'evo', label: '塑能系' }])
    expect(state.damageTypeOptions.map((o: Row) => o.value).sort()).toEqual(['cold', 'fire'])
    const data = state.buildSpellData()
    expect(data.system).not.toHaveProperty('sourceItem')
    expect(data.system.method).toBe(''); expect(data.system.prepared).toBe(0)
    expect(data.flags).toEqual({ 'tavern-trpg': { named: true, manual: true } })
    expect(person.itemDraftFields).toHaveBeenCalledWith({ type: 'spell' }, {})
  })

  it('一个施法职业自动写 class:<标识>、不显示归属选择；施法方式与 prepared 照从库加同职业法术的默认', async () => {
    const { state } = mountNewSpell([caster('c1', '法师', 'wizard', 'full')])
    await settle()
    expect(state.casters).toHaveLength(1)
    expect(state.sourceItem).toBe('class:wizard')
    expect(state.method).toBe('spell'); expect(state.prepared).toBe(1)
    const data = state.buildSpellData()
    expect(data.system.sourceItem).toBe('class:wizard'); expect(data.system.method).toBe('spell'); expect(data.system.prepared).toBe(1)
  })

  it('多个施法职业才让选归属；换归属跟着换默认方式（契约魔法 → pact），prepared 仍默认 1', async () => {
    const { state } = mountNewSpell([caster('c1', '法师', 'wizard', 'full'), caster('c2', '魔契师', 'warlock', 'pact')])
    await settle()
    expect(state.casters).toHaveLength(2)
    expect(state.sourceItem).toBe('class:wizard'); expect(state.method).toBe('spell')
    state.setOwner('class:warlock')
    expect(state.sourceItem).toBe('class:warlock'); expect(state.method).toBe('pact'); expect(state.prepared).toBe(1)
    const data = state.buildSpellData()
    expect(data.system.sourceItem).toBe('class:warlock'); expect(data.system.method).toBe('pact')
  })

  it('读取选项失败：显示错误可重试，不让加入', async () => {
    const pinia = createPinia(); setActivePinia(pinia)
    const person = usePersonStore(); person.id = 'hero'; person.sheet = { name: '测试人物', items: [] } as never; person.glossary = { tables: { damageTypes: { fire: '火焰' } } } as never
    const draft = vi.spyOn(person, 'itemDraftFields').mockRejectedValueOnce(new Error('内核没读出来'))
    let state!: Row
    const app = createApp({ ...(NewSpellPage as object), render(this: Row) { state = this.$.setupState; return h('i') } } as never, {})
    app.provide(ssrContextKey, {}); app.use(pinia); app.mount({}); stop = () => app.unmount()
    await settle()
    expect(state.error).toBe('内核没读出来'); expect(state.loading).toBe(false)
    draft.mockResolvedValueOnce({ tree: SPELL_TREE, effects: [], attribution: null, derived: null, modes: [] } as never)
    await state.loadInfo(); await settle()
    expect(state.error).toBeNull(); expect(state.loading).toBe(false); expect(state.levelOptions).toHaveLength(3)
  })
})
