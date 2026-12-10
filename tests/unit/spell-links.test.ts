import { describe, expect, it } from 'vitest'
import { brokenSpellLinks, relinkFromImport } from '../../src/rules/kernel/spell-links'

const pl = (hash: string, extra: Record<string, unknown> = {}) => ({ plutonium: { page: 'p', source: 'MM', hash, ...extra } })
const cast = (uuid: string) => ({ type: 'cast', spell: { uuid } })

// 存档里的怪物：编号是存档给的，链接还指向当初导入时的人物 / 物品编号
function savedMonster() {
  return {
    _id: 'kernel01',
    items: [
      { _id: 'saveFly', name: 'Fly', flags: pl('fly_phb') },
      { _id: 'saveHand', name: 'Mage Hand', flags: pl('mage%20hand_phb') },
      { _id: 'saveCast', name: 'Innate Spellcasting', flags: pl('innate_mm'), system: { activities: {
        dnd5eactivity000: cast('Actor.oldImport.Item.oldHand'),
        dnd5eactivity001: cast('Actor.oldImport.Item.oldFly'),
      } } },
    ],
  }
}

// 重新导入作者条目：编号全新，但出处与活动编号不变
function reimported() {
  return {
    _id: 'newImport',
    items: [
      { _id: 'newCast', name: 'Innate Spellcasting', flags: pl('innate_mm'), system: { activities: {
        dnd5eactivity000: cast('Actor.newImport.Item.newHand'),
        dnd5eactivity001: cast('Actor.newImport.Item.newFly'),
      } } },
      { _id: 'newFly', name: 'Fly', flags: pl('fly_phb') },
      { _id: 'newHand', name: 'Mage Hand', flags: pl('mage%20hand_phb') },
    ],
  }
}

const links = (doc: ReturnType<typeof savedMonster>) => Object.values(doc.items[2]!.system!.activities).map((a) => a.spell.uuid)

describe('读档修怪物施法链接（P7-11 根 11）', () => {
  it('按作者出处 + 活动编号对回本人物的法术，不按名字和顺序', () => {
    const doc = savedMonster()
    expect(brokenSpellLinks(doc, 'kernel01')).toBe(2)
    expect(relinkFromImport(doc, 'kernel01', reimported())).toBe(2)
    expect(links(doc)).toEqual(['Actor.kernel01.Item.saveHand', 'Actor.kernel01.Item.saveFly'])
    expect(brokenSpellLinks(doc, 'kernel01')).toBe(0)
  })

  it('好的链接不动；出处重复的不猜', () => {
    const doc = savedMonster()
    doc.items[2]!.system!.activities.dnd5eactivity001 = cast('Actor.kernel01.Item.saveFly')
    doc.items.push({ _id: 'saveHand2', name: 'Mage Hand', flags: pl('mage%20hand_phb') })
    expect(brokenSpellLinks(doc, 'kernel01')).toBe(1)
    expect(relinkFromImport(doc, 'kernel01', reimported())).toBe(0)
    expect(links(doc)).toEqual(['Actor.oldImport.Item.oldHand', 'Actor.kernel01.Item.saveFly'])
  })
})
