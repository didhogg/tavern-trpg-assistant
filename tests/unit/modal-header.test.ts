import { createPinia } from 'pinia'
import { createSSRApp, defineComponent, h, markRaw } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import { useModalStore, type ModalPage } from '../../src/stores/modal'
import ModalHost from '../../src/ui/kit/ModalHost.vue'

const content = markRaw(defineComponent(() => () => h('div', '页内容')))
const header = markRaw(defineComponent({
  props: { marker: String },
  setup: (props) => () => h('b', `标题参数：${props.marker}`),
}))

function renderHeader(inheritHeader?: boolean, ownHeader = false) {
  const pinia = createPinia()
  const modal = useModalStore(pinia)
  const root: ModalPage = { key: 'root', title: '根页', component: content, header, props: { marker: '根页' }, inheritHeader }
  modal.openApp(root)
  modal.push({ key: 'child', title: '新建条目', component: content, props: { marker: '子页' }, ...(ownHeader ? { header } : {}) })
  return renderToString(createSSRApp(() => h(ModalHost, { layer: modal.layers[0]! })).use(pinia))
}

describe('弹窗标题栏', () => {
  it('普通子页不显示栈底页的标题组件', async () => {
    expect(await renderHeader()).not.toContain('标题参数：')
  })

  it('允许沿用时把栈底页自己的参数交给标题组件', async () => {
    expect(await renderHeader(true)).toContain('标题参数：根页')
  })

  it('子页自带标题组件时使用子页参数', async () => {
    expect(await renderHeader(true, true)).toContain('标题参数：子页')
  })
})
