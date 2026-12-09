import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clampTrayRect, defaultTrayRect, isTrayCompact, isTrayWide, loadTrayPrefs, saveTrayPrefs, snapTrayRect, TRAY_MIN_H, TRAY_MIN_W, TRAY_PREF_KEY,
} from '../../src/ui/shell/useTrayWindow'

function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() { return data.size },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => void data.set(k, v),
  }
}

describe('骰盘窗口位置、缩放与贴边逻辑', () => {
  beforeEach(() => vi.stubGlobal('localStorage', memoryStorage()))
  afterEach(() => vi.unstubAllGlobals())

  it('默认尺寸为 360px 宽且在可视区内', () => {
    const r = defaultTrayRect(1280, 900)
    expect(r.w).toBe(360)
    expect(r.x).toBeGreaterThanOrEqual(0)
    expect(r.y).toBeGreaterThanOrEqual(0)
    expect(r.x + r.w).toBeLessThanOrEqual(1280)
    expect(r.y + r.h).toBeLessThanOrEqual(900)
  })

  it('缩放受最小宽高和视口边界限制', () => {
    const small = clampTrayRect({ x: -30, y: 1200, w: 120, h: 100 }, 1000, 700)
    expect(small.w).toBe(TRAY_MIN_W)
    expect(small.h).toBe(TRAY_MIN_H)
    expect(small.x).toBe(0)
    expect(small.y + small.h).toBeLessThanOrEqual(700)
  })

  it('靠近左右边缘时吸附停靠，换屏时维持停靠边', () => {
    const left = snapTrayRect({ x: 14, y: 80, w: 360, h: 500 }, 1280, 900)
    expect(left.dock).toBe('left')
    expect(left.rect.x).toBe(0)

    const right = snapTrayRect({ x: 908, y: 80, w: 360, h: 500 }, 1280, 900)
    expect(right.dock).toBe('right')
    expect(right.rect.x).toBe(1280 - 360)

    const resized = clampTrayRect(right.rect, 900, 700, 'right')
    expect(resized.x).toBe(900 - 360)
  })

  it('窄屏与极矮窗口进入贴底抽屉模式，桌面宽窗（≥680）启用双栏', () => {
    expect(isTrayCompact(390, 844)).toBe(true)
    expect(isTrayCompact(1024, 460)).toBe(true)
    expect(isTrayCompact(900, 700)).toBe(false)
    expect(isTrayWide(700, 1280, 900, false)).toBe(true)
    expect(isTrayWide(360, 1280, 900, false)).toBe(false)
    expect(isTrayWide(700, 1280, 900, true)).toBe(false)
  })

  it('偏好读写独立于 trpg-assistant:dice，损坏时回到默认', () => {
    saveTrayPrefs({ rect: { x: 0, y: 40, w: 660, h: 520 }, dock: 'left', drawer: 'full', animate: false })
    expect(localStorage.getItem('trpg-assistant:dice')).toBeNull()
    const loaded = loadTrayPrefs(1280, 900)
    expect(loaded.dock).toBe('left')
    expect(loaded.drawer).toBe('full')
    expect(loaded.animate).toBe(false)
    expect(loaded.rect.w).toBe(660)

    localStorage.setItem(TRAY_PREF_KEY, '{坏数据')
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const fallback = loadTrayPrefs(1280, 900)
    expect(fallback.rect.w).toBe(360)
  })
})
