// 返修 J2：Foundry 自带图标用 Game-icons 代替；只认 icons/svg/。
import { describe, expect, it, vi } from 'vitest'
import { createIconImages } from '../../src/ui/map-next/canvas/icon-images'
import { FOUNDRY_ICON_GENERIC, FOUNDRY_ICON_LOOKALIKE, foundryIconUrl, isFoundryIcon } from '../../src/core/assets/builtin/foundry-icons'
import { loadGameIcons } from '../../src/core/assets/builtin/game-icons'

describe('Foundry 自带图标', () => {
  it('对照表里的每一个都真的在图标包里', async () => {
    const icons = await loadGameIcons()
    expect([...Object.values(FOUNDRY_ICON_LOOKALIKE), FOUNDRY_ICON_GENERIC].filter((n) => !icons.svgOf(n))).toEqual([])
  })
  it('同名、对照、都没有各给一张图；包里的地址和别的目录不认', async () => {
    const got = await Promise.all(['icons/svg/anchor.svg', 'icons/svg/book.svg', 'icons/svg/no-such-thing.svg'].map(foundryIconUrl))
    expect(got.every((u) => u?.startsWith('data:image/svg+xml'))).toBe(true)
    expect(new Set(got).size).toBe(3)
    for (const src of ['modules/a-day/icons/svg/book.svg', 'icons/magic/fire.webp', 'icons/svg/book.png', 'https://x/icons/svg/book.svg']) expect([isFoundryIcon(src), await foundryIconUrl(src)]).toEqual([false, null])
  })
  it('图钉拿它当图标：取的是代替图', async () => {
    const got: string[] = []
    vi.stubGlobal('Image', class { onload = (): void => {}; set src(v: string) { got.push(v); this.onload() } })
    createIconImages(async () => null, () => {}).get({ src: 'icons/svg/book.svg' })
    await vi.waitFor(() => expect(got[0]).toMatch(/^data:image\/svg/))
  })
})
