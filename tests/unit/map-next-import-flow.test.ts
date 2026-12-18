// 2A 添加工作台的纯逻辑：地址识别与拦截、入口意图 → 放置目标、预览树压成行。
import { describe, expect, it } from 'vitest'
import { autoTargetOf, detectService, inputsFromFiles, locationOf, NEW_ATLAS_CHOICE, NEW_MAP_CHOICE, previewRows, TOP_PARENT, uvttVersionNotes, type TargetForm } from '../../src/ui/map-next/import-flow'
import type { PlanView } from '../../src/core/map/content/plan'

describe('locationOf', () => {
  it('空地址、非 http(s)、带用户名密码、带密钥参数都拦住并写明原因', () => {
    expect(locationOf('  ', 'auto')).toEqual({ ok: false, error: '请先填写地址' })
    expect(locationOf('ftp://a/b.png', 'auto')).toMatchObject({ ok: false })
    expect(locationOf('https://u:p@a.com/b.png', 'auto')).toMatchObject({ ok: false })
    const secret = locationOf('https://a.com/b.png?X-Amz-Signature=abc', 'auto')
    expect(secret.ok).toBe(false)
  })
  it('自动识别：有 {z}{x}{y} 是瓦片服务，{-y} 是 TMS，其余是在线文件；TileJSON 要明说', () => {
    expect(detectService('https://t.example/{z}/{x}/{y}.png')).toBe('xyz')
    expect(detectService('https://t.example/{z}/{x}/{-y}.png')).toBe('tms')
    expect(detectService('https://t.example/map.png')).toBeNull()
    expect(locationOf('https://t.example/{z}/{x}/{y}.png', 'auto')).toEqual({ ok: true, loc: { kind: 'service', protocol: 'xyz', url: 'https://t.example/{z}/{x}/{y}.png' } })
    expect(locationOf('https://t.example/map.png', 'auto')).toEqual({ ok: true, loc: { kind: 'url', url: 'https://t.example/map.png' } })
    expect(locationOf('https://t.example/tiles.json', 'tilejson')).toEqual({ ok: true, loc: { kind: 'service', protocol: 'tilejson', url: 'https://t.example/tiles.json' } })
  })
})

describe('autoTargetOf', () => {
  const base: TargetForm = { into: NEW_MAP_CHOICE, level: null, atlas: 'a1', newAtlasName: ' 新集 ', parent: TOP_PARENT, name: '' }
  it('新建：已有集 / 默认集按名字 / 新集 trim', () => {
    expect(autoTargetOf(base, '默认地图集')).toEqual({ mode: 'new', atlas: { id: 'a1' }, parent: null, name: '' })
    expect(autoTargetOf({ ...base, atlas: '__default__' }, '默认地图集')).toMatchObject({ atlas: { name: '默认地图集' } })
    expect(autoTargetOf({ ...base, atlas: NEW_ATLAS_CHOICE, parent: 'p1' }, '默认地图集')).toEqual({ mode: 'new', atlas: { name: '新集' }, parent: 'p1', name: '' })
  })
  it('放进已有图 / 某一层', () => {
    expect(autoTargetOf({ ...base, into: 's1' }, 'x')).toEqual({ mode: 'into', scene: 's1', level: null })
    expect(autoTargetOf({ ...base, into: 's1', level: 'l2' }, 'x')).toEqual({ mode: 'into', scene: 's1', level: 'l2' })
  })
})

describe('inputsFromFiles', () => {
  it('选文件夹时用浏览器给的相对路径，普通文件用文件名', () => {
    const a = new File(['x'], 'a.png')
    const b = Object.defineProperty(new File(['y'], 'b.png'), 'webkitRelativePath', { value: '地窖/b.png' })
    expect(inputsFromFiles([a, b]).map((x) => x.path)).toEqual(['a.png', '地窖/b.png'])
  })
})

describe('previewRows', () => {
  const view: PlanView = {
    files: [
      { source: 'f1', name: 'floor1.png', reader: 'image', category: 'levels', deps: [], placed: [] },
      { source: 'f2', name: 'rooms.geojson', reader: 'gdal', category: 'data', deps: [], placed: [] },
      { source: 'f3', name: 'spare.txt', reader: 'none', category: 'saved', deps: [], placed: [] },
    ],
    atlases: [
      { ref: { id: 'a1' }, name: '剑湾', pending: false, tree: [
        { depth: 0, children: [], item: { id: 'id:s0', parent: null, name: '没碰到的图', ref: { id: 's0' }, pending: false, fvtt: null, levels: [{ ref: { id: 'l0' }, name: '一层', pending: false, base: null, uvtt: null, native: null, data: [] }], data: [] } },
        { depth: 0, children: [], item: { id: 'key:map1', parent: null, name: '地窖', ref: { key: 'map1' }, pending: true, fvtt: null, levels: [{ ref: { key: 'level1' }, name: '一层', pending: true, base: 'f1', uvtt: null, native: null, data: ['f2'] }], data: [] } },
      ] },
      { ref: { id: 'a2' }, name: '别的集', pending: false, tree: [] },
    ],
    unplaced: ['f3'],
    problems: [],
  }
  it('只画碰到的图；文件行排在它落的层下面；没去处的文件另列', () => {
    const { rows, unplaced } = previewRows(view)
    expect(rows.map((r) => `${r.kind}:${r.name}`)).toEqual(['atlas:剑湾', 'map:地窖', 'level:一层', 'file:floor1.png', 'file:rooms.geojson'])
    expect(rows.find((r) => r.kind === 'map')).toMatchObject({ levels: 1, files: 2 })
    expect(unplaced.map((f) => f.name)).toEqual(['spare.txt'])
  })
})

describe('同层号的几份 UVTT = 版本（2V）', () => {
  it('Day_Lvl1 + Night_Lvl1 + Day_Lvl2 + Night_Lvl2：同一层的两份各写版本说明；单份不写', () => {
    const docs = ['House_Day_Lvl1.dd2vtt', 'House_Night_Lvl1.dd2vtt', 'House_Day_Lvl2.dd2vtt', 'House_Night_Lvl2.dd2vtt'].map((name, i) => ({ id: `d${i}`, name }))
    const { notes: n, merged } = uvttVersionNotes(docs, [docs.map((d) => d.id)])
    expect(merged).toEqual([2]) // 四份只会有两层楼
    expect(Object.keys(n).sort()).toEqual(['d0', 'd1', 'd2', 'd3'])
    expect(n.d0).toContain('第 1 层楼的版本「Day」')
    expect(n.d1).toContain('「Night」')
    expect(n.d3).toContain('第 2 层楼')
    // 一张图只有一份 / 每份各一层：不写
    expect(uvttVersionNotes(docs, [['d0']])).toEqual({ notes: {}, merged: [0] })
    const floors = ['Inn_Lvl1.dd2vtt', 'Inn_Lvl2.dd2vtt'].map((name, i) => ({ id: `f${i}`, name }))
    expect(uvttVersionNotes(floors, [['f0', 'f1']])).toEqual({ notes: {}, merged: [0] })
  })
})
