// 弹窗换到新的一页，光标放在哪：这一页自己已经放好的不动；没放的，先找标了 data-autofocus 的，再找第一个能用的，都没有就放在弹窗上。
//   不动这一条是要紧的：笔记窗口叠在别的窗口上时第一个能用的是 ‹，抢过去以后打的标题没处去，按回车等于退回，字会打进底下那个窗口。
export const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
/** null = 光标已经在这一页里，不挪。 */
export function focusOf(card: HTMLElement | null, active: Element | null): HTMLElement | null {
  const page = card?.querySelector<HTMLElement>('.trpg-modal__page:not(.is-under)') ?? null
  if (page && active && active !== page && page.contains(active)) return null
  return page?.querySelector<HTMLElement>('[data-autofocus]') ?? page?.querySelector<HTMLElement>(FOCUSABLE) ?? card
}
