// P7-8 ⑤：窗口停在库页时，内核开机先等书架、后台装人先等离开库页；不在库页不等。
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { describe, expect, it } from 'vitest'
import { leaveLibraryFirst, shelfFirst } from '../../src/stores/library-first'
import { useLibViewStore } from '../../src/stores/libview'
import { useUiStore } from '../../src/stores/ui'

const settled = async (p: Promise<void>): Promise<boolean> => {
  let done = false
  void p.then(() => { done = true })
  for (let i = 0; i < 5; i++) await nextTick()
  await new Promise((r) => setTimeout(r, 40))
  return done
}

describe('库页优先', () => {
  it('窗口关着或不在库页：两样都不等', async () => {
    setActivePinia(createPinia())
    const ui = useUiStore()
    ui.windowOpen = false; ui.go('library')
    expect(await settled(shelfFirst())).toBe(true)
    expect(await settled(leaveLibraryFirst())).toBe(true)
    ui.windowOpen = true; ui.go('people')
    expect(await settled(leaveLibraryFirst())).toBe(true)
  })

  it('停在库页：内核开机等到书架读完', async () => {
    setActivePinia(createPinia())
    const ui = useUiStore(); const lib = useLibViewStore()
    ui.windowOpen = true; ui.go('library')
    lib.loading = true
    const wait = shelfFirst()
    expect(await settled(wait)).toBe(false)
    lib.shelf = { books: [] } as never
    lib.loading = false
    expect(await settled(wait)).toBe(true)
  })

  it('停在库页：装人等到离开库页', async () => {
    setActivePinia(createPinia())
    const ui = useUiStore()
    ui.windowOpen = true; ui.go('library')
    const wait = leaveLibraryFirst()
    expect(await settled(wait)).toBe(false)
    ui.go('people')
    expect(await settled(wait)).toBe(true)
  })
})
