// 2A 添加工作台的纯逻辑：地址识别与拦截、入口意图 → 放置目标、预览树压成行。
import { describe, expect, it } from 'vitest'
import { attachHosts, autoTargetOf, baseCombos, detectService, groupChoice, limitOf, optionalGroups, placeText, inputsFromFiles, locationOf, NEW_ATLAS_CHOICE, NEW_MAP_CHOICE, previewRows, TOP_PARENT, uvttVersionNotes, type TargetForm } from '../../src/ui/map-next/import-flow'
import type { PlanFile, PlanView } from '../../src/core/map/content/plan'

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
  it('新建：已有集 / 还没有地图集时名字留空（作者写明的文件夹各成一集） / 新集 trim', () => {
    expect(autoTargetOf(base)).toEqual({ mode: 'new', atlas: { id: 'a1' }, parent: null, name: '' })
    expect(autoTargetOf({ ...base, atlas: '__default__' })).toMatchObject({ atlas: { name: '' } })
    expect(autoTargetOf({ ...base, atlas: NEW_ATLAS_CHOICE, parent: 'p1' })).toEqual({ mode: 'new', atlas: { name: '新集' }, parent: 'p1', name: '' })
  })
  it('放进已有图 / 某一层', () => {
    expect(autoTargetOf({ ...base, into: 's1' })).toEqual({ mode: 'into', scene: 's1', level: null })
    expect(autoTargetOf({ ...base, into: 's1', level: 'l2' })).toEqual({ mode: 'into', scene: 's1', level: 'l2' })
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
      { source: 'f1', name: 'floor1.png', entry: 'floor1.png', reader: 'image', category: 'levels', candidate: false, attached: [], attachedTo: [], deps: [], placed: [] },
      { source: 'f2', name: 'rooms.geojson', entry: 'rooms.geojson', reader: 'gdal', category: 'data', candidate: false, attached: [], attachedTo: [], deps: [], placed: [] },
      { source: 'f3', name: 'spare.txt', entry: 'spare.txt', reader: 'none', category: 'limited', candidate: false, attached: [], attachedTo: [], deps: [], placed: [] },
    ],
    atlases: [
      { ref: { id: 'a1' }, name: '剑湾', pending: false, folders: [], tree: [
        { depth: 0, children: [], item: { id: 'id:s0', parent: null, name: '没碰到的图', ref: { id: 's0' }, pending: false, folder: null, fvtt: null, levels: [{ ref: { id: 'l0' }, name: '一层', pending: false, base: null, bases: [], uvtt: null, native: null, data: [] }], data: [] } },
        { depth: 0, children: [], item: { id: 'key:map1', parent: null, name: '地窖', ref: { key: 'map1' }, pending: true, folder: null, fvtt: null, levels: [{ ref: { key: 'level1' }, name: '一层', pending: true, base: 'f1', bases: [], uvtt: null, native: null, data: ['f2'] }], data: [] } },
      ] },
      { ref: { id: 'a2' }, name: '别的集', pending: false, folders: [], tree: [] },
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

// ───────── 5B0：预览里的去向灰字、能力受限、可选区分组、随附给谁、底图组合提示 ─────────
const pf = (over: Partial<PlanFile> & { source: string; entry: string }): PlanFile => ({ name: over.entry.split('/').pop()!, reader: 'geojson', category: 'data', candidate: false, attached: [], attachedTo: [], deps: [], placed: [], ...over })
const fact = (over: Partial<NonNullable<PlanFile['fact']>> = {}): NonNullable<PlanFile['fact']> => ({ count: 10, drawn: null, geometry: 'yes', draws: true, missing: [], ...over })
const view = (files: PlanFile[]): PlanView => ({ files, atlases: [], unplaced: [], problems: [] })

describe('去向灰字：数量分开写、将来时、读不出写未知不写 0', () => {
  it('数据 / 表 / 底图 / 暂不能画', () => {
    expect(placeText(pf({ source: 'a', entry: 'a.geojson', fact: fact({ count: 3021 }) }), 'data')).toBe('数据 · 将导入 3,021 项')
    expect(placeText(pf({ source: 'a', entry: 'a.geojson', fact: fact({ count: 100, drawn: 80 }) }), 'data')).toBe('数据 · 将导入 100 项 · 能画 80')
    expect(placeText(pf({ source: 'c', entry: 'c.geojson', fact: fact({ count: 86, geometry: 'no', drawn: 0 }) }), 'data')).toBe('表 · 86 行 · 没有位置，只能查表')
    expect(placeText(pf({ source: 'n', entry: 'n.geojson', fact: fact({ count: null }) }), 'data')).toBe('数据 · 读不出数量')
    expect(placeText(pf({ source: 't', entry: 't.pmtiles', reader: 'pmtiles', category: 'bases', fact: fact({ tile: { min: 6, max: 10, format: 'JPEG' } }) }), 'base')).toBe('底图 · 瓦片 · z6–10 · JPEG')
    expect(placeText(pf({ source: 'i', entry: 'i.png', reader: 'image', category: 'levels', fact: fact({ size: { width: 100, height: 50 } }) }), 'base')).toBe('底图 · 图片 · 100×50')
    expect(placeText(pf({ source: 'p', entry: 'p.pdf', category: 'limited' }), 'data')).toBe('将保留原件')
  })
  it('能力受限三种：缺配套文件、只读出一部分、能读但暂不能画；正常的没有', () => {
    expect(limitOf(pf({ source: 'a', entry: 'a.geojson', fact: fact({ missing: ['a.dbf', 'a.prj'] }) }))).toMatchObject({ kind: 'missing', text: '缺 2 个配套文件 · 将保留原件，补齐后可读', detail: ['a.dbf', 'a.prj'] })
    expect(limitOf(pf({ source: 'q', entry: 'p.qgs', fact: fact({ partial: { read: 3, total: 5, problems: ['x 读不了'] } }) }))).toMatchObject({ kind: 'partial', text: '只能读出一部分（3 / 5 个图层）· 将保留原件' })
    expect(limitOf(pf({ source: 'p', entry: 'p.pdf', category: 'limited', fact: fact({ draws: false }) }))).toMatchObject({ kind: 'undrawable' })
    expect(limitOf(pf({ source: 'a', entry: 'a.geojson', fact: fact() }))).toBeNull()
  })
})

describe('可选区分组与「随附给谁」', () => {
  const icons = ['icons/a.png', 'icons/b.png', 'icons/c.png'].map((e, i) => pf({ source: `i${i}`, entry: e, reader: 'image', category: 'levels', candidate: true }))
  const lone = pf({ source: 'pv', entry: 'preview.jpg', reader: 'image', category: 'levels', candidate: true })
  const host = (id: string, entry: string): PlanFile => pf({ source: id, entry, placed: [{ as: 'data', map: { key: 'm' }, level: null }] })
  it('一个目录里 ≥2 份 = 一行文件夹；单个文件一行；不是可选的不出现', () => {
    const g = optionalGroups(view([...icons, lone, host('D', 'places.geojson')]))
    expect(g.map((x) => [x.key, x.folder, x.files.length])).toEqual([['dir:icons', true, 3], ['file:pv', false, 1]])
  })
  it('默认随附给：同目录或上面最近一层目录里「恰好一份」数据；同层有好几份 = 分不清，不替用户选', () => {
    expect(attachHosts(view([host('D', 'places.geojson')]), 'icons').preferred).toBe('D') // 图标在数据所在目录的子目录里
    expect(attachHosts(view([host('D', 'places.geojson'), host('K', 'pois.kmz')]), 'icons').preferred).toBeNull()
    expect(attachHosts(view([host('D', 'data/places.geojson'), host('K', 'pois.kmz')]), 'data/icons').preferred).toBe('D')
    expect(attachHosts(view([host('D', 'other/places.geojson')]), 'icons').preferred).toBe('D') // 整批只有一份数据
    expect(attachHosts(view([host('D', 'a/p.geojson'), host('E', 'b/q.geojson')]), 'icons').preferred).toBeNull()
  })
  it('一组现在的去向：全部随附给同一份 / 几份 / 还没选', () => {
    const g = optionalGroups(view(icons))[0]!
    expect(groupChoice(g)).toEqual({ on: false, hosts: [] })
    const on = optionalGroups(view(icons.map((f) => ({ ...f, placed: [{ as: 'resource' as const, to: 'D' }], attachedTo: ['D'] }))))[0]!
    expect(groupChoice(on)).toEqual({ on: true, hosts: ['D'] })
  })
})

describe('同一张图里几份瓦片底图：分开 / 组合、提示、缺级', () => {
  const tile = (id: string, min: number, max: number, bounds = [0, 0, 1, 1] as [number, number, number, number]) => pf({ source: id, entry: `${id}.pmtiles`, reader: 'pmtiles', category: 'bases', fact: fact({ tile: { min, max, format: 'JPEG', bounds } }) })
  const lv = (key: string, bases: string[]) => ({ ref: { key }, name: key, pending: true, base: null, bases, uvtt: null, native: null, data: [] })
  const v = (levels: ReturnType<typeof lv>[], files: PlanFile[]): PlanView => ({ files, atlases: [{ ref: { key: 'A' }, name: '集', pending: true, folders: [], tree: [{ depth: 0, children: [], item: { id: 'key:m', parent: null, name: '图', ref: { key: 'm' }, pending: true, folder: null, fvtt: null, levels, data: [] } }] }], unplaced: [], problems: [] })
  it('默认分开：每份一层；范围相同且缩放接上只出提示，不自动组合；中间缺的级写出来', () => {
    const c = baseCombos(v([lv('l1', ['T1']), lv('l2', ['T2'])], [tile('T1', 6, 10), tile('T2', 11, 12)]))[0]!
    expect(c.combined).toBe(false)
    expect(c.hint).toContain('没有正式写明')
    expect(c.gaps).toEqual([])
    const gap = baseCombos(v([lv('l1', ['T1']), lv('l2', ['T2'])], [tile('T1', 6, 8), tile('T2', 11, 12)]))[0]!
    expect(gap.hint).toBeNull()
    expect(gap.gaps).toEqual(['z9–10 没有，放大到这一级时用 z8 拉伸显示'])
  })
  it('一层里有 ≥2 份 = 已组合；范围不同不出提示；只有一份底图的图没有这个框', () => {
    expect(baseCombos(v([lv('l1', ['T1', 'T2'])], [tile('T1', 6, 10, [0, 0, 2, 2]), tile('T2', 11, 12)]))[0]).toMatchObject({ combined: true, hint: null })
    expect(baseCombos(v([lv('l1', ['T1'])], [tile('T1', 6, 10)]))).toEqual([])
  })
})
