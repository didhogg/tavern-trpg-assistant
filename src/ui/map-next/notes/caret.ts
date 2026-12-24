// 光标总有地方放（稿 §5.4.9）。两条，管住所有「里面不能放光标」的块（图片、卡片、提示框的名字框…），不按块的种类一样一样补：
//   1. 编辑器底子放选区分两步：先把光标落在起点，再拉到终点。起点前面第一样东西放不了光标时（整块、带输入框的框），浏览器第一步就落不下，第二步报错。
//      两步改成一步（setBaseAndExtent），Chrome、WebKit 都落得下。实测见 work/p8-rendering/支线1基准/单元1/查落点.mjs。
//   2. 整篇只有整块时没有一处能放光标：编辑时最后留一行空的，不写字就不存。
import { Extension } from '@tiptap/core'
import { Plugin, Selection as PMSelection, TextSelection } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'

/** 编辑器底子每次读写选区都从这里拿浏览器的选区（它的类型里没写出来）。 */
type WithSelection = EditorView & { domSelection: () => Selection | null }

export const NoteCaret = Extension.create({
  name: 'noteCaret',
  addProseMirrorPlugins() {
    const { editor } = this
    return [new Plugin({
      view(v) {
        const view = v as WithSelection
        const read = view.domSelection.bind(view)
        let from: [Node, number] | null = null
        view.domSelection = () => {
          const real = read()
          return real && new Proxy(real, {
            get(s, k) {
              if (k === 'collapse') return (n: Node, o: number) => { from = [n, o]; s.collapse(n, o) }
              if (k === 'extend') return (n: Node, o: number) => { const a = from ?? (s.anchorNode ? [s.anchorNode, s.anchorOffset] as [Node, number] : null); if (a) s.setBaseAndExtent(a[0], a[1], n, o) }
              const own = Reflect.get(s, k, s) as unknown
              return typeof own === 'function' ? (own as (...a: unknown[]) => unknown).bind(s) : own
            },
          })
        }
        return {}
      },
      appendTransaction(_trs, _before, state) {
        if (!editor.isEditable || PMSelection.atEnd(state.doc) instanceof TextSelection) return null
        return state.tr.insert(state.doc.content.size, state.schema.nodes.paragraph!.create()).setMeta('addToHistory', false)
      },
    })]
  },
})
