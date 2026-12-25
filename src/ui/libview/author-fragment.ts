import { defineComponent, h, inject, shallowRef, watch, type PropType, type VNodeChild } from 'vue'
import type { ResolvedTag } from '../../library/entry-links'
import type { AuthorMarkup } from '../../library/runtime/frame/author-markup'
import { useAppStore } from '../../stores/app'
import { DICE_SOURCE, useLibraryDiceStore } from '../../stores/library-dice'
import type { DiceEntry } from '../../library/runtime/frame/dice-commands'
import ContentLink from './ContentLink.vue'
import RollTable from './RollTable.vue'
import { MARKUP_ATTRS, MARKUP_DISCARDED as discarded, MARKUP_ELEMENTS as elements, markupClass } from '../../library/author-markup-rules'


function externalUrl(value: string): string | null {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null
  } catch { return null }
}

function authorFilter(path: string, codeSet: string): string | null {
  if (!/^[a-z\d-]+\.html(?:#|$)/i.test(path)) return null
  return new URL(path, codeSet === 'cn' ? 'https://5e.kiwee.top/' : 'https://5e.tools/').href
}

export const TABLE_ROLL = Symbol('trpg-table-roll')

/** 这颗骰子叫什么：作者 _pRollerClick_attemptToGetNameOfRoll 同款（骰子自带名字 → 最近的 data-roll-name-ancestor 的属性或文字）。 */
function rollName(node: Element, entry: DiceEntry): string {
  if (entry.name) return entry.name
  const anc = node.closest('[data-roll-name-ancestor]')
  if (!anc) return ''
  return anc.getAttribute('data-roll-name-ancestor') || (anc.textContent ?? '').trim().replace(/[.,:。，：]$/, '')
}

/** Interpret inert author markup as Vue nodes. Only authored link targets become controls. */
export default defineComponent({
  props: { markup: { type: Object as PropType<AuthorMarkup>, required: true }, codeSet: { type: String, required: true }, inline: Boolean },
  setup(props) {
    const app = useAppStore()
    const libDice = useLibraryDiceStore()
    const diceSource = inject(DICE_SOURCE, null)
    /** 外面是随机表（RollTable）时，表头的骰子 = 掷这张表（作者：th[data-rd-isroller] 上的骰子走表格掷骰）。 */
    const rollTable = inject<(() => VNodeChild) | null>(TABLE_ROLL, null)
    const resolved = shallowRef<Record<number, ResolvedTag>>({})
    const nodes = shallowRef<Node[]>([])
    watch(() => [props.markup, props.codeSet] as const, ([markup, codeSet], _, onCleanup) => {
      let current = true
      onCleanup(() => { current = false })
      const template = document.createElement('template')
      template.innerHTML = markup.html
      nodes.value = [...template.content.childNodes]
      resolved.value = {}
      const prefix = `${markup.marker}:`
      const ids = new Set([...template.content.querySelectorAll('[data-trpg-link]')].flatMap((e) => {
        const mark = e.getAttribute('data-trpg-link') ?? ''
        return mark.startsWith(prefix) ? [Number(mark.slice(prefix.length))] : []
      }))
      if (![...ids].some((id) => markup.links[id]?.kind === 'library')) return
      void (async () => {
        const library = app.svc().backend.library
        const view = await library.currentView()
        const pairs = await Promise.all([...ids].map(async (i) => {
          const link = markup.links[i]
          return link?.kind === 'library' ? [i, await library.links.resolveMeta(codeSet, link.meta, view)] as const : null
        }))
        if (current) resolved.value = Object.fromEntries(pairs.filter((p) => p !== null))
      })().catch((e) => console.error('[trpg-assistant] 作者正文里的链接未能定位', e))
    }, { immediate: true })

    function draw(node: Node, key: string): VNodeChild {
      if (node.nodeType === Node.TEXT_NODE) return node.textContent
      if (!(node instanceof Element) || discarded.has(node.localName)) return null
      if (node.hasAttribute('data-rd-h-toggle-button') || node.hasAttribute('data-rd-h-special-toggle-button')) return null
      // 作者画的表格（author-markup 标了序号）：换成随机表组件，表格仍由作者画，插件叠掷骰
      const tableMark = node.getAttribute('data-trpg-table')
      if (tableMark?.startsWith(`${props.markup.marker}:`)) {
        const table = props.markup.tables?.[Number(tableMark.slice(props.markup.marker.length + 1))]
        if (table && typeof table === 'object') return h(RollTable, { key, table: table as Record<string, unknown>, codeSet: props.codeSet })
      }
      // 作者标的骰子（{@dice} {@damage} {@hit} 等渲染出的 ve-roller / render-roller）：画成带下划线的文字（驾驶员 2026-11-13：不要骰子图标和框），和 InlineText 同一个样子
      if (node.classList.contains('ve-roller') || node.classList.contains('render-roller')) {
        const label = node.textContent ?? ''
        // 表头第一格那个骰子 = 掷这张表的按钮；一张表只出一个
        const th = rollTable ? node.closest('th[data-rd-isroller="true"]') : null
        if (rollTable && th && th === th.parentElement?.firstElementChild) {
          const button = rollTable()
          if (button) return button
        }
        const diceMark = node.getAttribute('data-trpg-dice')
        const entry = diceMark?.startsWith(`${props.markup.marker}:`) ? props.markup.dice?.[Number(diceMark.slice(props.markup.marker.length + 1))] as DiceEntry | undefined : undefined
        if (!entry) return h('span', { key }, label)
        return h('button', {
          key, class: 'lib-dice', type: 'button', title: '点击交给骰盘，Shift+点击直接掷',
          onClick: (e: MouseEvent) => void libDice.open(entry, props.codeSet, { source: diceSource?.value, name: rollName(node, entry), quick: e.shiftKey }),
        }, label)
      }
      const children = [...node.childNodes].map((child, i) => draw(child, `${key}.${i}`))
      const mark = node.getAttribute('data-trpg-link')
      if (mark?.startsWith(`${props.markup.marker}:`)) {
        const id = Number(mark.slice(props.markup.marker.length + 1))
        const link = props.markup.links[id]
        const target = resolved.value[id]
        if (link?.kind === 'library') return target
          ? h(ContentLink, { key, target, codeSet: props.codeSet, label: node.textContent ?? '' }, { default: () => children })
          : h('span', { key }, children)
        const url = link?.kind === 'external' ? externalUrl(link.url) : link?.kind === 'filter' ? authorFilter(link.path, props.codeSet) : null
        if (url) return h('a', { key, href: url, target: '_blank', rel: 'noopener noreferrer', class: 'trpg-link', ...(link?.kind === 'filter' ? { title: '在 5etools 打开筛选结果' } : {}) }, children)
      }
      const tag = node.localName
      if (!elements.has(tag)) return children
      const attrs: Record<string, string> = { key }
      if (node.hasAttribute('data-title-index')) {
        const heading = node.querySelector('.ve-rd__h-inner')?.textContent
        if (heading) attrs['data-reader-heading'] = heading
      }
      // 作者的版式类名带过来，由 author.css 按作者规则排版（规则见 author-markup-rules）
      const cls = markupClass(node.getAttribute('class'))
      if (cls) attrs.class = cls
      for (const name of MARKUP_ATTRS) {
        const value = node.getAttribute(name)
        if (value !== null) attrs[name] = value
      }
      return h(props.inline && ['p', 'div'].includes(tag) ? 'span' : tag, attrs, children)
    }

    return () => h(props.inline ? 'span' : 'div', { class: props.inline ? 'lib-author-inline' : 'lib-author-block' }, nodes.value.map((node, i) => draw(node, String(i))))
  },
})
