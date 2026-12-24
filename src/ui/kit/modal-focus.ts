// 弹窗换到新的一页，光标放在哪：这一页自己已经放好的不动；没放的，先找标了 data-autofocus 的，再找第一个能用的，都没有就放在弹窗上。
//   不动这一条是要紧的：笔记窗口叠在别的窗口上时第一个能用的是 ‹，抢过去以后打的标题没处去，按回车等于退回，字会打进底下那个窗口。
export const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
/** null = 光标已经在这一页里，不挪。 */
export function focusOf(card: HTMLElement | null, active: Element | null): HTMLElement | null {
  const page = card?.querySelector<HTMLElement>('.trpg-modal__page:not(.is-under)') ?? null
  if (page && active && active !== page && page.contains(active)) return null
  return page?.querySelector<HTMLElement>('[data-autofocus]') ?? page?.querySelector<HTMLElement>(FOCUSABLE) ?? card
}
/** 光标原来在窗口里，那个元素自己没了（按钮点完就收起来），光标掉在了哪儿都不是的地方：该收回窗口，不然 Esc、Tab 没人听。用户自己点到外面去的（left）不拽。 */
export const strayed = (s: { shown: boolean; left: boolean; last: Pick<HTMLElement, 'isConnected'> | null; active: Element | null }): boolean => s.shown && !s.left && !!s.last && !s.last.isConnected && !s.active
/** 窗口收起来过、又看得见了：回到收起来以前的那一格；那一格没了照新开的一页算。已经在里面 = null。 */
export function backTo(card: HTMLElement | null, last: HTMLElement | null, active: Element | null): HTMLElement | null {
  if (active && card?.contains(active)) return null
  return last?.isConnected && last.getClientRects().length > 0 ? last : focusOf(card, null)
}
