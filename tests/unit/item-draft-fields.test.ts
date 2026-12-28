/* eslint-disable @typescript-eslint/no-explicit-any -- 模拟 Foundry / dnd5e 文档与字段定义，没有类型声明 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createFieldCommands } from '../../src/rules/kernel/frame/commands-fields'
import { ACTIVITY_OPTIONS } from '../../src/rules/kernel/frame/activity-options'
import type { FieldNode } from '../../src/rules/kernel/frame/commands-fields'
import { KernelSaveService } from '../../src/core/saves/kernel'
import { defaultCampaignLibrary } from '../../src/library/scopes'
import { kernelCampaignSchema } from '../../src/schemas/kernel'
import { OWNER, setup } from '../helpers/harness'
import { makeRegistry, withDb } from '../helpers/fixtures'

// 第 2 批第 1 步：itemDraftFields 只读字段表（不写入、合入未保存值、数组整替、六类物品 onPage、三处选项）。
class Field { constructor(opts: Record<string, unknown> = {}) { Object.assign(this, opts) } }
class StringField extends Field {}
class NumberField extends Field {}
class BooleanField extends Field {}
class HTMLField extends Field {}
class SetField extends Field { constructor(element: any, opts: Record<string, unknown> = {}) { super(opts); (this as any).element = element } }
class ArrayField extends Field { constructor(element: any, opts: Record<string, unknown> = {}) { super(opts); (this as any).element = element } }
class ObjectField extends Field {}
class EmbeddedDataField extends Field { fields?: any }
class SchemaField extends Field { fields: any; constructor(fields: any, opts: Record<string, unknown> = {}) { super(opts); this.fields = fields } }

const str = (label?: string, more: Record<string, unknown> = {}) => new StringField({ ...(label ? { label } : {}), ...more })
const num = (label?: string, more: Record<string, unknown> = {}) => new NumberField({ ...(label ? { label } : {}), ...more })

const recoverySchema = () => new ArrayField(new SchemaField({ period: str('周期'), type: str('恢复方式'), formula: str('公式') }))
function schemaFor(type: string): SchemaField {
  const base: Record<string, any> = {
    identifier: str('识别符'),
    rarities: new SetField(str('稀有度')),
    properties: new SetField(str('属性')),
    type: new SchemaField({ value: str('类型'), subtype: str('子类') }),
    damage: new SchemaField({ base: new SchemaField({ number: num('骰数'), denomination: str('骰面'), bonus: str('加值'), types: new SetField(str('伤害类型')) }), versatile: new SchemaField({ number: num('骰数'), denomination: str('骰面'), bonus: str('加值') }) }),
    armor: new SchemaField({ value: num('护甲值') }),
    uses: new SchemaField({ max: str('最多次数'), recovery: recoverySchema() }),
  }
  if (type === 'feat') return new SchemaField({ identifier: base.identifier, uses: base.uses })
  return new SchemaField(base)
}

let sheets: Record<string, any> = {}
const VALID: Record<string, string[]> = { weapon: ['ammunition', 'heavy'] }

function fakeSheet(names: string[]) {
  return class FakeSheet {
    static PARTS = { details: {} }
    constructor(_o: any) {}
    _configureRenderOptions(): void {}
    async _prepareContext(): Promise<object> { return {} }
    async _preRender(): Promise<void> {}
    async _renderHTML(): Promise<Record<string, any>> {
      const controls = names.map((name) => ({
        tagName: 'INPUT', getAttribute: (k: string) => (k === 'name' ? name : null),
        getRootNode: () => ({ querySelector: () => null }), closest: () => null, querySelectorAll: () => [],
      }))
      return { details: { querySelectorAll: (sel: string) => (sel === '[name]' ? controls : []) } }
    }
  }
}

class FakeItem {
  _source: any; type: string; name: string; system: any
  writes = 0
  constructor(data: any, _opts: any = {}) {
    this._source = structuredClone(data)
    this.type = String(data.type ?? '')
    this.name = String(data.name ?? '')
    this.system = { ...structuredClone(data.system ?? {}), schema: schemaFor(this.type), validProperties: VALID[this.type] ?? [] }
  }
  toObject() { return structuredClone(this._source) }
  _getSheetClass() { return sheets[this.type] }
  async update(): Promise<void> { this.writes++ }
  async createEmbeddedDocuments(): Promise<void> { this.writes++ }
  updateSource(): void { this.writes++ }
}

function setupGlobals(): void {
  sheets = {}
  vi.stubGlobal('CONFIG', {
    Item: { documentClass: FakeItem },
    DND5E: {
      itemRarity: { common: 'DND5E.Rarity.Common', rare: 'DND5E.Rarity.Rare', legendary: 'DND5E.Rarity.Legendary' },
      itemProperties: { ammunition: { label: '弹药' }, heavy: { label: '重型' } },
      limitedUsePeriods: { lr: { label: '长休' }, sr: { label: '短休' }, dawn: { label: '黎明', deprecated: true } },
    },
  })
  vi.stubGlobal('foundry', {
    data: { fields: { StringField, NumberField, BooleanField, HTMLField, SetField, ArrayField, ObjectField, DataField: Field, EmbeddedDataField, SchemaField } },
    utils: { randomID: () => 'draftitem000001' },
  })
  vi.stubGlobal('game', { i18n: { has: () => false, localize: (k: string) => k, translations: {}, _fallback: {} } })
}
afterEach(() => { vi.unstubAllGlobals() })

const leaves = (n: FieldNode | null, out: FieldNode[] = []): FieldNode[] => {
  if (!n) return out
  if (n.children) { n.children.forEach((c) => leaves(c, out)); return out }
  out.push(n)
  return out
}
const leaf = (tree: FieldNode | null, path: string): FieldNode | undefined => leaves(tree).find((n) => n.path === path)

describe('itemDraftFields 只读草稿字段表', () => {
  it('不产生任何写入、存档版本不变；带 itemId 时未保存的值盖住原值，数组整个替换', async () => {
    setupGlobals()
    await withDb(async db => {
      const { campaign, clock } = await setup(db)
      await campaign.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: '物品草稿' })
      const saves = new KernelSaveService({ db, campaign, now: clock, rules: makeRegistry(), checkRefs: async () => [] })
      const state = kernelCampaignSchema.parse({ rule: 'dnd5e2014', kernelVersion: 1, library: defaultCampaignLibrary('dnd5e2014', 'cn'),
        dataVersion: { official: '1', brews: {} }, actors: [{ id: 'hero', name: '测试人物', refs: [], choices: {}, adjustments: {}, dice: [] }] })
      const owner = OWNER.ownerKey
      await saves.bind(owner, state)
      const snapshot = (await saves.read(owner))!
      const original = { _id: 'item1', name: '旧匕首', type: 'weapon', system: {
        identifier: 'orig', rarities: ['common', 'rare'],
        damage: { base: { number: 1, denomination: 'd6', bonus: '', types: ['slashing'] }, versatile: { number: 1 } },
        uses: { max: '1', recovery: [{ period: 'sr', type: 'recoverAll', formula: '' }] },
      } }
      const item = new FakeItem(original)
      const actor = { items: new Map([['item1', item]]) }
      const commands = createFieldCommands(async (_, run) => run(), () => actor)
      const info = await commands.itemDraftFields('hero', { itemId: 'item1' }, {
        rarities: ['legendary'],
        damage: { base: { number: 2 } },
        uses: { recovery: [{ period: 'lr', type: 'recoverAll', formula: '' }] },
      })
      expect(info.effects).toEqual([])
      expect(info.tree?.path).toBe('system')
      expect(leaf(info.tree, 'system.rarities')?.value).toEqual(['legendary'])
      expect(leaf(info.tree, 'system.damage.base.number')?.value).toBe(2)
      expect(leaf(info.tree, 'system.damage.base.denomination')?.value).toBe('d6')
      expect(leaf(info.tree, 'system.identifier')?.value).toBe('orig')
      expect(leaf(info.tree, 'system.uses.recovery')?.value).toEqual([{ period: 'lr', type: 'recoverAll', formula: '' }])
      expect(item.writes).toBe(0)
      expect(item.toObject()).toEqual(original)
      expect(await saves.read(owner)).toEqual(snapshot)
      expect((await saves.read(owner))!.revision).toBe(snapshot.revision)
    })
  })

  it('没有 itemId 时以空白物品为底：随机编号、名字「草稿」、按类型给字段', async () => {
    setupGlobals()
    const actor = { items: new Map() }
    const commands = createFieldCommands(async (_, run) => run(), () => actor)
    const info = await commands.itemDraftFields('hero', { type: 'weapon' }, { properties: ['heavy'] })
    expect(leaf(info.tree, 'system.properties')?.value).toEqual(['heavy'])
    expect(leaf(info.tree, 'system.damage.base.number')?.value).toBeNull()
    expect(leaf(info.tree, 'system.damage.base.number')).toBeTruthy()
  })
})

describe('onPage：官方页画没画这一格', () => {
  it('官方页有的为真、没有的为假；使用新格子里的子路径（属性勾选框）也算有', async () => {
    setupGlobals()
    sheets.weapon = fakeSheet(['system.identifier', 'system.properties.ammunition', 'system.properties.heavy', 'system.damage.base.number', 'system.uses.recovery.0.period'])
    const actor = { items: new Map([['item1', new FakeItem({ _id: 'item1', name: '剑', type: 'weapon', system: { identifier: 'sword', properties: [], damage: { base: { number: 1 } }, armor: { value: 0 }, uses: { max: '', recovery: [] } } })]]) }
    const commands = createFieldCommands(async (_, run) => run(), () => actor)
    const info = await commands.itemDraftFields('hero', { itemId: 'item1' }, {})
    expect(leaf(info.tree, 'system.identifier')?.onPage).toBe(true)
    expect(leaf(info.tree, 'system.properties')?.onPage).toBe(true)
    expect(leaf(info.tree, 'system.damage.base.number')?.onPage).toBe(true)
    expect(leaf(info.tree, 'system.armor.value')?.onPage).toBe(false)
    expect(leaf(info.tree, 'system.rarities')?.onPage).toBe(false)
  })

  it('官方页详情部分没拼出来（格子表没有 system.identifier）时不写这一格', async () => {
    setupGlobals()
    sheets.weapon = fakeSheet(['system.damage.base.number'])
    const actor = { items: new Map([['item1', new FakeItem({ _id: 'item1', name: '剑', type: 'weapon', system: { identifier: 'sword', damage: { base: { number: 1 } } } })]]) }
    const commands = createFieldCommands(async (_, run) => run(), () => actor)
    const info = await commands.itemDraftFields('hero', { itemId: 'item1' }, {})
    expect('onPage' in leaf(info.tree, 'system.damage.base.number')!).toBe(false)
    expect('onPage' in leaf(info.tree, 'system.armor.value')!).toBe(false)
  })

  it('法术、特性不写 onPage', async () => {
    setupGlobals()
    for (const type of ['spell', 'feat']) {
      sheets[type] = fakeSheet(['system.identifier'])
      const item = new FakeItem({ _id: 'x', name: '测试', type, system: { identifier: 'x', uses: { max: '', recovery: [] } } })
      const commands = createFieldCommands(async (_, run) => run(), () => ({ items: new Map([['x', item]]) }))
      const info = await commands.itemDraftFields('hero', { itemId: 'x' }, {})
      expect(leaves(info.tree).some((n) => 'onPage' in n)).toBe(false)
    }
  })
})

describe('三处选项', () => {
  it('稀有度取官方表；物品属性按 validProperties 逐个取官方属性名的 label', async () => {
    setupGlobals()
    sheets.weapon = fakeSheet(['system.identifier', 'system.properties.ammunition', 'system.properties.heavy'])
    const item = new FakeItem({ _id: 'item1', name: '剑', type: 'weapon', system: { identifier: 'sword', properties: [] } })
    const commands = createFieldCommands(async (_, run) => run(), () => ({ items: new Map([['item1', item]]) }))
    const info = await commands.itemDraftFields('hero', { itemId: 'item1' }, {})
    expect(leaf(info.tree, 'system.rarities')?.choices?.map((c) => c.value)).toEqual(['common', 'rare', 'legendary'])
    expect(leaf(info.tree, 'system.properties')?.choices?.map((c) => c.value)).toEqual(['ammunition', 'heavy'])
  })

  it('uses.recovery 是登记过的一行一条，周期和方式的选项和动作里同一份官方表', async () => {
    setupGlobals()
    sheets.weapon = fakeSheet(['system.identifier', 'system.uses.recovery.0.period'])
    const item = new FakeItem({ _id: 'item1', name: '戒', type: 'weapon', system: { identifier: 'ring', uses: { max: '3', recovery: [] } } })
    const commands = createFieldCommands(async (_, run) => run(), () => ({ items: new Map([['item1', item]]) }))
    const info = await commands.itemDraftFields('hero', { itemId: 'item1' }, {})
    const recovery = leaf(info.tree, 'system.uses.recovery')
    expect(recovery?.kind).toBe('records')
    const period = recovery?.fields?.find((f) => f.path === 'period')
    const type = recovery?.fields?.find((f) => f.path === 'type')
    expect(period?.choices?.map((c) => c.value)).toEqual(['lr', 'sr', 'recharge'])
    expect(type?.choices?.map((c) => c.value)).toEqual(['recoverAll', 'loseAll', 'formula'])
    const activity = (path: string) => ACTIVITY_OPTIONS.find((r) => r.path.test(path))?.options(path)
    expect(period?.choices?.map((c) => c.value)).toEqual(activity('system.activities.a1.uses.recovery.period')?.map(([v]) => String(v)))
    expect(type?.choices?.map((c) => c.value)).toEqual(activity('system.activities.a1.uses.recovery.type')?.map(([v]) => String(v)))
  })
})
