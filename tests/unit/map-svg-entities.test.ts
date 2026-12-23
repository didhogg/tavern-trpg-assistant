// P8-5B2：SVG 实体的纯判断部分（core/map/svg-entities.ts）：哪些元素算实体、名字怎么取。量外框和命中要浏览器的几何接口，在 e2e（真实 SVG）里验。
import { describe, expect, it } from 'vitest'
import { viewTransform, hasIdentityOf, insideNotRendered, isEntityTag, isLayerGroup, labelOf } from '../../src/core/map/svg-entities'

describe('哪些元素算实体', () => {
  it('图形元素和文字、分组算；defs / clipPath / mask / filter / symbol 里的不算', () => {
    for (const t of ['path', 'use', 'circle', 'rect', 'polygon', 'polyline', 'line', 'ellipse', 'image', 'text', 'g', 'PATH']) expect(isEntityTag(t)).toBe(true)
    for (const t of ['defs', 'clipPath', 'filter', 'title', 'linearGradient', 'script', 'foreignObject']) expect(isEntityTag(t)).toBe(false)
    expect(insideNotRendered(['svg', 'defs', 'g'])).toBe(true)
    expect(insideNotRendered(['svg', 'g'])).toBe(false)
  })
})
describe('作者的图层不是图上的东西', () => {
  const attrs = (a: Record<string, string>) => (k: string): string | null => a[k] ?? null
  it('只认 Inkscape 自己的图层写法，不看名字；普通分组写了名字照样算', () => {
    expect(isLayerGroup('g', attrs({ 'inkscape:groupmode': 'layer', 'inkscape:label': '随便什么名字' }))).toBe(true)
    expect(isLayerGroup('g', attrs({ 'inkscape:label': 'Layer 1' }))).toBe(false)
    expect(isLayerGroup('path', attrs({ 'inkscape:groupmode': 'layer' }))).toBe(false)
  })
})
describe('名字', () => {
  it('文字内容 > data-name > name / title > id；多余空白合成一个空格', () => {
    expect(labelOf('burgLabel5', '  Fort\n  Wyrm ', {})).toBe('Fort Wyrm')
    expect(labelOf('route3', undefined, { 'data-name': '北路', name: 'x' })).toBe('北路')
    expect(labelOf('river9', undefined, { name: '黑水河' })).toBe('黑水河')
    expect(labelOf('burg12', undefined, {})).toBe('burg12')
    expect(labelOf('#text-0', '   ', {})).toBe('#text-0')
  })
})

describe('有身份才算（光有 id 的装饰不是地图对象）', () => {
  it('id + title / aria-label / name / data-* 算；只有 id、没有 id 的不算', () => {
    expect(hasIdentityOf('a', null, ['id', 'data-id'])).toBe(true)
    expect(hasIdentityOf('a', '北门', ['id'])).toBe(true)
    expect(hasIdentityOf('a', null, ['id', 'aria-label'])).toBe(true)
    expect(hasIdentityOf('a', null, ['id', 'name'])).toBe(true)
    expect(hasIdentityOf('layer12', '  ', ['id', 'd'])).toBe(false)
    expect(hasIdentityOf(null, null, ['data-id'])).toBe(false)
  })
})

describe('viewBox → 场景像素（preserveAspectRatio，SVG 规范）', () => {
  const vb = { x: 100, y: 50, width: 400, height: 200 }
  it('默认 xMidYMid meet：等比缩放、居中留白（800×600 场景：缩放 2，上下各留 100）', () => {
    const v = viewTransform(vb, null, { width: 800, height: 600 })
    expect([v.sx, v.sy]).toEqual([2, 2])
    // viewBox 左上角 (100, 50) → 场景 (0, 100)；右下 (500, 250) → (800, 500)
    expect([100 * v.sx + v.tx, 50 * v.sy + v.ty]).toEqual([0, 100]); expect([500 * v.sx + v.tx, 250 * v.sy + v.ty]).toEqual([800, 500])
  })
  it('slice 铺满裁边、none 拉伸、xMinYMin 靠左上', () => {
    expect(viewTransform(vb, 'xMidYMid slice', { width: 800, height: 600 })).toMatchObject({ sx: 3, sy: 3 })
    expect(viewTransform(vb, 'none', { width: 800, height: 600 })).toMatchObject({ sx: 2, sy: 3, tx: -200, ty: -150 })
    const v = viewTransform(vb, 'xMinYMin meet', { width: 800, height: 600 })
    expect([100 * v.sx + v.tx, 50 * v.sy + v.ty]).toEqual([0, 0])
  })
  it('没有 viewBox：原样', () => { expect(viewTransform(null, null, { width: 10, height: 10 })).toEqual({ sx: 1, sy: 1, tx: 0, ty: 0 }) })
})
