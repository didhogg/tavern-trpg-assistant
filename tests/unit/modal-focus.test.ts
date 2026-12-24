// 叠着开的窗口，光标归谁：新开的一页自己放好的不许抢；‹ 不是一打开就选中的那个。
import { expect, it } from 'vitest'
import { backTo, focusOf, strayed } from '../../src/ui/kit/modal-focus'

type El = { name: string; contains: (x: unknown) => boolean; querySelector: (s: string) => El | null }
const leaf = (name: string): El => ({ name, contains: () => false, querySelector: () => null })
function card(auto: boolean) {
  const back = leaf('‹'), title = leaf('标题'), page: El = { name: '页', contains: (x) => x === back || x === title || x === page, querySelector: (s) => (s === '[data-autofocus]' ? (auto ? title : null) : back) }
  return { back, title, page, card: { name: '弹窗', contains: () => true, querySelector: () => page } as El }
}
const at = (c: El, active: unknown): string | null => (focusOf(c as never, active as never) as unknown as El | null)?.name ?? null
it('这一页自己已经把光标放好了：不动', () => { const c = card(false); expect(at(c.card, c.title)).toBeNull(); expect(at(card(true).card, null)).toBe('标题') })
it('光标还在别处：先给标了记号的，没有就第一个能用的；一页都没有给弹窗', () => { const c = card(true), n = card(false); expect(at(c.card, leaf('底下窗口的按钮'))).toBe('标题'); expect(at(n.card, leaf('外面'))).toBe('‹'); expect(at(leaf('弹窗'), null)).toBe('弹窗') })
const live = (name: string, on = true) => ({ ...leaf(name), isConnected: on, getClientRects: () => (on ? [1] : []) })
it('收起来又看得见：回到收起来以前那一格；那一格没了落在弹窗里；已经在里面的不动', () => {
  const c = card(false), go = (last: unknown, active: unknown): string | null => (backTo(c.card as never, last as never, active as never) as unknown as El | null)?.name ?? null
  c.card.contains = (x) => x === c.title || x === c.back
  expect(go(live('名字格'), leaf('左边导航'))).toBe('名字格'); expect(go(live('名字格', false), leaf('左边导航'))).toBe('‹'); expect(go(null, null)).toBe('‹'); expect(go(live('名字格'), c.title)).toBeNull()
})
it('按钮点完自己没了，光标哪儿都不在：收回来；用户自己点到外面的、还在别处的、窗口收着的，都不拽', () => {
  const s = { shown: true, left: false, last: { isConnected: false }, active: null }
  expect(strayed(s)).toBe(true); expect(strayed({ ...s, left: true })).toBe(false); expect(strayed({ ...s, active: leaf('菜单') as never })).toBe(false); expect(strayed({ ...s, shown: false })).toBe(false); expect(strayed({ ...s, last: { isConnected: true } })).toBe(false)
})
