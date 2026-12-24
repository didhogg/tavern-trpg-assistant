import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useModalStore, type ModalPage } from '../../src/stores/modal'

const page = (key: string, extra: Partial<ModalPage> = {}): ModalPage => ({ key, title: key, component: {}, ...extra })

describe('弹窗页面栈', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('弹窗内前进是入栈，返回是出栈，始终只有一个弹窗', () => {
    const modal = useModalStore()
    modal.open(page('a'))
    modal.push(page('b'))
    modal.push(page('c'))
    expect(modal.depth).toBe(3)
    modal.pop()
    expect(modal.top?.key).toBe('b')
    expect(modal.isOpen).toBe(true)
  })

  it('弹窗开着时再 open = 在弹窗里前进一页（驾驶员 11-25：弹窗上再弹只在当前弹窗里换页）', () => {
    const modal = useModalStore()
    modal.open(page('a'))
    modal.push(page('b'))
    modal.open(page('c'))
    expect(modal.stack.map((p) => p.key)).toEqual(['a', 'b', 'c'])
  })

  it('openApp（存档、开局向导）总是另起，先关旧的、不叠加，哪一页都显示', async () => {
    const modal = useModalStore()
    const ui = (await import('../../src/stores/ui')).useUiStore()
    const left = vi.fn()
    modal.open(page('a', { onLeave: left }))
    modal.push(page('b'))
    modal.openApp(page('saves'))
    expect(modal.stack.map((p) => p.key)).toEqual(['saves'])
    expect(left).toHaveBeenCalledOnce()
    ui.page = ui.page === 'home' ? 'library' : 'home'
    expect(modal.visible).toBe(true)
  })

  it('弹窗属于打开它的页：切到别的页藏起来、状态不变；在别的页 open 才换成新弹窗', async () => {
    const modal = useModalStore()
    const ui = (await import('../../src/stores/ui')).useUiStore()
    ui.page = 'people'
    modal.open(page('a'))
    modal.push(page('b'))
    ui.page = 'library'
    expect(modal.visible).toBe(false)
    expect(modal.depth).toBe(2)
    ui.page = 'people'
    expect(modal.visible).toBe(true)
    ui.page = 'library'
    modal.open(page('c'))
    expect(modal.stack.map((p) => p.key)).toEqual(['c'])
  })

  it('done：翻进来的页做完回上一页，第一页做完就关掉', () => {
    const modal = useModalStore()
    modal.open(page('a'))
    modal.push(page('b'))
    modal.done()
    expect(modal.top?.key).toBe('a')
    modal.done()
    expect(modal.isOpen).toBe(false)
  })

  it('没有弹窗时 push 等同于 open', () => {
    const modal = useModalStore()
    modal.push(page('a'))
    expect(modal.stack.map((p) => p.key)).toEqual(['a'])
  })

  it('Esc 逐页返回，到第一页再关闭', () => {
    const modal = useModalStore()
    modal.open(page('a'))
    modal.push(page('b'))
    modal.escape()
    expect(modal.depth).toBe(1)
    modal.escape()
    expect(modal.isOpen).toBe(false)
  })

  it('关闭前经过栈底页的 guard；guard 返回 false 时不关闭', () => {
    const modal = useModalStore()
    const guard = vi.fn(() => false)
    modal.open(page('wizard', { guard }))
    modal.requestClose()
    expect(guard).toHaveBeenCalledOnce()
    expect(modal.isOpen).toBe(true)
    modal.close(true)
    expect(modal.isOpen).toBe(false)
  })

  it('确认页上的 ✕ 等同于取消（返回），不触发栈底页的 guard', () => {
    const modal = useModalStore()
    const guard = vi.fn(() => false)
    modal.open(page('wizard', { guard }))
    modal.push(page('confirm:1'))
    modal.requestClose()
    expect(modal.top?.key).toBe('wizard')
    expect(guard).not.toHaveBeenCalled()
  })

  it('页面离开栈时依次通知，后进的先通知', () => {
    const modal = useModalStore()
    const order: string[] = []
    modal.open(page('a', { onLeave: () => order.push('a') }))
    modal.push(page('b', { onLeave: () => order.push('b') }))
    modal.close(true)
    expect(order).toEqual(['b', 'a'])
  })

  it('回到栈底页', () => {
    const modal = useModalStore()
    modal.open(page('a'))
    modal.push(page('b'))
    modal.push(page('c'))
    modal.popToRoot()
    expect(modal.stack.map((p) => p.key)).toEqual(['a'])
  })
})

describe('收在一边（去地图页上挑，稿 §5.5.6、§5.5.8）', () => {
  beforeEach(() => setActivePinia(createPinia()))
  const both = async () => ({ modal: useModalStore(), ui: (await import('../../src/stores/ui')).useUiStore() })

  it('收下去的那层原样回来；收着的时候开关别的窗口，动的都是上面那层', async () => {
    const { modal, ui } = await both(), left = vi.fn(); ui.page = 'people'
    modal.open(page('note', { onLeave: left })); modal.push(page('card')); modal.shelve(); ui.go('map')
    expect(modal.isOpen).toBe(false); expect(modal.kept).toBe('people'); expect(modal.layers).toHaveLength(2)
    modal.open(page('settings')); expect(modal.stack.map((p) => p.key)).toEqual(['settings']); modal.close(true); expect(left).not.toHaveBeenCalled()
    modal.unshelve(); expect(modal.stack.map((p) => p.key)).toEqual(['note', 'card']); expect(ui.page).toBe('people'); expect(modal.visible).toBe(true); expect(modal.kept).toBeNull()
  })
  it('上面还开着的窗口一起关；自己去了别的页的不拉回来，收着的还在它原来那一页', async () => {
    const { modal, ui } = await both(), left = vi.fn(); ui.page = 'people'
    modal.open(page('note')); modal.shelve(); ui.go('map'); modal.open(page('settings', { onLeave: left })); ui.go('library'); modal.unshelve(false)
    expect(left).toHaveBeenCalledOnce(); expect(ui.page).toBe('library'); expect(modal.visible).toBe(false); ui.go('people'); expect(modal.visible).toBe(true); expect(modal.top?.key).toBe('note')
  })
  it('没收过就叫回来：什么都不动', async () => { const { modal } = await both(); modal.open(page('a')); modal.unshelve(); expect(modal.top?.key).toBe('a') })
})

describe('没保存就离开，不管从哪走都先问', () => {
  beforeEach(() => setActivePinia(createPinia()))
  const setup = async () => {
    const modal = useModalStore(), ui = (await import('../../src/stores/ui')).useUiStore(), { askConfirm } = await import('../../src/ui/kit/confirm'); ui.page = 'people'
    let dirty = true; const left = vi.fn(), asks = vi.fn()
    /** 一张改了没保存的卡：照物品卡那样问。 */
    const canLeave = (again: () => void): boolean => { if (!dirty) return true; asks(); void askConfirm({ title: '还没保存', message: '', confirmLabel: '不要了' }).then((ok) => { if (ok) { dirty = false; again() } }); return false }
    modal.open(page('card', { canLeave, onLeave: left }))
    const answer = async (ok: boolean): Promise<void> => { const top = modal.top!; expect(top.key).toMatch(/^confirm:/); (top.props as { onAnswer: (v: boolean) => void }).onAnswer(ok); await Promise.resolve(); await Promise.resolve(); await Promise.resolve() }
    return { modal, ui, left, asks, answer, clean: () => { dirty = false } }
  }
  const keys = (m: ReturnType<typeof useModalStore>): string[] => m.stack.map((p) => p.key)

  it('上面压着的页强行关窗：下面那张先问；回去 = 作罢、两页都在；不要了 = 接着去', async () => {
    const t = await setup(), then = vi.fn(); t.modal.push(page('note')); t.modal.closeThen(then, true); expect(then).not.toHaveBeenCalled(); await t.answer(false); expect(keys(t.modal)).toEqual(['card', 'note']); expect(then).not.toHaveBeenCalled(); expect(t.left).not.toHaveBeenCalled()
    t.modal.closeThen(then, true); await t.answer(true); expect(then).toHaveBeenCalledOnce(); expect(t.modal.isOpen).toBe(false); expect(t.left).toHaveBeenCalledOnce()
  })
  it('直接 close(true)：没关成交回 false，选了不要了才真关', async () => { const t = await setup(); t.modal.push(page('note')); expect(t.modal.close(true)).toBe(false); await t.answer(true); expect(t.modal.isOpen).toBe(false) })
  it('藏在别的页上时另开窗口：先回那一页去问，这次不开；回去 = 卡片还在；不要了 = 回到刚才那页开新的', async () => {
    const t = await setup(); t.ui.page = 'map'; t.modal.open(page('new')); expect(t.ui.page).toBe('people'); await t.answer(false); expect([t.ui.page, ...keys(t.modal)]).toEqual(['people', 'card'])
    t.ui.page = 'map'; t.modal.open(page('new')); await t.answer(true); expect([t.ui.page, ...keys(t.modal)]).toEqual(['map', 'new']); expect(t.modal.visible).toBe(true); expect(t.left).toHaveBeenCalledOnce()
  })
  it('‹ 返回也问，不要了只退这一页', async () => { const t = await setup(); t.modal.pop(); await t.answer(true); expect(t.modal.isOpen).toBe(false) })
  it('没有没保存的：一次不问，走法和以前一样；最上面自己做完了不问它自己', async () => {
    const t = await setup(); t.clean(); t.ui.page = 'map'; t.modal.open(page('new')); expect([t.ui.page, ...keys(t.modal)]).toEqual(['map', 'new']); const own = vi.fn(() => false); t.modal.push(page('done', { canLeave: own })); expect(t.modal.close(true)).toBe(true); expect([own, t.asks].map((f) => f.mock.calls.length)).toEqual([0, 0])
  })
})
