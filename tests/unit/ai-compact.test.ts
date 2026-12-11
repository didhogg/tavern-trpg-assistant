import { describe, expect, it } from 'vitest'
import { compactText } from '../../src/ai/compact'

/** 去累赘写法（P11-2 ③）：只去排版符号，文字一个不少。 */
const letters = (s: string): string => s.replace(/[\s|#*>\-_:]/g, '')

describe('送出前去累赘写法', () => {
  it('表格：去对齐空格与分隔行，表头照留', () => {
    const md = '|  d8 | 性格特点          |\n|:---:|-------------------|\n|  1  | 我的阿谀奉承。    |'
    expect(compactText(md)).toBe('d8 | 性格特点\n1 | 我的阿谀奉承。')
    expect(compactText('| 技能 |  | 加值 |\n|---|---|---|\n| ● 奥秘 | INT | +5 |')).toBe('技能 |  | 加值\n● 奥秘 | INT | +5')
  })

  it('井号、引用号、星号、分隔线、空行去掉；列表横杠、骰子、圆圈留着', () => {
    const md = '>## 暴徒\n>*中型 类人*\n>- **护甲等级** 11 (*皮甲*)\n___\n\n***戏法.*** 第1级时 2d6\n\n- 死亡豁免: 成功 ○○○'
    expect(compactText(md)).toBe('暴徒\n中型 类人\n- 护甲等级 11 (皮甲)\n戏法. 第1级时 2d6\n- 死亡豁免: 成功 ○○○')
  })

  it('文字一个不少（只差符号和空白）', () => {
    const md = '## 法师 Wizard\n\n#### 等级 1: 奥术回想\n\n你学会了…… *第十章* 的规则。\n\n| a | b |\n|---|---|\n| 1 | 2 |'
    expect(letters(compactText(md))).toBe(letters(md))
  })
})
