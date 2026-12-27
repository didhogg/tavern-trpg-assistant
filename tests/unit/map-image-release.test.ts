// 单元 3 · C1：换图、卸载时贴图放掉；没取完的回来后不再塞进去。
import { afterEach, describe, expect, it, vi } from 'vitest'
import { objectImages } from '../../src/ui/map-next/canvas/object-images'

class Pic { static made: Pic[] = []; onload: (() => void) | null = null; src = ''; constructor() { Pic.made.push(this) } }
const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0))

describe('场景贴图的释放', () => {
  afterEach(() => { vi.unstubAllGlobals(); Pic.made = [] })
  it('用不到的放掉，下次要再取；放掉之后才回来的不塞进来', async () => {
    vi.stubGlobal('Image', Pic)
    const resolve = vi.fn(async (src: string) => `blob:${src}`), changed = vi.fn()
    const images = objectImages(resolve, changed)
    images.get('甲'); images.get('乙'); await tick()
    Pic.made[0]!.onload!()
    expect(images.get('甲')).toBe(Pic.made[0])
    images.keep(new Set())
    Pic.made[1]!.onload!() // 乙这时才回来
    expect(changed).toHaveBeenCalledTimes(1)
    expect([images.get('甲'), images.get('乙')]).toEqual([null, null])
    expect(resolve).toHaveBeenCalledTimes(4)
  })
})
