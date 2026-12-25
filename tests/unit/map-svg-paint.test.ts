// 导入的 SVG 图标：写了颜色的照原件，没写颜色的用分类颜色。
import { describe, expect, it } from 'vitest'
import { paintSvg } from '../../src/core/map/svg-paint'

describe('SVG 上色', () => {
  it('写了颜色的不动（属性、style、<style>、渐变、图片都算）', () => {
    for (const body of ['<circle fill="#c00"/><path fill="white"/>', '<path style="stroke: red"/>', '<style>.a{fill:#123}</style><path class="a"/>', '<stop stop-color="#000"/>', '<image href="a.png"/>']) expect(paintSvg(`<svg viewBox="0 0 8 8">${body}</svg>`, '#2a6')).toBeNull()
  })
  it('整份没写颜色：根上写上给的颜色；currentColor 同样', () => {
    expect(paintSvg('<svg viewBox="0 0 8 8"><path d="M0 0"/><path fill="none"/></svg>', '#2a6')).toContain('<svg viewBox="0 0 8 8" color="#2a6" fill="#2a6">')
    expect(paintSvg('<svg><path fill="currentColor"/><circle fill="#fff"/></svg>', '#2a6')).toBe('<svg color="#2a6"><path fill="currentColor"/><circle fill="#fff"/></svg>')
  })
})
