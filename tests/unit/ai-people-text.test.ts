import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { aiSheetPlan, noteText, personBlocks, rosterListText } from '../../src/ai/people-text'
import type { RosterRow } from '../../src/rules/kernel/people-roster'
import { systemSpec } from '../../src/rules/system-modules'

const zones = systemSpec('dnd5e')!.ai!.people!
const LABELS: Record<string, string> = { 'GGSE.Combat': '战斗', 'GGSE.Abilities': '属性', 'GGSE.Spells': '法术', 'GGSE.Biography': '传记', 'GGSE.Inventory': '物品' }
const g = globalThis as Record<string, unknown>
let before: unknown
beforeAll(() => { before = g.game; g.game = { i18n: { has: (k: string) => k in LABELS, localize: (k: string) => LABELS[k] ?? k } } })
afterAll(() => { g.game = before })

describe('人物导出切块（作者 GG Sheet Export 的 ## 小标题）', () => {
  it('按小标题的语言键认块；不认识的小标题并进上一块不丢字；去掉署名尾巴', async () => {
    const { splitSections } = await import('../../src/rules/kernel/frame/commands-ai')
    const md = '# 盖尔\n> 人类 · 法师 3\n\n## 战斗\n- **AC:** 19\n\n## 属性\n| 力量 |\n\n## 新小节\n多出来的\n\n## 法术\n### 1 环\n\n---\n*Exported with GG · 2026*\n'
    const out = splitSections(md, ['GGSE.Combat', 'GGSE.Abilities', 'GGSE.Spells'])
    expect(out.head).toBe('# 盖尔\n> 人类 · 法师 3')
    expect(out.sections.map((s) => s.key)).toEqual(['GGSE.Combat', 'GGSE.Abilities', 'GGSE.Spells'])
    expect(out.sections[1].text).toContain('多出来的')
    expect(out.unknown).toEqual(['新小节'])
    expect(out.sections[2].text).not.toContain('Exported')
  })
})

describe('分块（体系登记 ai.people）', () => {
  it('导出参数：小标题键全部列出，页头并进核心数值，背景并进背景块', () => {
    const plan = aiSheetPlan(zones)
    expect(plan.keys).toEqual(zones.flatMap((z) => (z.sheet ? [z.sheet] : [])))
    expect(plan.head).toBe(zones.find((z) => z.id === 'core')!.sheet)
    expect(plan.bio).toBe(zones.find((z) => z.bio)!.sheet)
    expect(plan.status).toBe('status')
  })

  it('导出 → 各块：页头在核心数值最前；空的不出；当前状况、笔记各自成块；标题带人名和块名', () => {
    const plan = aiSheetPlan(zones)
    const blocks = personBlocks({
      name: '盖尔', head: '# 盖尔\n> 人类 · 法师 3', unknown: [],
      sections: [{ key: plan.head, text: '## 战斗\n- AC 19' }, { key: 'GGSE.Spells', text: '## 法术\n1 环 2/4' }, { key: 'status', text: '- **状态:** 目盲' }],
    }, zones, { journal: [{ title: '约定', text: '月圆前带回银钥匙' }, { title: '', text: '' }] })
    expect(blocks.map((b) => b.zone)).toEqual(['core', 'spells', 'status', 'note'])
    expect(blocks[0].text.startsWith('# 盖尔')).toBe(true)
    expect(blocks[0].title).toBe('【人物·盖尔·核心数值】')
    expect(blocks[3].text).toBe('### 约定\n月圆前带回银钥匙')
  })

  it('笔记：没有就是空', () => {
    expect(noteText(undefined)).toBe('')
    expect(noteText({ journal: 'bad' })).toBe('')
  })
})

describe('分类名单', () => {
  const row = (p: Partial<RosterRow>): RosterRow => ({ id: 'x', name: 'x', img: null, type: 'character', loaded: true, adjustments: {}, category: 'party', classes: [], race: null, background: null, kind: [], level: null, cr: null, xp: null, hp: null, hd: null, ac: null, init: null, inspiration: false, exhaustion: 0, passivePerception: null, passiveInsight: null, passiveInvestigation: null, speed: null, spellDc: null, spellSlots: [], death: null, conditions: [], effects: [], missing: [], ...p })
  it('玩家角色写职业等级，怪物写体型类型和挑战等级；回收站的人不算；没人 = 没有这块', () => {
    const rows = [
      row({ id: 'a', name: '盖尔', classes: [{ name: '法师', levels: 3, subclass: '塑能学派' }] }),
      row({ id: 'b', name: '阿斯塔', classes: [{ name: '游荡者', levels: 2, subclass: null }, { name: '战士', levels: 1, subclass: null }] }),
      row({ id: 'c', name: '旧人', adjustments: { trashed: true } }),
      row({ id: 'm', name: '凝视者眼魔', type: 'npc', category: 'enemy', kind: ['微型', '异怪'], cr: 0.5 }),
    ]
    expect(rosterListText('party', rows)).toMatchObject({ title: '【队伍名单】', text: '盖尔（法师（塑能学派） 3）、阿斯塔（游荡者 2 / 战士 1）' })
    expect(rosterListText('enemy', rows)?.text).toBe('凝视者眼魔（微型 异怪 · CR 0.5）')
    expect(rosterListText('npc', rows)).toBeNull()
  })
})
