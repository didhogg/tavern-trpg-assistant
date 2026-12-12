/* eslint-disable vue/one-component-per-file -- 测试用假登记，几个小组件放一起 */
// 地图外壳测试用假登记（UNIT 0 执行文档 §4）：只在 __MAP_SHELL_FIXTURE__ 为真的 e2e 专用构建里被调用，正式包里整段删掉。
// 两个假工具、一个假工作台、一种带两个标签的假东西、一个假胶囊项、一个带搜索的假左栏标签。
import { defineComponent, h, type Component } from 'vue'
import type { MapDetailKind, MapSlot, MapTool, MapWorkbench } from './shell'
import type { MapSidePanel } from './panels'

const box = (testid: string, text: (p: Record<string, unknown>) => string, props: string[] = []): Component =>
  defineComponent({ props, setup: (p) => () => h('div', { 'data-testid': testid, style: 'padding:8px 12px' }, text(p as Record<string, unknown>)) })
const NAMES: Record<string, string> = { a: '测试地点甲', b: '测试地点乙' }

export function registerShellFixture(t: { tools: MapTool[]; workbenches: MapWorkbench[]; kinds: MapDetailKind[]; status: MapSlot[] }): void {
  t.tools.push(
    { id: 'fx-draw', label: '测试画图', icon: 'pencil-simple', needsImage: true, workbench: 'fx-bench', hint: '测试工具：点地图试试' },
    { id: 'fx-ruler', label: '测试测距', icon: 'git-branch' },
  )
  t.workbenches.push({
    id: 'fx-bench', label: '测试工作台', icon: 'pencil-simple',
    component: defineComponent({ setup: () => () => h('div', { 'data-testid': 'fx-bench-body', style: 'padding:8px 12px' }, Array.from({ length: 12 }, (_, i) => h('div', `测试工作台第 ${i + 1} 行`))) }),
    actions: defineComponent({ setup: () => () => h('span', { 'data-testid': 'fx-bench-actions' }, '↶ ↷') }),
  })
  t.kinds.push({
    kind: 'fixture', icon: 'map-pin',
    resolve: (id) => (NAMES[id] ? { name: NAMES[id], where: '测试 · 当前地图' } : null),
    actions: [{ id: 'center', label: '居中', run: () => undefined }, { id: 'go', label: '移到这里', run: () => undefined, disabled: () => '测试：不能移' }],
    tabs: [
      { id: 'notes', label: '笔记', component: box('fx-tab-notes', (p) => `测试笔记：${String(p.id)}`, ['id']) },
      { id: 'links', label: '关联', component: box('fx-tab-links', (p) => `测试关联：${String(p.id)}`, ['id']) },
    ],
  })
  t.status.push({ id: 'fx-status', component: defineComponent({ setup: () => () => h('span', { 'data-testid': 'fx-status' }, '测试胶囊') }) })
}

export function registerPanelFixture(panels: MapSidePanel[]): void {
  panels.push({
    id: 'fx-tab', label: '测试', search: '搜测试项…',
    component: defineComponent({ props: { query: { type: String, default: '' } }, setup: (p) => () => h('div', { 'data-testid': 'fx-tab-body', style: 'padding:8px 12px' },
      Array.from({ length: 40 }, (_, i) => `测试项 ${i + 1}`).filter((x) => x.includes(String(p.query ?? ''))).map((x) => h('div', { style: 'padding:6px 0' }, x))) }),
  })
}
