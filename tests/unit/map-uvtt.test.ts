// P8-F B1：UVTT → 官方场景草稿。样本 = 参考库 HouseOfRest（只读，运行时读，不进仓库；没有就跳过）。
// 对照数一律从样本 JSON 自己数（不写死数量）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 样本是外部 UVTT JSON，按文件原样读字段 */
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { DEFAULT_SCALE, gridOf } from '../../src/core/map/grid'
import { MAP_FLAG } from '../../src/core/map/data'
import { readUvtt, uvttCellSize, uvttFloorGroups, uvttScene, type UvttRead } from '../../src/core/map/uvtt-scene'

const DIR = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据/HouseOfRest/UVTT'
const has = existsSync(DIR)

/** PNG / JPEG / WebP 头里的宽高（node 里没有 createImageBitmap）。 */
function imageSize(b: Uint8Array): { width: number; height: number } {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
  if (b[0] === 0x89) return { width: v.getUint32(16), height: v.getUint32(20) }
  if (b[0] === 0x52) return { width: 1 + (v.getUint16(26, true) & 0x3fff), height: 1 + (v.getUint16(28, true) & 0x3fff) }
  for (let i = 2; i < b.length;) { const m = b[i + 1]!; const len = v.getUint16(i + 2); if (m >= 0xc0 && m <= 0xc3) return { width: v.getUint16(i + 7), height: v.getUint16(i + 5) }; i += 2 + len }
  throw new Error('认不出图片')
}
function read(name: string): { read: UvttRead; raw: Record<string, any> } {
  const text = readFileSync(join(DIR, name), 'utf8')
  const map = readUvtt(text)
  const size = imageSize(map.image.bytes)
  return { read: { fileName: name, bytes: text.length, map, ...size, cellSize: uvttCellSize(map, size)! }, raw: JSON.parse(text) }
}

describe.skipIf(!has)('UVTT → 官方场景（HouseOfRest）', () => {
  const files = has ? readdirSync(DIR).filter((f) => f.endsWith('.dd2vtt')).sort() : []

  it('一份：网格、尺寸、墙门灯都按文件来', () => {
    const { read: r, raw } = read(files.find((f) => /Day_Lvl1/.test(f))!)
    const d = uvttScene([r])
    const ppg = raw.resolution.pixels_per_grid
    expect(r.cellSize).toBe(ppg)
    expect(d.data.grid).toEqual({ type: 1, size: ppg, ...DEFAULT_SCALE })
    // 自带网格 = 导进来就是校准过的；图片左上角就是格线，不设 shiftX / shiftY（map_origin 只用来摆楼层）
    expect((d.data.flags as Record<string, unknown>)[MAP_FLAG]).toEqual({ gridCalibrated: true })
    expect(d.data.shiftX).toBeUndefined()
    expect(d.data.shiftY).toBeUndefined()
    expect(gridOf(d.data)).toMatchObject({ type: 1, size: ppg, distance: DEFAULT_SCALE.distance, units: DEFAULT_SCALE.units, shiftX: 0, shiftY: 0, calibrated: true })
    expect(d.data.width).toBe(raw.resolution.map_size.x * ppg)
    expect(d.data.height).toBe(raw.resolution.map_size.y * ppg)
    expect(d.data.padding).toBe(0)
    // Dungeondraft 导出整张画布的墙，图只是其中一块：外框整个在图外一格以上的段不放（atlas placeableRect），其余裁到图上
    const o = raw.resolution.map_origin, sz = raw.resolution.map_size
    const segs = [...raw.line_of_sight, ...(raw.objects_line_of_sight ?? [])].flatMap((l: Array<{ x: number; y: number }>) => l.slice(1).map((b, i) => [l[i]!, b]))
    const near = segs.filter(([a, b]: Array<{ x: number; y: number }>) => !(Math.max(a!.x, b!.x) - o.x < -1 || Math.min(a!.x, b!.x) - o.x > sz.x + 1 || Math.max(a!.y, b!.y) - o.y < -1 || Math.min(a!.y, b!.y) - o.y > sz.y + 1)).length
    expect(near).toBeLessThan(segs.length)
    expect(d.counts.walls).toBeLessThanOrEqual(near)
    expect(d.counts.walls).toBeGreaterThan(near * 0.9)
    expect(d.notes.join('')).toMatch(/在图片范围外/)
    const inside = (pt: { x: number; y: number }) => pt.x - o.x >= -1 && pt.x - o.x <= sz.x + 1 && pt.y - o.y >= -1 && pt.y - o.y <= sz.y + 1
    const portals = raw.portals.filter((p: any) => inside(p.bounds[0]) && inside(p.bounds[1]))
    expect(d.counts.doors).toBe(portals.filter((p: any) => p.closed).length)
    expect(d.counts.windows).toBe(portals.filter((p: any) => !p.closed).length)
    expect(d.counts.lights).toBe(raw.lights.filter((l: any) => l.range > 0 && inside(l.position)).length)
    const walls = d.data.walls as Array<Record<string, any>>
    const level = (d.data.levels as Array<Record<string, any>>)[0]!
    expect(walls.every((w) => w.levels[0] === level._id && w.c.every((n: number) => Number.isInteger(n)))).toBe(true)
    // 第一扇门：文件坐标（格）减原点 × 每格像素
    const p0 = portals.find((p: any) => p.closed)
    const door = walls.find((w) => w.door === 1)!
    expect(door.c[0]).toBe(Math.round((p0.bounds[0].x - raw.resolution.map_origin.x) * ppg))
    expect(door.c[1]).toBe(Math.round((p0.bounds[0].y - raw.resolution.map_origin.y) * ppg))
    // 灯：范围（格）留给小窗乘官方每格距离；颜色去掉 alpha
    const light = (d.data.lights as Array<Record<string, any>>)[0]!
    const l0 = raw.lights.find((l: any) => l.range > 0 && inside(l.position))
    expect(d.lightCells![light._id]).toBe(l0.range)
    expect(light.config.color).toBe(`#${l0.color.slice(-6).toLowerCase()}`)
    expect(light.hidden).toBe(raw.environment.baked_lighting ? true : undefined)
    expect(d.images[level._id]!.type).toBe('image/png')
  })

  it('八份（日 / 夜 × 四层）：一张图，同一层的日夜同高，名字带 Day / Night', () => {
    const g = uvttFloorGroups(files.map((fileName) => ({ fileName })))
    expect(g.levels).toHaveLength(files.length)
    expect(g.levels.map((l) => l.floor)).toEqual([0, 0, 1, 1, 2, 2, 3, 3])
    expect(g.levels[0]!.name).toBe('第 1 层 · Day')
    expect(g.levels[1]!.name).toBe('第 1 层 · Night')
    expect(g.levels[7]!.name).toBe('第 4 层 · Night')
    expect(g.sceneName).toBe('HouseOfRest_UVTT') // atlas 取文件名原样那段
  })

  it('八份（日 / 夜 × 四层）→ 2V：4 个楼层 × 每层 2 个版本（Day 第一、Night 其余），墙灯只取第一份的', () => {
    const d = uvttScene(files.map((f) => read(f).read))
    const levels = d.data.levels as Array<{ _id: string; name: string }>
    expect(levels.map((l) => l.name)).toEqual(['第 1 层', '第 2 层', '第 3 层', '第 4 层'])
    expect(Object.keys(d.images)).toHaveLength(4)
    expect(Object.keys(d.versionImages ?? {})).toHaveLength(4)
    for (const l of levels) {
      const v = d.versionImages![l._id]!
      expect(v.first).toBe('Day')
      expect(v.others.map((o) => o.name)).toEqual(['Night'])
      expect(d.images[l._id]!.name).toMatch(/Day/)
      expect(v.others[0]!.image.name).toMatch(/Night/)
    }
    expect(d.counts).toMatchObject({ levels: 4, versions: 4 })
    // 墙只属于 4 个楼层（夜晚版没有另算一份），都指着存在的楼层
    const ids = new Set(levels.map((l) => l._id))
    expect((d.data.walls as Array<{ levels: string[] }>).every((w) => ids.has(w.levels[0]!))).toBe(true)
    const day = uvttScene(files.filter((f) => /Day/.test(f)).map((f) => read(f).read))
    // 日夜两套的墙灯一样时不报「不一样」；不一样时如实记
    const diff = d.notes.filter((n) => /不一样/.test(n))
    expect(diff.length).toBeLessThanOrEqual(4)
    expect(d.counts.walls).toBe(day.counts.walls)
    expect(d.counts.lights).toBe(day.counts.lights)
  })

  it('四份白天：普通多层（atlas 原排法），floors 0..3', () => {
    const day = files.filter((f) => /Day/.test(f))
    const d = uvttScene(day.map((f) => read(f).read))
    expect(d.floors).toEqual([0, 1, 2, 3])
    expect((d.data.levels as unknown[]).length).toBe(4)
    expect(Object.keys(d.images)).toHaveLength(4)
    const ids = new Set((d.data.levels as Array<{ _id: string }>).map((l) => l._id))
    expect((d.data.walls as Array<{ levels: string[] }>).every((w) => ids.has(w.levels[0]!))).toBe(true)
  })
})

describe('UVTT 读取拒收', () => {
  it('坏 JSON / 缺尺寸：中文原因', () => {
    expect(() => readUvtt('{')).toThrow(/不是有效的 JSON/)
    expect(() => readUvtt('{"resolution":{}}')).toThrow(/地图大小/)
  })
})
