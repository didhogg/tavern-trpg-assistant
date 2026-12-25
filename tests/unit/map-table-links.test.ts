// 谁连着谁（P8-rendering 支线 2 返工，指令 §5）：三条结构规则。预期照指令写，列名、表名都是自造的。
import { describe, expect, it } from 'vitest'
import { carries, chosenLinks, commonPrefix, linkKey, tableLinks, targetKey, type LinkTable } from '../../src/core/map/content/table-links'

const table = (label: string, columns: string[], rows: Array<Array<string | number>>, more: Partial<LinkTable> = {}): LinkTable => ({
  source: label, item: 'rows', label, columns: columns.map((c) => ({ key: c, name: c })), own: ['id', 'name'].filter((c) => columns.includes(c)),
  rows: rows.map((r, i) => { const value = Object.fromEntries(columns.map((c, k) => [c, r[k] ?? ''])); return { id: columns.includes('id') ? String(value.id) : `#${i}`, name: String(value.name ?? ''), value } }), ...more,
})
const rooms = table('某镇-rooms', ['id', 'name'], [[1, '前厅'], [2, '后厨'], [3, '阁楼']])
const said = (links: ReturnType<typeof tableLinks>) => links.map((l) => [l.col, l.auto === null ? '问' : l.to[l.auto]!.name, l.to.map((t) => t.name)])

describe('列名带不带表名', () => {
  it('按大小写、下划线拆词，单复数算同一个；整个表名强过最后一个词；中文直接看有没有', () => {
    expect([carries('roomId', 'rooms'), carries('home_room', 'Rooms'), carries('oldRoom', 'guest_rooms'), carries('GuestRoomIds', 'guest_rooms'), carries('owner', 'rooms')]).toEqual([2, 2, 1, 2, 0])
    expect([carries('所在仓库', '仓库'), carries('库', '仓库')]).toEqual([2, 0])
    expect([commonPrefix(['某镇-rooms', '某镇-folk']), commonPrefix(['rooms', 'roots']), commonPrefix(['仅一张'])]).toEqual(['某镇-', '', ''])
  })
})

describe('三条规则', () => {
  it('编号列带表名 = 自动连；不带 = 列出来问，默认不连', () => {
    const folk = table('某镇-folk', ['id', 'name', 'room', 'place', 'height'], [[1, '甲', 1, 2, 3], [2, '乙', 2, 3, 1], [3, '丙', 3, 1, 2]])
    const links = tableLinks([rooms, folk])
    expect(said(links).filter((x) => x[0] === 'room')).toEqual([['room', '某镇-rooms', ['某镇-rooms', '某镇-folk'].filter((n) => n === '某镇-rooms')]])
    expect(links.filter((l) => l.auto === null).map((l) => l.col).sort()).toEqual(['height', 'place'])
    expect(chosenLinks(links, undefined).map((x) => x.col)).toEqual(['room'])
  })
  it('用户勾了才连；取消认准的也算数', () => {
    const folk = table('folk', ['id', 'name', 'place', 'rooms'], [[1, '甲', 2, 1], [2, '乙', 3, 2], [3, '丙', 1, '[1,2]']])
    const links = tableLinks([table('rooms', ['id', 'name'], [[1, '前厅'], [2, '后厨'], [3, '阁楼']]), folk]), place = links.find((l) => l.col === 'place')!, auto = links.find((l) => l.col === 'rooms')!
    expect(auto.auto).toBe(0)
    const picked = { [linkKey(place)]: targetKey(place.to.find((t) => t.name === 'rooms')!), [linkKey(auto)]: '' }
    expect(chosenLinks(links, picked)).toEqual([{ source: 'folk', item: 'rows', col: 'place', to: { source: 'rooms', item: 'rows' } }])
  })
  it('值是对方的名字、每个值那边只有一个 = 自动连；重名的、不到九成的只列出来', () => {
    const rows = (v: string[]) => v.map((x, i) => [i + 1, `人${i}`, x])
    const by = (v: string[], to = rooms) => tableLinks([to, table('folk', ['id', 'name', '常去'], rows(v))]).filter((l) => l.col === '常去')
    expect(said(by(['前厅', '后厨', '阁楼']))).toEqual([['常去', '某镇-rooms', ['某镇-rooms']]])
    expect(said(by(['前厅', '后厨', '阁楼'], table('rooms', ['id', 'name'], [[1, '前厅'], [2, '后厨'], [3, '阁楼'], [4, '阁楼']])))).toEqual([['常去', '问', ['rooms']]])
    const half = by(['前厅', '后厨', '别处', '远方'])[0]!
    expect([half.auto, half.to[0]!.hits, half.to[0]!.total]).toEqual([null, 2, 4])
  })
  it('两张表带得上的程度一样 = 不自动连；整个表名带得上的强过只带最后一个词的；没有名字的列表不当目标', () => {
    const a = table('guest_rooms', ['id', 'name'], [[1, '甲'], [2, '乙']]), b = table('store_rooms', ['id', 'name'], [[1, '丙'], [2, '丁']]), cells = table('cells', ['id'], [[1], [2]])
    const folk = table('folk', ['id', 'name', 'room'], [[1, '子', 1], [2, '丑', 2]]), of = (extra: LinkTable[]) => tableLinks([a, b, cells, ...extra, folk]).find((l) => l.col === 'room')!
    const tie = of([])
    expect([tie.auto, tie.to.some((t) => t.name === 'cells')]).toEqual([null, false])
    const whole = of([table('rooms', ['id', 'name'], [[1, '戊'], [2, '己']])])
    expect(whole.to[whole.auto!]!.name).toBe('rooms')
  })
  it('图上的地点和同一批的表对得一样多：只列表', () => {
    const places = table('某镇', ['id', 'name'], [[1, '前厅'], [2, '后厨'], [3, '阁楼']], { place: true, source: 'geo', own: [] })
    const folk = table('folk', ['id', 'name', 'room'], [[1, '甲', 1], [2, '乙', 2], [3, '丙', 3]])
    expect(tableLinks([rooms, folk, places]).find((l) => l.col === 'room')!.to.map((t) => t.source)).not.toContain('geo')
  })
})
describe('中文写的编号列', () => {
  const t = (label: string, names: string[], cols: string[], values: Array<Record<string, string>>): LinkTable => ({ source: label, item: 'rows', label, columns: cols.map((k) => ({ key: k, name: k })), own: ['名称'], rows: values.map((v, i) => ({ id: `#${i}`, name: names[i]!, value: v })) })
  it('「房屋编号」指着房屋的「编号」：认准连上；自己的「编号」不拿去连别人', () => {
    const houses = t('房屋', ['甲屋', '乙屋', '丙屋'], ['编号', '名称'], [{ 编号: '7', 名称: '甲屋' }, { 编号: '8', 名称: '乙屋' }, { 编号: '9', 名称: '丙屋' }])
    const people = t('人员', ['张', '王', '李'], ['编号', '名称', '房屋编号', '年龄'], [{ 编号: '1', 名称: '张', 房屋编号: '8', 年龄: '30' }, { 编号: '2', 名称: '王', 房屋编号: '7', 年龄: '41' }, { 编号: '3', 名称: '李', 房屋编号: '9', 年龄: '52' }])
    const l = tableLinks([houses, people])
    expect(l.map((x) => [x.table, x.col, x.auto === null ? null : x.to[x.auto]!.name])).toEqual([['人员', '房屋编号', '房屋']])
  })
})

describe('编号列叫什么都行（照内容认）', () => {
  it('对方每行都有、一个不重的列就能当目标：带表名自动连，数字对得上但看不出指向的列出来问；自己排号的那一列不拿去连', () => {
    const houses = table('houses', ['档号', 'name', '层数'], [[11, '甲宅', 2], [12, '乙宅', 2], [13, '丙宅', 1]])
    const folk = table('folk', ['卡号', 'name', 'house_no', '积分'], [[11, '甲', 11, 13], [12, '乙', 13, 13], [13, '丙', 12, 11], [14, '丁', 11, 12]])
    const links = tableLinks([houses, folk])
    expect(said(links)).toEqual([['house_no', 'houses', ['houses']], ['积分', '问', ['houses']]])
  })
  it('一一对应的指向列带着表名，不当成自己排号', () => {
    const folk = table('folk', ['house_no', 'name'], [[1, '甲'], [2, '乙'], [3, '丙']])
    expect(said(tableLinks([table('houses', ['档号', 'name'], [[1, '甲宅'], [2, '乙宅'], [3, '丙宅']]), folk]))).toEqual([['house_no', 'houses', ['houses']]])
  })
})
