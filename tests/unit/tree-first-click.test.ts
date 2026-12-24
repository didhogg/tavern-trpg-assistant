// 往下滚了再点，第一下也要点得到（稿 §5.8）：鼠标按下时树拿到焦点，不许自己滚回“当前那一行”，不然松手时底下已经是别的行，这一下就丢了。
import { createPinia } from 'pinia'
import { createSSRApp, h, type VNode } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { beforeEach, expect, it } from 'vitest'
import TreeView from '../../src/ui/kit/tree/TreeView.vue'

const rows = Array.from({ length: 80 }, (_, i) => ({ key: `r${i}`, kind: 'note', name: `第${i}篇`, path: '', depth: 0, node: {}, ...(i === 0 ? { current: true } : {}) }))
async function tree() {
  let me: VNode | null = null; const app = createSSRApp({ render: () => me = h(TreeView as never, { rows, label: '笔记' }) }); app.use(createPinia()); app.config.warnHandler = () => undefined; await renderToString(app)
  const box = { scrollTop: 1500, clientHeight: 400, clientTop: 0, getBoundingClientRect: () => ({ top: 0 }) }, s = (me!.component as unknown as { setupState: Record<string, unknown> }).setupState as { box: unknown; root: unknown; walk: string; byMouse: () => void; onFocus: () => void }
  s.box = box; s.root = { getBoundingClientRect: () => ({ top: -box.scrollTop }) }; return { box, s }
}
beforeEach(() => { const g = globalThis as { window?: unknown; requestAnimationFrame?: unknown }; g.window ??= globalThis; g.requestAnimationFrame ??= () => 0 })
it('鼠标按下拿到焦点：列表不动', async () => { const { box, s } = await tree(); s.byMouse(); s.onFocus(); expect(box.scrollTop).toBe(1500); expect(s.walk).toBe('r0') })
it('键盘 Tab 进来：照旧滚到当前那一行', async () => { const { box, s } = await tree(); s.onFocus(); expect(box.scrollTop).toBe(0) })
