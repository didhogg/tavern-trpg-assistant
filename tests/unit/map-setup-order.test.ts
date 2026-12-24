// 装得起来：组件一上来就要跑的（立刻执行的监视、算第一屏），不能用到写在后面的东西。类型检查和别的单测都看不出这种错，界面上是整块打不开。
//   不开浏览器：用 Vue 自带的服务端渲染把组件真装一遍，战役是空的。
import { createPinia, setActivePinia } from 'pinia'
import { createSSRApp, defineComponent, h, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { beforeEach, describe, expect, it } from 'vitest'
import MapFeatureList from '../../src/ui/map-next/MapFeatureList.vue'
import MapRightPanel from '../../src/ui/map-next/MapRightPanel.vue'
import MapShell from '../../src/ui/map-next/MapShell.vue'
import NoteWindow from '../../src/ui/map-next/notes/NoteWindow.vue'
import RelatedView from '../../src/ui/map-next/related/RelatedView.vue'
import { useLinks } from '../../src/ui/map-next/related/use-links'
import NotesTree from '../../src/ui/map-next/notes/NotesTree.vue'
import PickNotesPage from '../../src/ui/map-next/notes/PickNotesPage.vue'

async function mount(c: Component, props: Record<string, unknown> = {}): Promise<string> {
  const pinia = createPinia(); setActivePinia(pinia)
  const app = createSSRApp(c, props), bad: unknown[] = []; app.use(pinia); app.config.errorHandler = (e) => { bad.push(e) }; app.config.warnHandler = () => undefined
  const html = await renderToString(app); if (bad.length) throw bad[0]; return html
}
describe('装得起来', () => {
  beforeEach(() => { (globalThis as { window?: unknown }).window ??= globalThis })
  it('左栏笔记树', async () => { expect(await mount(NotesTree)).toContain('notes') }, 60_000)
  it('挑笔记那一页', async () => { expect(await mount(PickNotesPage, { pageKey: 'x' })).toContain('笔记') }, 60_000)
  it('整个地图页、左栏要素、右栏', async () => { await mount(MapShell); await mount(MapFeatureList); expect(await mount(MapRightPanel, { mode: 'none' })).toContain('队伍') }, 60_000)
  it('笔记窗口、关联', async () => {
    await mount(NoteWindow, { pageKey: 'x' })
    const holder = { kind: 'actor', actor: 'a' } as const
    expect(await mount(defineComponent(() => { const links = useLinks(() => holder); return () => h(RelatedView, { holder, links }) }))).toContain('资料')
  }, 60_000)
})
