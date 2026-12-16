// D09 新建空白图表单校验（P8-3 1A，设计 Q3）。
import { describe, expect, it } from 'vitest'
import { DUP_MESSAGE, NAME_MAX, NEW_ATLAS, checkBlank } from '../../src/ui/map-next/new-blank'
import { MAP_FLAG, type SceneData } from '../../src/core/map/data'

const scene = (name: string, parent?: string): SceneData => ({ _id: name + (parent ?? ''), name, flags: { [MAP_FLAG]: parent ? { parent } : {} } }) as SceneData
const f = (over: Partial<Parameters<typeof checkBlank>[0]> = {}) => ({ name: '地窖', atlas: null, newAtlasName: '', parent: null, ...over })

describe('新建空白图表单', () => {
  it('空名、纯空格拦下；首尾空格不算字数', () => {
    expect(checkBlank(f({ name: '' }), []).ok).toBe(false)
    expect(checkBlank(f({ name: '   ' }), []).name).toBe('请输入地图名称')
    expect(checkBlank(f({ name: '  地窖  ' }), []).ok).toBe(true)
  })
  it('超过 60 字符拦下，刚好 60 通过', () => {
    expect(checkBlank(f({ name: 'a'.repeat(NAME_MAX + 1) }), []).ok).toBe(false)
    expect(checkBlank(f({ name: 'a'.repeat(NAME_MAX) }), []).ok).toBe(true)
  })
  it('同集同上级重名拦下；不同上级或不同集允许', () => {
    expect(checkBlank(f(), [scene('地窖')]).name).toBe(DUP_MESSAGE)
    expect(checkBlank(f({ name: ' 地窖 ' }), [scene('地窖')]).name).toBe(DUP_MESSAGE)
    expect(checkBlank(f({ parent: 'p1' }), [scene('地窖')]).ok).toBe(true)
    expect(checkBlank(f({ parent: 'p1' }), [scene('地窖', 'p1')]).name).toBe(DUP_MESSAGE)
    expect(checkBlank(f(), [])).toEqual({ ok: true })
  })
  it('原地新建地图集：名字必填、≤60；新集里没有旧图，不查重名', () => {
    expect(checkBlank(f({ atlas: NEW_ATLAS }), [scene('地窖')]).atlas).toBe('请输入新地图集的名称')
    expect(checkBlank(f({ atlas: NEW_ATLAS, newAtlasName: 'x'.repeat(61) }), []).atlas).toContain('60')
    expect(checkBlank(f({ atlas: NEW_ATLAS, newAtlasName: '新集' }), [scene('地窖')]).ok).toBe(true)
  })
})
