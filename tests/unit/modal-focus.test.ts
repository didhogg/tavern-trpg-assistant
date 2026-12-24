// 叠着开的窗口，光标归谁：新开的一页自己放好的不许抢；‹ 不是一打开就选中的那个。
import { expect, it } from 'vitest'
import { focusOf } from '../../src/ui/kit/modal-focus'

type El = { name: string; contains: (x: unknown) => boolean; querySelector: (s: string) => El | null }
const leaf = (name: string): El => ({ name, contains: () => false, querySelector: () => null })
function card(auto: boolean) {
  const back = leaf('‹'), title = leaf('标题'), page: El = { name: '页', contains: (x) => x === back || x === title || x === page, querySelector: (s) => (s === '[data-autofocus]' ? (auto ? title : null) : back) }
  return { back, title, page, card: { name: '弹窗', contains: () => true, querySelector: () => page } as El }
}
const at = (c: El, active: unknown): string | null => (focusOf(c as never, active as never) as unknown as El | null)?.name ?? null
it('这一页自己已经把光标放好了：不动', () => { const c = card(false); expect(at(c.card, c.title)).toBeNull(); expect(at(card(true).card, null)).toBe('标题') })
it('光标还在别处：先给标了记号的，没有就第一个能用的；一页都没有给弹窗', () => { const c = card(true), n = card(false); expect(at(c.card, leaf('底下窗口的按钮'))).toBe('标题'); expect(at(n.card, leaf('外面'))).toBe('‹'); expect(at(leaf('弹窗'), null)).toBe('弹窗') })
