// 层级版本（2V）：存法、切换、增删改、降回单版本、旧存档读法。纯函数，不碰存档。
import { describe, expect, it } from 'vitest'
import { baseOf } from '../../src/core/map/base'
import { backgroundOf, playerImageOf, type LevelData } from '../../src/core/map/data'
import { addVersion, currentVersionOf, removeVersion, renameVersion, setCurrentVersion, setVersionPlayer, setVersionSrc, shownBackgroundOf, shownPlayerOf, versionBlocker, versionNameFromFile, versionsOf } from '../../src/core/map/versions'

type Doc = Record<string, unknown>
const level = (extra: Doc = {}): Doc => ({ _id: 'L1', name: '1F', sort: 0, background: { src: 'trpg-asset/aaa.png' }, flags: { 'trpg-assistant': { playerImage: 'trpg-asset/pa.png', georef: undefined } }, ...extra })
const as = (d: Doc): LevelData => d as unknown as LevelData
const flag = (d: Doc): Doc => (d.flags as Record<string, Doc>)['trpg-assistant']!

describe('层级版本 · 读法', () => {
  it('没有 versions = 一个版本：所有旧存档原样可用，当前版本 = null，显示官方底图', () => {
    const l = as(level())
    expect(versionsOf(l)).toEqual([])
    expect(currentVersionOf(l)).toBeNull()
    expect(shownBackgroundOf(l)).toBe('trpg-asset/aaa.png')
    expect(shownPlayerOf(l)).toBe('trpg-asset/pa.png')
  })
  it('versions 读不懂（只有一项、缺编号、第二项缺图、编号重复）= 当没有，原值不动', () => {
    for (const bad of [[{ id: 'a', name: '白天' }], [{ id: 'a', name: '白天' }, { id: 'b', name: '夜晚' }], [{ id: 'a', name: 'x' }, { id: 'a', name: 'y', src: 's' }], 'oops']) {
      const l = level({ flags: { 'trpg-assistant': { versions: bad } } })
      expect(versionsOf(as(l))).toEqual([])
      expect(shownBackgroundOf(as(l))).toBe('trpg-asset/aaa.png')
    }
  })
})

describe('层级版本 · 增改切删', () => {
  it('第一次加版本：建清单（第一项 = 现有底图），新版本排最后并成为当前；官方底图和玩家版原样不动', () => {
    const r = addVersion(level(), { name: '夜晚', src: 'trpg-asset/bbb.png', firstName: '白天' })
    const l = as(r.level)
    expect(versionsOf(l).map((v) => [v.name, v.first, v.src])).toEqual([['白天', true, 'trpg-asset/aaa.png'], ['夜晚', false, 'trpg-asset/bbb.png']])
    expect(backgroundOf(l)).toBe('trpg-asset/aaa.png')
    expect(playerImageOf(l)).toBe('trpg-asset/pa.png')
    expect(currentVersionOf(l)?.id).toBe(r.id)
    expect(shownBackgroundOf(l)).toBe('trpg-asset/bbb.png')
    expect(shownPlayerOf(l)).toBeNull() // 夜晚版还没设玩家版：不借用白天版的
    expect(baseOf(l)).toMatchObject({ kind: 'image', src: 'trpg-asset/bbb.png' })
  })
  it('切回第一张：显示官方底图和玩家版；不是第一张的玩家版各自独立', () => {
    const r = addVersion(level(), { name: '夜晚', src: 'trpg-asset/bbb.png', playerImage: 'trpg-asset/pb.png' })
    const first = versionsOf(as(r.level))[0]!.id
    const back = setCurrentVersion(r.level, first)
    expect(shownBackgroundOf(as(back))).toBe('trpg-asset/aaa.png')
    expect(shownPlayerOf(as(back))).toBe('trpg-asset/pa.png')
    expect(shownPlayerOf(as(r.level))).toBe('trpg-asset/pb.png')
  })
  it('名字：不能为空、同层不重名（忽略大小写和首尾空格）、第一项默认「版本 1」也算占用', () => {
    expect(() => addVersion(level(), { name: ' ', src: 's' })).toThrow('名字不能为空')
    expect(() => addVersion(level(), { name: '版本 1', src: 's' })).toThrow('已有版本')
    const r = addVersion(level(), { name: '夜晚', src: 's', firstName: '白天' })
    expect(() => renameVersion(r.level, r.id, '白天')).toThrow('1F 已有版本「白天」')
    expect(() => renameVersion(r.level, r.id, ' ')).toThrow('名字不能为空')
    expect(versionsOf(as(renameVersion(r.level, r.id, '夜 景'))).at(-1)?.name).toBe('夜 景')
    expect(versionsOf(as(renameVersion(r.level, r.id, '夜晚 '))).at(-1)?.name).toBe('夜晚') // 自己改成原名（带空格）不算重名
  })
  it('换图 / 玩家版：第一张的玩家版写官方那一处，其余写自己名下；第一张换图要走换底图', () => {
    const r = addVersion(level(), { name: '夜晚', src: 'trpg-asset/bbb.png' })
    const [first, night] = versionsOf(as(r.level))
    expect(() => setVersionSrc(r.level, first!.id, 'x')).toThrow('换底图')
    expect(versionsOf(as(setVersionSrc(r.level, night!.id, 'trpg-asset/ccc.png'))).at(-1)?.src).toBe('trpg-asset/ccc.png')
    const p1 = setVersionPlayer(r.level, first!.id, null)
    expect(playerImageOf(as(p1))).toBeNull()
    const p2 = setVersionPlayer(r.level, night!.id, 'trpg-asset/pb.png')
    expect(versionsOf(as(p2)).at(-1)?.player).toBe('trpg-asset/pb.png')
    expect(versionsOf(as(setVersionPlayer(p2, night!.id, null))).at(-1)?.player).toBeNull()
  })
  it('删当前版本 → 切到前一个；删到只剩一个 → 回到单版本（清单和当前版本字段都去掉）', () => {
    let r = addVersion(level(), { name: '夜晚', src: 'trpg-asset/bbb.png', firstName: '白天' })
    r = { level: addVersion(r.level, { name: '雨天', src: 'trpg-asset/ccc.png' }).level, id: r.id }
    const [day, night, rain] = versionsOf(as(r.level))
    expect(currentVersionOf(as(r.level))?.id).toBe(rain!.id)
    const d1 = removeVersion(r.level, rain!.id)
    expect(currentVersionOf(as(d1.level))?.id).toBe(night!.id)
    expect(d1.fileRefs).toEqual(['trpg-asset/ccc.png'])
    const d2 = removeVersion(d1.level, night!.id)
    expect(versionsOf(as(d2.level))).toEqual([])
    expect(flag(d2.level).versions).toBeUndefined()
    expect(flag(d2.level).version).toBeUndefined()
    expect(backgroundOf(as(d2.level))).toBe('trpg-asset/aaa.png')
    expect(day!.first).toBe(true)
    expect(() => removeVersion(d2.level, day!.id)).toThrow('只有一个版本')
  })
  it('删第一张 → 下一张升为第一张：底图和玩家版搬到官方那两处，名字和当前版本跟着', () => {
    const r = addVersion(level(), { name: '夜晚', src: 'trpg-asset/bbb.png', playerImage: 'trpg-asset/pb.png', firstName: '白天' })
    const [day, night] = versionsOf(as(r.level))
    const d = removeVersion(r.level, day!.id)
    expect(versionsOf(as(d.level))).toEqual([]) // 只剩一张 = 单版本
    expect(backgroundOf(as(d.level))).toBe('trpg-asset/bbb.png')
    expect(playerImageOf(as(d.level))).toBe('trpg-asset/pb.png')
    expect(d.fileRefs).toEqual(['trpg-asset/aaa.png', 'trpg-asset/pa.png'])
    // 三个版本删第一张：剩两个，第二张升第一
    const r3 = addVersion(r.level, { name: '雨天', src: 'trpg-asset/ccc.png' })
    const d3 = removeVersion(r3.level, day!.id)
    const vs = versionsOf(as(d3.level))
    expect(vs.map((v) => [v.name, v.first])).toEqual([['夜晚', true], ['雨天', false]])
    expect(backgroundOf(as(d3.level))).toBe('trpg-asset/bbb.png')
    expect(playerImageOf(as(d3.level))).toBe('trpg-asset/pb.png')
    expect(currentVersionOf(as(d3.level))?.name).toBe('雨天')
    expect(night!.id).toBe(vs[0]!.id)
  })
  it('不能加版本：瓦片底图、没有底图', () => {
    expect(versionBlocker(as(level({ background: { src: null } })))).toContain('没有底图')
    expect(versionBlocker(as(level({ flags: { 'trpg-assistant': { tiles: { projection: 'webmercator' } } } })))).toContain('瓦片')
    expect(() => addVersion(level({ background: { src: null } }), { name: 'a', src: 'b' })).toThrow('没有底图')
    expect(versionBlocker(as(level()))).toBeNull()
  })
  it('不动别的字段：配准、瓦片外的其他插件字段、官方字段原样保留', () => {
    const l = level({ flags: { 'trpg-assistant': { georef: { a: 1 }, playerImage: 'p' }, other: { x: 1 } }, elevation: { bottom: 5 } })
    const r = addVersion(l, { name: '夜晚', src: 's' })
    expect(flag(r.level).georef).toEqual({ a: 1 })
    expect((r.level.flags as Doc).other).toEqual({ x: 1 })
    expect(r.level.elevation).toEqual({ bottom: 5 })
  })
})

describe('层级版本 · 默认名', () => {
  it('文件名末词；取不到 = 版本 N', () => {
    expect(versionNameFromFile('tavern-night.png', 2)).toBe('night')
    expect(versionNameFromFile('maps/Cave_Rainy.webp', 2)).toBe('Rainy')
    expect(versionNameFromFile('123.png', 3)).toBe('版本 3')
    expect(versionNameFromFile('.png', 2)).toBe('版本 2')
  })
})
