// 地图点图标（P8-ASSET-1 步骤 3）：手画 / 导入一视同仁、颜色大小和图标互不带走、作者原数据不被覆盖、文件引用认得。
import { describe, expect, it } from 'vitest'
import { collectAssetHashes } from '../../src/core/files/assets'
import { mergeFeatureStyle, readFeatureStyle } from '../../src/core/map/layers'
import { setFeatureProps } from '../../src/core/map/content/write'
import { sourceLayerId } from '../../src/core/map/content/views'
import { iconFiles, readPointIcon } from '../../src/core/map/point-icon'
import { mergeDiff } from '../../src/core/saves/state'

const H = 'c'.repeat(64), H2 = 'd'.repeat(64)
const file = `trpg-asset/${H}.svg`
const icon = { src: file, view: { x: 0, y: 0, scale: 1 }, tint: true, origin: { kind: 'builtin', pack: 'phosphor', id: 'tent' } }

describe('读图标：严格校验，不合格就当没有', () => {
  it('本机文件、公开网址、离线副本、取景、跟随配色；取景夹在范围内', () => {
    expect(readPointIcon(icon)).toEqual({ src: file, view: { x: 0, y: 0, scale: 1 }, tint: true, origin: { kind: 'builtin', pack: 'phosphor', id: 'tent' } })
    expect(readPointIcon({ src: 'https://a.example/x.png', copy: `trpg-asset/${H2}.png`, view: { x: 5, y: -5, scale: 9 } })).toEqual({ src: 'https://a.example/x.png', copy: `trpg-asset/${H2}.png`, view: { x: 1, y: -1, scale: 4 } })
    expect(readPointIcon({ src: 'https://a.example/x.png', view: { x: 0, y: 0, scale: 0.2 } })!.view!.scale).toBe(1)
  })
  it('作者数据里碰巧同名的东西不会被当成图标：字符串、乱写的路径、带账号密码的网址、脚本地址', () => {
    for (const bad of ['tent', 'icon.png', { src: 'bestiary/x.webp' }, { src: 'javascript:alert(1)' }, { src: 'https://u:p@a.example/x.png' }, { src: 'trpg-asset/xyz.png' }, null, [], { copy: file }]) expect(readPointIcon(bad as never)).toBeUndefined()
    expect(readFeatureStyle({ icon: 'tent', color: '#112233' })).toEqual({ color: '#112233' })
  })
  it('文件引用：src 和 copy 都是引用保护认得的 trpg-asset 地址', () => {
    expect(iconFiles({ src: 'https://a.example/x.png', copy: `trpg-asset/${H2}.png` })).toEqual([`trpg-asset/${H2}.png`])
    expect([...collectAssetHashes({ properties: { _style: { icon } } })]).toEqual([H])
  })
})

describe('合并外观：换颜色 / 换大小不带走图标，清除图标不带走颜色大小', () => {
  it('逐项合并；undefined 的项去掉；全空整个去掉；不认识的键原样留着', () => {
    const a = mergeFeatureStyle({ color: '#aa0000', pointSize: 'lg', note: '作者的' }, { icon })!
    expect(a).toEqual({ color: '#aa0000', pointSize: 'lg', note: '作者的', icon })
    expect(mergeFeatureStyle(a, { color: '#00aa00' })).toMatchObject({ color: '#00aa00', pointSize: 'lg', icon })
    expect(mergeFeatureStyle(a, { pointSize: 'sm' })).toMatchObject({ pointSize: 'sm', icon })
    expect(mergeFeatureStyle(a, { icon: undefined })).toEqual({ color: '#aa0000', pointSize: 'lg', note: '作者的' })
    expect(mergeFeatureStyle({ icon }, { icon: undefined })).toBeUndefined()
  })
})

describe('写进地图：手画写要素自己的属性，导入写来源记录的修改（原件不动）', () => {
  it('手画点：写、换颜色、清除，其他样式始终保留；引用收集到图标文件', () => {
    const raw0 = { layers: [{ id: 'draw', scene: 'S1', name: '手画', kind: 'place', data: { features: [{ id: 'f1', geometry: { type: 'Point', coordinates: [1, 2] }, properties: { name: '门', _style: { color: '#aa0000', pointSize: 'md' } } }] } }] }
    const withIcon = setFeatureProps(raw0, 'draw', ['f1'], { _style: mergeFeatureStyle({ color: '#aa0000', pointSize: 'md' }, { icon }) }) as typeof raw0
    const style = (withIcon.layers[0]!.data.features[0]!.properties as { _style: Record<string, unknown> })._style
    expect(readFeatureStyle(style)).toMatchObject({ color: '#aa0000', pointSize: 'md', icon: { src: file } })
    expect([...collectAssetHashes(withIcon)]).toEqual([H])
    const recolored = setFeatureProps(withIcon, 'draw', ['f1'], { _style: mergeFeatureStyle(style, { color: '#00aa00' }) }) as typeof raw0
    expect(readFeatureStyle((recolored.layers[0]!.data.features[0]!.properties as { _style: unknown })._style)).toMatchObject({ color: '#00aa00', icon: { src: file } })
    const cleared = setFeatureProps(recolored, 'draw', ['f1'], { _style: mergeFeatureStyle((recolored.layers[0]!.data.features[0]!.properties as { _style: unknown })._style, { icon: undefined }) }) as typeof raw0
    expect(readFeatureStyle((cleared.layers[0]!.data.features[0]!.properties as { _style: unknown })._style)).toEqual({ color: '#00aa00', pointSize: 'md' })
  })
  it('导入点：只多一格 edits（原件和原属性一个字不动）；叠到显示上能读到；作者自己带的 _style 不会被覆盖，清除后原样回来', () => {
    const authorOwn = { note: '作者写的', color: '#123456' }
    const raw0 = { sources: [{ id: 's1', name: 'x', reader: 'geojson', uses: [], files: [] }] }
    const layerId = sourceLayerId('s1', 'u1', 'item1')
    const original = { id: 'p1', geometry: { type: 'Point', coordinates: [3, 4] }, properties: { name: '旅店', _style: authorOwn } }
    const frozen = JSON.stringify(original)
    const style = mergeFeatureStyle(original.properties._style, { icon })
    const written = setFeatureProps(raw0, layerId, ['p1'], { _style: style }) as { sources: Array<{ edits: Record<string, { properties: Record<string, unknown> }> }> }
    expect(JSON.stringify(original)).toBe(frozen)
    const edits = written.sources[0]!.edits
    expect(Object.keys(edits)).toHaveLength(1)
    // 显示时：原属性 + 修改 → 看得到图标，作者自己的 note 也还在（合并，不是覆盖）
    const shown = JSON.parse(frozen) as typeof original
    mergeDiff(shown as never, Object.values(edits)[0] as never)
    expect(readFeatureStyle(shown.properties._style)).toMatchObject({ color: '#123456', icon: { src: file } })
    expect((shown.properties._style as Record<string, unknown>).note).toBe('作者写的')
    expect([...collectAssetHashes(written)]).toEqual([H])
    // 清除图标：只去掉 icon，作者自己的样式字段保留
    const cleared = setFeatureProps(written, layerId, ['p1'], { _style: mergeFeatureStyle(shown.properties._style, { icon: undefined }) }) as typeof written
    const back = JSON.parse(frozen) as typeof original
    mergeDiff(back as never, Object.values(cleared.sources[0]!.edits)[0] as never)
    expect(back.properties._style).toEqual(authorOwn)
  })
})

describe('导出前报告：只有网址、没有离线副本的图标', () => {
  it('网址图标没副本 = 列出；有副本、本机文件 = 不列；只认 _style 里的 icon', async () => {
    const { iconLinksOf } = await import('../../src/core/map/library/export')
    const block = { layers: [{ data: { features: [
      { properties: { _style: { icon: { src: 'https://a.example/x.png', origin: { kind: 'online', label: '网图' } } } } },
      { properties: { _style: { icon: { src: 'https://a.example/y.png', copy: `trpg-asset/${H2}.png` } } } },
      { properties: { _style: { icon: { src: file } } } },
      { properties: { icon: { src: 'https://author.example/z.png' } } },
    ] } }] }
    expect(iconLinksOf(block, [])).toEqual([{ url: 'https://a.example/x.png', label: '网图' }])
  })
})
