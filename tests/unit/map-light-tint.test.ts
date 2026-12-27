import { expect, it } from 'vitest'
import { hasTint } from '../../src/core/map/scene-lighting'
import type { EngineLight } from '../../src/core/map/vendor/atlas-lighting/app/pixi/lighting/engine/types'

const light = (more: Partial<EngineLight> = {}): EngineLight => ({ key: 'l', x: 0, y: 0, bright: 100, dim: 200, flame: 10, color: [1, 0.5, 0.2], intensity: 1, animation: 'none', ...more })

it('有带颜色的灯才叠颜色层；流畅档、没有光影层、只有白灯或黑暗光源都不叠', () => {
  expect(hasTint('balanced', [light()])).toBe(true)
  expect(hasTint('high', [light({ color: [1, 1, 1] }), light()])).toBe(true)
  expect(hasTint('saver', [light()])).toBe(false) // 流畅档
  expect(hasTint('balanced', null)).toBe(false) // 关了 ◐、画不出光影：没有光影层
  expect(hasTint('balanced', [light({ color: [1, 1, 1] })])).toBe(false) // 白灯
  expect(hasTint('balanced', [light({ darkness: true }), light({ intensity: 0 }), light({ bright: 0, dim: 0 })])).toBe(false) // 不发光的
})
