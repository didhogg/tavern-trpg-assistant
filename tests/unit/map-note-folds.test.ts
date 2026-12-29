// 右栏【笔记】卡片的展开收起（支线 BUG-2）。
import { describe, expect, it } from 'vitest'
import { foldKey, noteOpen, type NoteFolds } from '../../src/core/map/note-pane'

describe('笔记卡片展开收起', () => {
  it('没动过：全知展开第一篇，别的收起；限知全收起', () => {
    expect([noteOpen({}, false, 'a', true), noteOpen({}, false, 'b', false), noteOpen({}, true, 'a', true), noteOpen({}, true, 'b', false)]).toEqual([true, false, false, false])
  })
  it('动过的照记的来，全知限知各记各的；“收起第一篇”和“限知里展开过”都记得住', () => {
    const folds: NoteFolds = { [foldKey(false, 'a')]: false, [foldKey(true, 'b')]: true }
    expect([noteOpen(folds, false, 'a', true), noteOpen(folds, true, 'a', true), noteOpen(folds, true, 'b', false), noteOpen(folds, false, 'b', false)]).toEqual([false, false, true, false])
  })
})
