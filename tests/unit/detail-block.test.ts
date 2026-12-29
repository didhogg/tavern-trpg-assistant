/* eslint-disable @typescript-eslint/no-explicit-any -- 自建最小渲染看折叠状态与真实输出 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToString } from '@vue/server-renderer'

let V: typeof import('vue')
let DetailBlock: any
let useDetailFold: typeof import('../../src/ui/person/detail-fold').useDetailFold
const store = new Map<string, string>()

beforeEach(async () => {
  store.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => { store.set(k, String(v)) },
  })
  vi.resetModules()
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  V = await import('vue')
  DetailBlock = (await import('../../src/ui/person/DetailBlock.vue')).default
  useDetailFold = (await import('../../src/ui/person/detail-fold')).useDetailFold
})
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

async function ssr(props: Record<string, any>, slots: Record<string, any> = {}): Promise<string> {
  const app = V.createSSRApp({ render: () => V.h(DetailBlock, props, slots) })
  return renderToString(app)
}

describe('DetailBlock：同一个壳，折叠、按钮不误触、不给折叠时没有按钮', () => {
  it('默认展开：标题、数量、栏名、内容在；调整动作在折叠按钮外面，点它不折叠', async () => {
    const bodySpy = vi.fn(() => V.h('p', { 'data-testid': 'slot-content' }, '内容'))
    const adjust = vi.fn()
    const props = { title: '动作', count: 4, kind: 'actions' }
    const html = await ssr(props, {
      default: bodySpy,
      columns: () => V.h('span', { 'data-testid': 'slot-col' }, '命中/豁免'),
      'head-actions': () => V.h('button', { 'data-testid': 'adjust', onClick: adjust }, '调整动作'),
    })
    const toggle = html.match(/<button[^>]*data-testid="detail-toggle"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? ''
    expect(toggle).toContain('aria-expanded="true"')
    expect(toggle).toContain('aria-controls="detail-body-')
    expect(toggle).toContain('动作')
    expect(toggle).toContain('4')
    expect(toggle).not.toContain('调整动作')
    expect(html).toContain('data-testid="slot-col"')
    expect(html).toContain('data-testid="slot-content"')
    expect(html).toContain('data-testid="adjust"')
    expect(html.indexOf('db-head-actions')).toBeGreaterThan(-1)
    expect(html.indexOf('data-testid="adjust"')).toBeGreaterThan(html.indexOf('data-testid="detail-toggle"'))
    expect(html.indexOf('data-testid="slot-content"')).toBeGreaterThan(html.indexOf('</header>'))
    expect(bodySpy).toHaveBeenCalledTimes(1)

    // toggle 本身只切折叠状态；调整动作在按钮外面，点它不会经过 toggle
    const fold = useDetailFold()
    expect(fold.isOpen('actions')).toBe(true)
    const second = await ssr(props, { 'head-actions': () => V.h('button', { 'data-testid': 'adjust' }, '调整动作') })
    expect(second).toContain('aria-expanded="true"')
    fold.toggle('actions')
    const closed = await ssr(props, {
      default: () => V.h('p', { 'data-testid': 'slot-content' }, '内容'),
      columns: () => V.h('span', { 'data-testid': 'slot-col' }, '命中/豁免'),
      'head-actions': () => V.h('button', { 'data-testid': 'adjust' }, '调整动作'),
    })
    expect(closed).toContain('aria-expanded="false"')
    expect(closed).not.toContain('data-testid="detail-body"')
    expect(closed).not.toContain('data-testid="slot-content"')
    expect(closed).not.toContain('data-testid="slot-col"')
    expect(closed).toContain('data-testid="adjust"')
  })

  it('两处同时挂载：一处收起，另一处跟着收起', async () => {
    const render = () => V.h('div', [
      V.h(DetailBlock, { title: '动作', kind: 'actions', key: 'a' }, { default: () => V.h('i', { 'data-testid': 'a-body' }) }),
      V.h(DetailBlock, { title: '动作', kind: 'actions', key: 'b' }, { default: () => V.h('i', { 'data-testid': 'b-body' }) }),
    ])
    const open = await renderToString(V.createSSRApp({ render }))
    expect((open.match(/aria-expanded="true"/g) ?? []).length).toBe(2)
    expect(open).toContain('data-testid="a-body"')
    expect(open).toContain('data-testid="b-body"')
    useDetailFold().toggle('actions')
    const closed = await renderToString(V.createSSRApp({ render }))
    expect((closed.match(/aria-expanded="false"/g) ?? []).length).toBe(2)
    expect(closed).not.toContain('data-testid="a-body"')
    expect(closed).not.toContain('data-testid="b-body"')
  })

  it('不给折叠时没有折叠按钮，内容一直在，也没有 aria-expanded；调整动作也不改状态', async () => {
    const html = await ssr({ title: '动作', count: 2, kind: 'actions', collapsible: false }, {
      default: () => V.h('p', { 'data-testid': 'slot-content' }, '内容'),
      'head-actions': () => V.h('button', { 'data-testid': 'adjust' }, '调整动作'),
    })
    expect(html).not.toContain('data-testid="detail-toggle"')
    expect(html).not.toContain('aria-expanded')
    expect(html).not.toContain('aria-controls')
    expect(html).toContain('data-testid="slot-content"')
    expect(html).toContain('动作')
    expect(html).toContain('2')
    expect(html).toContain('data-testid="adjust"')
    expect(store.size).toBe(0)
    expect(useDetailFold().isOpen('actions')).toBe(true)
  })

  it('动作和说明是两个独立开关；说明收起不渲染槽内容', async () => {
    const render = () => V.h('div', [
      V.h(DetailBlock, { title: '动作', kind: 'actions' }, { default: () => V.h('i', { 'data-testid': 'act-body' }) }),
      V.h(DetailBlock, { title: '说明', kind: 'desc' }, { default: () => V.h('p', { 'data-testid': 'desc-body' }, '说明原文') }),
    ])
    const fold = useDetailFold()
    fold.toggle('desc')
    const html = await renderToString(V.createSSRApp({ render }))
    expect(html).toContain('data-testid="act-body"')
    expect(html).not.toContain('data-testid="desc-body"')
    expect(fold.isOpen('actions')).toBe(true)
    expect(fold.isOpen('desc')).toBe(false)
    fold.toggle('actions')
    const both = await renderToString(V.createSSRApp({ render }))
    expect(both).not.toContain('data-testid="act-body"')
    expect(both).not.toContain('data-testid="desc-body"')
  })
})
