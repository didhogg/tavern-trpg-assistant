// P8-F B1：UVTT → 官方场景草稿。样本 = 参考库 HouseOfRest（只读，运行时读，不进仓库；没有就跳过）。
// 对照数一律从样本 JSON 自己数（不写死数量）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 样本是外部 UVTT JSON，按文件原样读字段 */
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { DEFAULT_SCALE, gridOf } from '../../src/core/map/grid'
import { MAP_FLAG } from '../../src/core/map/data'
import { readUvtt, uvttCellSize, uvttFloorGroups, uvttBuildings, uvttScene, type UvttRead } from '../../src/core/map/uvtt-scene'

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
  const raw = JSON.parse(text)
  return { read: { fileName: name, bytes: text.length, map, ...size, cellSize: uvttCellSize(map, size)!, raw }, raw }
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
    expect((d.data.flags as Record<string, unknown>)[MAP_FLAG]).toMatchObject({ gridCalibrated: true })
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
    // 门两端都在图内的整段放；跨边界的留可见那段（这里只会比「两端都在内」多，不会少）
    const portals = raw.portals.filter((p: any) => inside(p.bounds[0]) && inside(p.bounds[1]))
    expect(d.counts.doors).toBeGreaterThanOrEqual(portals.filter((p: any) => p.closed).length)
    expect(d.counts.windows).toBeGreaterThanOrEqual(portals.filter((p: any) => !p.closed).length)
    expect(d.counts.lights).toBe(raw.lights.filter((l: any) => inside(l.position)).length)
    // 图外没放的逐项记着原件位置
    const left = (d.data.flags as any)[MAP_FLAG].kept as Array<{ path: string; why: string }>
    expect(left.filter((x) => x.path.startsWith('lights/')).length).toBe(raw.lights.filter((l: any) => !inside(l.position)).length)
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
    const l0 = raw.lights.find((l: any) => inside(l.position))
    expect(d.lightCells![light._id]).toBe(l0.range)
    expect(light.config.color).toBe(`#${l0.color.slice(-6).toLowerCase()}`)
    // 烘焙只记在这一版的环境里，灯不藏
    expect(light.hidden).toBeUndefined()
    expect(d.versionImages![level._id]!.first.environment).toMatchObject({ baked: !!raw.environment.baked_lighting, ambient: raw.environment.ambient_light })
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

  it('八份（日 / 夜 × 四层）→ 4 个楼层 × 2 版：一样的墙灯配成一份，不一样的各归各版，一个不丢', () => {
    const reads = files.map((f) => read(f))
    const d = uvttScene(reads.map((r) => r.read))
    const levels = d.data.levels as Array<{ _id: string; name: string }>
    expect(levels.map((l) => l.name)).toEqual(['第 1 层', '第 2 层', '第 3 层', '第 4 层'])
    expect(Object.keys(d.images)).toHaveLength(4)
    expect(d.counts).toMatchObject({ levels: 4, versions: 4 })
    for (const [floor, l] of levels.entries()) {
      const v = d.versionImages![l._id]!
      expect([v.first.name, ...v.others.map((o) => o.name)]).toEqual(['Day', 'Night'])
      expect(d.images[l._id]!.name).toMatch(/Day/)
      expect(v.others[0]!.image.name).toMatch(/Night/)
      // 每一版看到的灯（共用 + 只属于它的）= 那份原件自己的灯，按强度、颜色、范围逐盏对
      const [day, night] = [`Day_Lvl${floor + 1}`, `Night_Lvl${floor + 1}`].map((n) => reads[files.findIndex((f) => f.includes(n))]!)
      for (const [version, r] of [[v.first, day], [v.others[0]!, night]] as const) {
        const o = r!.raw.resolution.map_origin, sz = r!.raw.resolution.map_size
        const want = r!.raw.lights.filter((x: any) => x.position.x - o.x >= -1 && x.position.x - o.x <= sz.x + 1 && x.position.y - o.y >= -1 && x.position.y - o.y <= sz.y + 1).map((x: any) => `${Math.min(1, 0.05 * x.intensity).toFixed(3)} #${x.color.slice(-6).toLowerCase()} ${x.range}`).sort()
        const seen = (d.data.lights as any[]).filter((x) => x.levels[0] === l._id && (x.flags[MAP_FLAG].versions ?? [version.id]).includes(version.id))
        expect(seen.map((x) => `${x.config.alpha.toFixed(3)} ${x.config.color} ${d.lightCells![x._id]}`).sort()).toEqual(want)
        expect(version.environment).toMatchObject({ ambient: r!.raw.environment.ambient_light })
        // 共用的那份记着两份原件里的位置
        for (const x of seen) expect(x.flags[MAP_FLAG].kept.map((k: any) => k.file).includes(r!.read.fileName)).toBe(true)
      }
    }
    // 日夜墙相同 → 只有一份，不写版本归属
    const one = uvttScene(files.filter((f) => /Day/.test(f)).map((f) => read(f).read))
    expect((d.data.walls as any[]).length).toBe((one.data.walls as any[]).length)
    expect((d.data.walls as any[]).some((w) => w.flags[MAP_FLAG].versions)).toBe(false)
  })

  it('两段完全一样的墙 + 一版只有一段 = 一段共用、一段归那一版', () => {
    const line = [{ x: 1, y: 1 }, { x: 2, y: 1 }]
    const map = (lines: typeof line[]) => ({ origin: { x: 0, y: 0 }, size: { x: 4, y: 4 }, image: { bytes: new Uint8Array(1), type: 'image/png' as const }, polylines: lines, portals: [], lights: [], ambientLight: null, bakedLighting: false })
    const of = (fileName: string, lines: typeof line[]): UvttRead => ({ fileName, bytes: 1, width: 400, height: 400, cellSize: 100, map: map(lines) })
    const d = uvttScene([of('Hall_Day_Lvl1.dd2vtt', [line, line]), of('Hall_Night_Lvl1.dd2vtt', [line])])
    const walls = d.data.walls as any[], day = d.versionImages![(d.data.levels as any[])[0]._id]!.first.id
    expect(walls.map((w) => w.flags[MAP_FLAG].versions)).toEqual([undefined, [day]])
    expect(walls[0].flags[MAP_FLAG].kept.map((k: any) => k.file)).toEqual(['Hall_Day_Lvl1.dd2vtt', 'Hall_Night_Lvl1.dd2vtt'])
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

describe('楼层名照作者的层号（返修 J8）', () => {
  const names = (...list: string[]): string[] => uvttFloorGroups(list.map((fileName) => ({ fileName: `${fileName}.uvtt` }))).levels.map((l) => l.name)
  it('0 层起编号的照写；地下室写地下几层；从 1 起的不变', () => {
    expect(names('TMRev_SA_Lvl0', 'TMRev_SA_Lvl1', 'TMRev_SA_Lvl2')).toEqual(['第 0 层', '第 1 层', '第 2 层'])
    expect(names('keep_F1', 'keep_B1', 'keep_F2')).toEqual(['地下 1 层', '第 1 层', '第 2 层'])
    expect(names('keep_B2', 'keep_B1')).toEqual(['地下 2 层', '地下 1 层'])
    expect(names('inn_1', 'inn_2')).toEqual(['第 1 层', '第 2 层'])
  })
  it('有自己名字的照名字；有一份没层号也没名字，整栋按次序', () => {
    expect(names('keep_Basement', 'keep_L1', 'keep_LvlR')).toEqual(['Basement', '第 1 层', 'LvlR'])
    expect(names('hut', 'hut_3')).toEqual(['第 1 层', '第 2 层'])
  })
  it('同一层分几版的：层名照层号', () => {
    expect(names('mill_Lvl0_Day', 'mill_Lvl0_Night', 'mill_Lvl1_Day', 'mill_Lvl1_Night')).toEqual(['第 0 层 · Day', '第 0 层 · Night', '第 1 层 · Day', '第 1 层 · Night'])
  })
})

describe('哪几份是同一座楼', () => {
  const of = (fileName: string, size = 4, ox = 0, walls = 1) => ({ fileName, map: { origin: { x: ox, y: 0 }, size: { x: size, y: size }, polylines: Array.from({ length: walls }, (_, i) => [{ x: i, y: 0 }, { x: i, y: 1 }]) } })
  const groups = (...files: Array<ReturnType<typeof of>>): string[][] => uvttBuildings(files).map((b) => b.files.map((f) => f.fileName).sort()).sort()
  it('开头同一个词、各带数字的两座不相干建筑不合', () => {
    expect(groups(of('Forest Encounter 1'), of('Forest Temple 2'))).toEqual([['Forest Encounter 1'], ['Forest Temple 2']])
  })
  it('只有光秃数字：图幅和原点一样才合', () => {
    expect(groups(of('Dungeon 1', 4, 0, 1), of('Dungeon 2', 6, 0, 2))).toEqual([['Dungeon 1'], ['Dungeon 2']])
    expect(groups(of('Dungeon 1', 4, 0, 1), of('Dungeon 2', 4, 3, 2))).toEqual([['Dungeon 1'], ['Dungeon 2']])
    expect(groups(of('Dungeon 1', 4, 0, 1), of('Dungeon 2', 4, 0, 2))).toEqual([['Dungeon 1', 'Dungeon 2']])
  })
  it('写明楼层的合，日夜版一起；图幅不同也行', () => {
    expect(groups(of('Keep_Day_Lvl1'), of('Keep_Night_Lvl1'), of('Keep_Day_Lvl2', 6), of('Keep Roof', 3), of('Annex_Lvl1'))).toEqual([['Annex_Lvl1'], ['Keep Roof', 'Keep_Day_Lvl1', 'Keep_Day_Lvl2', 'Keep_Night_Lvl1']])
    expect(groups(of('Inn 1F'), of('Inn 2F', 5))).toEqual([['Inn 1F', 'Inn 2F']])
  })
  it('没写楼层、形状又不同的两版不合；形状一样的合', () => {
    expect(groups(of('Cave_Day', 4, 0, 1), of('Cave_Night', 4, 0, 2))).toEqual([['Cave_Day'], ['Cave_Night']])
    expect(groups(of('Cave_Day'), of('Cave_Night'))).toEqual([['Cave_Day', 'Cave_Night']])
  })
  // §5.6 工作二：没有楼名的
  it('只写楼层、没有楼名：同目录同网格的是一栋；各种写法一样', () => {
    for (const names of [['Level 1', 'Level 2', 'Level 3'], ['Lvl1', 'Lvl2', 'Lvl3'], ['1F', '2F', '3F'], ['Floor 1', 'Floor 2', 'Floor 3'], ['Basement', 'Level 1', 'Roof'], ['1st Floor', '2nd Floor', '3rd Floor']]) {
      for (const order of [names, [...names].reverse(), [names[1]!, names[2]!, names[0]!]]) expect(groups(...order.map((n, i) => of(n, 4 + i))), names.join()).toEqual([[...names].sort()])
    }
  })
  it('只写楼层和日夜：两层各两版', () => {
    const names = ['Level 1 Day', 'Level 1 Night', 'Level 2 Day', 'Level 2 Night']
    for (const order of [names, [...names].reverse(), [names[2]!, names[0]!, names[3]!, names[1]!]]) {
      expect(groups(...order.map((n) => of(n)))).toEqual([names])
      const plan = uvttFloorGroups(order.map((fileName) => ({ fileName }))).levels
      expect(new Set(plan.map((p) => p.floor)).size).toBe(2)
    }
  })
  it('有楼名的照楼名分；没有楼名、楼层又撞上的分开，不当成日夜版', () => {
    expect(groups(of('Tavern Level 1'), of('Castle Level 2'))).toEqual([['Castle Level 2'], ['Tavern Level 1']])
    expect(groups(of('Level 1'), of('Lvl 1'))).toEqual([['Level 1'], ['Lvl 1']])
    expect(groups(of('Level 1'), of('Lvl 1'), of('Level 2'))).toEqual([['Level 1'], ['Level 2'], ['Lvl 1']])
    expect(groups(of('Level 1'), of('Level 2'), of('Tavern Level 1'))).toEqual([['Level 1', 'Level 2'], ['Tavern Level 1']])
  })
  it('只有光秃数字、没有楼名：图幅和原点都一样才合', () => {
    expect(groups(of('1', 4, 0, 1), of('2', 4, 0, 2))).toEqual([['1', '2']])
    expect(groups(of('1', 4, 0, 1), of('2', 6, 0, 2))).toEqual([['1'], ['2']])
    expect(groups(of('1', 4, 0, 1), of('2', 4, 3, 2))).toEqual([['1'], ['2']])
  })
})
