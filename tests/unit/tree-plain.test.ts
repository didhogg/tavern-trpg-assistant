// 素材分类、选分类、资料库类别共用的行，和素材页拖到分类上的判断。预期照稿 §5.8.4、§5.8.9 手写。
import { describe, expect, it } from 'vitest'
import type { CatalogNode } from '../../src/core/assets/catalog'
import { plainRows } from '../../src/ui/kit/tree/plain'
import { planCards, planCategory } from '../../src/ui/assets/browse/drop-plan'

const n = (id: string, label: string, parent: string | null, kind = 'category'): CatalogNode => ({ id, label, parent, kind, expandable: false, count: 0, writable: true }) as unknown as CatalogNode
const L = [n('u:token', '棋子', null, 'use'), n('u:token/c:a', '生物', 'u:token'), n('u:token/c:b', '龙', 'u:token/c:a'), n('u:token/c:c', '载具', 'u:token'), n('u:token/none', '未分类', 'u:token', 'uncategorized'), n('u:icon', '地图图标', null, 'use'), n('u:icon/c:x', '建筑', 'u:icon')]
const rows = (o: { open?: string[]; query?: string } = {}) => plainRows(L, { id: (x) => x.id, parent: (x) => x.parent, name: (x) => x.label, open: (id, f) => f ?? (o.open ?? []).includes(id), ...(o.query ? { query: o.query } : {}) })
describe('分类 → 行', () => {
  it('收着的不列下面的；没有下一层的没有箭头；路径从最外层起', () => {
    expect(rows().map((r) => [r.name, r.open])).toEqual([['棋子', false], ['地图图标', false]])
    expect(rows({ open: ['u:token', 'u:token/c:a'] }).map((r) => [r.depth, r.path, r.open])).toEqual([[0, '棋子', true], [1, '棋子 › 生物', true], [2, '棋子 › 生物 › 龙', undefined], [1, '棋子 › 载具', undefined], [1, '棋子 › 未分类', undefined], [0, '地图图标', false]])
  })
  it('搜索：搜到的和上级；搜到的那行自己先收着', () => { expect(rows({ query: '龙' }).map((r) => [r.name, !!r.dim])).toEqual([['棋子', true], ['生物', true], ['龙', false]]); expect(rows({ query: '生物' }).map((r) => [r.name, r.open])).toEqual([['棋子', true], ['生物', false]]) })
  it('上级没了、绕成一圈的不死循环', () => { expect(plainRows([n('p', '甲', '没有'), n('q', '乙', 'p')], { id: (x) => x.id, parent: (x) => x.parent, name: (x) => x.label, open: () => true }).map((r) => r.name)).toEqual(['甲', '乙']) })
})
describe('拖到分类上', () => {
  const byId = new Map(L.map((x) => [x.id, x])), c = { byName: false, searching: false, byId }, at = (id: string): CatalogNode => byId.get(id)!, a = at('u:token/c:a'), b = at('u:token/c:b'), v = at('u:token/c:c')
  it('素材：分类、未分类、用途都行', () => { expect(planCards(a)).toEqual({ ok: true, into: true, hint: '放进「生物」' }); expect(planCards(at('u:token/none')).ok).toBe(true); expect(planCards(n('unset', '未定用途', null, 'unset')).ok).toBe(false) })
  it('分类：排先后、放进去、放到最外层；不能换用途、不能放进自己里面', () => {
    expect(planCategory(c, v, a, 'before')).toEqual({ ok: true, hint: '放在「生物」之前' }); expect(planCategory(c, v, a, 'into')).toEqual({ ok: true, into: true, hint: '放进「生物」里面' }); expect(planCategory(c, b, at('u:token'), 'before')).toEqual({ ok: true, into: true, hint: '放到「棋子」的最外层' })
    expect(planCategory(c, a, b, 'into')).toEqual({ ok: false, why: '不能放进自己里面' }); expect(planCategory(c, a, at('u:icon/c:x'), 'into')).toEqual({ ok: false, why: '分类不能换用途' }); expect(planCategory(c, b, a, 'into')).toMatchObject({ ok: false, soft: true })
  })
  it('按名称、搜索时：不能排先后，能放进去', () => { expect(planCategory({ ...c, byName: true }, v, a, 'after')).toMatchObject({ ok: false, why: '按名称排列中，只能放进去' }); expect(planCategory({ ...c, searching: true }, v, a, 'after')).toMatchObject({ ok: false }); expect(planCategory({ ...c, searching: true }, v, a, 'into').ok).toBe(true) })
})
