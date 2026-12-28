// 头像读不出来时，小圆头像也写首字（P8-6A §7）：右栏、队伍栏、换皮窗口都是这一个组件。取图那一层换成给定状态。
import { createSSRApp, h, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it, vi } from 'vitest'
import { tokenLook } from '../../src/core/map/token-look'
import TokenFace from '../../src/ui/map-next/token/TokenFace.vue'

const state = ref('loading')
vi.mock('../../src/ui/assets/display', () => ({ useAssetDisplay: () => ({ url: ref(null), state, why: ref(''), skeleton: ref(false) }) }))
const html = async (s: string): Promise<string> => {
  state.value = s
  const look = tokenLook({ name: '阿岚', flags: { 'trpg-assistant': { appearance: {} } } }, 'https://img.test/broken.png')
  return renderToString(createSSRApp({ render: () => h(TokenFace, { look }) }))
}

describe('小圆头像', () => {
  it.each(['unreadable', 'file-missing'])('%s：写首字', async (s) => { expect(await html(s)).toContain('>阿<') })
  it('还在读：不闪首字', async () => { expect(await html('loading')).not.toContain('>阿<') })
})
