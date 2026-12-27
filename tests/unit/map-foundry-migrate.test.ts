/* eslint-disable @typescript-eslint/no-explicit-any -- 场景原样读，不套类型 */
// 单元 3 · B2：旧版场景换当前写法。每种旧写法一个最小例子；做两次一样；新版一个字不动；MAD v13 对 v14 逐对象比。
import { existsSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ONLY_FLOOR, toCurrentScene } from '../../src/core/map/content/foundry-migrate'
import { sceneRectOf, sceneTilesOf } from '../../src/core/map/scene-frame'
import { lostFields } from '../../src/core/map/vtt-kept'
import { analyzeFoundry } from '../../src/core/map/content/foundry-package'
import { folder, levelWorker, SAMPLES } from '../helpers/foundry-fixtures'

type Row = Record<string, any>
const run = (s: Row): Row => toCurrentScene(s).scene as Row
const kept = (x: Row): string[] => (x.flags?.['trpg-assistant']?.kept ?? []).map((k: Row) => k.path)
const old = (x: Row = {}): Row => ({ _id: 'S000000000000001', name: '旧', width: 1000, height: 800, img: 'maps/a.webp', ...x })

describe('旧写法', () => {
  it('img、扁平网格、明暗：补出楼层底图、grid、environment；旧字段还在', () => {
    const s = old({ backgroundColor: '#112233', gridType: 2, grid: 140, gridDistance: 5, gridUnits: 'ft', gridColor: '#000000', gridAlpha: 0.2, darkness: 0.5, globalLight: true, fogExploration: false })
    const got = run(s)
    expect(got.levels).toEqual([{ _id: ONLY_FLOOR, name: '一层', sort: 0, background: { src: 'maps/a.webp', color: '#112233' } }])
    expect(got.grid).toEqual({ type: 2, size: 140, distance: 5, units: 'ft', color: '#000000', alpha: 0.2 })
    expect(got.environment).toEqual({ darknessLevel: 0.5, globalLight: { enabled: true } })
    expect(got.fog).toEqual({ exploration: false, mode: 0 })
    expect([got.img, got.gridType, kept(got)]).toEqual(['maps/a.webp', 2, ['grid']])
  })
  it('只有 background 的：一层，偏移换到场景根的 shift；编号每次一样；没写底图也给一层', () => {
    const s = { _id: 'S000000000000002', name: '中', background: { src: 'b.webp', offsetX: 7, offsetY: -3 }, foreground: 'f.webp' }
    expect(run(s).levels).toEqual([{ _id: ONLY_FLOOR, name: '一层', sort: 0, background: { src: 'b.webp' }, foreground: { src: 'f.webp' } }])
    expect([run(s).shiftX, run(s).shiftY, run({ ...s, shiftX: 0 }).shiftX]).toEqual([7, -3, 0])
    expect(run({ _id: 'S000000000000003', name: '空' }).levels).toHaveLength(1)
    // 手算：留边 100、偏移 40/20 → 底图左上角在 (60,80)，(150,150) 落在底图的 (90,70)
    const at = sceneRectOf(run({ _id: 'S000000000000005', name: '偏', width: 400, height: 400, padding: 0.25, grid: 100, background: { src: 'c.webp', offsetX: 40, offsetY: 20 } }) as never)
    expect([150 - at.x, 150 - at.y]).toEqual([90, 70])
    // 前景高度 = 单层的层顶
    expect(run(old({ foregroundElevation: 35 })).levels[0].elevation).toEqual({ top: 35 })
  })
  it('墙：sense 写法三组数各换各的；没写 sound / move 按普通；改过的原值记下', () => {
    const got = run(old({ walls: [{ _id: 'w1', c: [0, 0, 1, 1], sense: 2, sound: 1, move: 1 }, { _id: 'w2', c: [0, 0, 1, 1], sense: 0 }, { _id: 'w3', c: [0, 0, 1, 1], light: 20, sight: 20, move: 20 }] }))
    expect(got.walls.map((w: Row) => [w.sight, w.light, w.sound, w.move])).toEqual([[10, 10, 20, 20], [0, 0, 20, 20], [20, 20, undefined, 20]])
    expect(kept(got.walls[0])).toEqual(['walls.w1.sound', 'walls.w1.move'])
  })
  it('灯：扁平写法进 config，0° 改 360；旧场景里带 config 的 0° 也改；新场景的 0 不动', () => {
    const got = run(old({ lights: [{ _id: 'l1', x: 1, y: 2, dim: 30, bright: 15, angle: 0, tintColor: '#ff0000', tintAlpha: 0.3 }, { _id: 'l2', config: { angle: 0, dim: 5 } }] }))
    expect(got.lights[0].config).toEqual({ angle: 360, dim: 30, bright: 15, color: '#ff0000', alpha: 0.3 })
    expect(got.lights[1].config.angle).toBe(360)
    expect(kept(got.lights[1])).toEqual(['lights.l2.config.angle'])
    const now = { _id: 'S000000000000004', name: '新', levels: [{ _id: 'a' }], lights: [{ _id: 'l', config: { angle: 0 } }] }
    expect(run(now)).toBe(now)
  })
  it('图块：没转的锚点 0、位置不动；转过的换成中心；画面位置和旧画法一样', () => {
    const tiles = [{ _id: 't1', img: 'a.png', x: 100, y: 50, width: 200, height: 100, rotation: 0 }, { _id: 't2', img: 'b.png', x: 100, y: 50, width: 200, height: 100, rotation: 90, texture: { anchorX: 0.5, anchorY: 0.5 } }]
    const s = old({ tiles }), got = run(s)
    expect(got.tiles.map((t: Row) => [t.x, t.y, t.texture.anchorX, t.texture.src])).toEqual([[100, 50, 0, 'a.png'], [200, 100, 0.5, 'b.png']])
    const place = (x: Row): unknown[] => sceneTilesOf(x as never).map((t) => [t.x, t.y, t.width, t.height, t.px, t.py, t.rotation])
    // 旧画法 = 同样的图块、不写锚点
    // 外框、大小、角度一样；转过的旋转中心也一样（没转的中心在哪不影响画面）
    expect((place(got) as number[][]).map((t) => [t[0], t[1], t[2], t[3], t[6]])).toEqual((place({ ...s, tiles: tiles.map((t) => ({ ...t, texture: { src: t.img } })) }) as number[][]).map((t) => [t[0], t[1], t[2], t[3], t[6]]))
    expect((place(got) as number[][])[1]!.slice(4, 6)).toEqual([200, 100])
  })
  it('棋子、图钉、绘图', () => {
    const got = run(old({ tokens: [{ _id: 'k', img: 't.png', scale: 2, mirrorX: true }], notes: [{ _id: 'n', icon: 'i.svg', iconTint: '#00ff00' }], drawings: [{ _id: 'd', type: 'f', width: 10, height: 20, points: [[0, 0], [3, 4]] }, { _id: 'x', type: 't', width: 1, height: 1, text: '字' }] }))
    expect(got.tokens[0].texture).toEqual({ src: 't.png', scaleX: -2, scaleY: 2 })
    expect(got.notes[0].texture).toEqual({ src: 'i.svg', tint: '#00ff00' })
    expect(got.drawings[1].shape.type).toBe('r')
    expect(got.drawings[0].shape).toEqual({ type: 'p', width: 10, height: 20, radius: null, points: [0, 0, 3, 4] })
  })
  it('Levels 楼层表：分层、按高度归层、交界归上层；坏表按墙高分', () => {
    const got = run(old({ flags: { levels: { sceneLevels: [['0', '9', '地面'], ['10', '19', '二层'], ['-10', '-1', '地下']] } }, walls: [{ _id: 'w1', c: [0, 0, 1, 1], flags: { 'wall-height': { bottom: 0, top: 19 } } }, { _id: 'w2', c: [0, 0, 1, 1] }], tokens: [{ _id: 'k', elevation: 10 }] }))
    const by = (n: string): string => got.levels.find((l: Row) => l.name === n)._id
    expect(got.levels.map((l: Row) => [l.name, l.elevation.bottom, l.elevation.top, !!l.background])).toEqual([['地面', 0, 9, true], ['二层', 10, 19, false], ['地下', -10, -1, false]])
    expect([got.walls[0].levels, got.walls[1].levels, got.tokens[0].level]).toEqual([[by('地面'), by('二层')], undefined, by('二层')])
    const bad = toCurrentScene(old({ flags: { levels: { sceneLevels: [['0', '0', '']] } }, walls: [{ _id: 'a', flags: { 'wall-height': { bottom: -20, top: -1 } } }, { _id: 'b', flags: { 'wall-height': { bottom: 0, top: 9 } } }] }))
    expect([(bad.scene as Row).levels.length, bad.problems[0]]).toEqual([2, expect.stringContaining('按墙的高度分')])
  })
  it('做两次一样', () => {
    const once = run(old({ gridType: 1, grid: 100, walls: [{ _id: 'w', sense: 1 }], tiles: [{ _id: 't', img: 'a', x: 1, y: 1, width: 2, height: 2, rotation: 45 }] }))
    expect(run(once)).toEqual(once)
  })
})

const OLD = join(SAMPLES, 'v13-MAD凡达林只有数据'), NEW = join(SAMPLES, 'v14-MAD凡达林只有数据')
describe.skipIf(!existsSync(OLD) || !existsSync(NEW))('MAD v13 换算后对 v14（作者用官方工具升的同一批图）', () => {
  it('同号场景逐对象比位置、大小、朝向、阻挡', async () => {
    const scenes = async (dir: string): Promise<Map<string, Row>> => { const p = (await analyzeFoundry(await folder(dir), { level: (await levelWorker()).read })).packages[0]!; return new Map(p.maps.map((m) => { const v = p.records.get(m.record)!.value as Row; return [String(v._id), v] })) }
    const was = await scenes(OLD), now = await scenes(NEW)
    const shared = [...was.keys()].filter((k) => now.has(k))
    const diff: Record<string, number> = {}, total: Record<string, number> = {}
    const facts: Record<string, (x: Row) => unknown> = {
      walls: (w) => [w.c, w.door, w.sight, w.light, w.move, w.sound],
      lights: (l) => [l.x, l.y, l.rotation, l.config?.angle, l.config?.dim, l.config?.bright],
      tiles: (t) => [t.x, t.y, t.width, t.height, t.rotation, t.texture?.anchorX, t.texture?.anchorY],
      notes: (n) => [n.x, n.y, n.entryId],
      drawings: (d) => [d.x, d.y, d.shape?.width, d.shape?.height, d.rotation],
      sounds: (s) => [s.x, s.y, s.radius],
    }
    for (const id of shared) {
      const a = run(was.get(id)!), b = now.get(id)!
      for (const [c, f] of Object.entries(facts)) {
        const theirs = new Map(((b[c] ?? []) as Row[]).map((x) => [x._id, x]))
        for (const x of (a[c] ?? []) as Row[]) {
          const y = theirs.get(x._id)
          if (!y) continue
          total[c] = (total[c] ?? 0) + 1
          if (JSON.stringify(f(x)) !== JSON.stringify(f(y))) diff[c] = (diff[c] ?? 0) + 1
        }
      }
    }
    expect([shared.length, total]).toEqual([51, { walls: 14898, tiles: 218, sounds: 295, lights: 608, drawings: 1 }])
    // 差的 5 件是作者在新版里改过的，不是换算：4 段墙在 v13 里本来就是现在的写法（视线、光照 20），v14 改成 0；1 个图块作者转正并挪了位置
    expect(diff).toEqual({ walls: 4, tiles: 1 })
    // 换算本身对不对（作者两版之间改了什么不归插件管）：换出来的值 v13 原件里都有出处
    const at = (l: Row): number[] => [l.elevation?.bottom ?? 0, l.elevation?.top ?? 20], wrong: string[] = []
    for (const id of shared) {
      const raw = was.get(id)!, a = run(raw), add = (k: string): void => { wrong.push(`${raw.name} ${k}`) }
      // 可用的楼层表照表；坏的（上下同值）照墙上写的高度分；都没有 = 单层，顶 = 前景高度
      const sheet = ((raw.flags?.levels?.sceneLevels ?? []) as string[][]).map((r) => [Number(r[0]), Number(r[1])]).filter(([x, y]) => x !== y)
      const walls = new Set(((raw.walls ?? []) as Row[]).map((w) => `${Number(w.flags?.['wall-height']?.bottom)},${Number(w.flags?.['wall-height']?.top)}`))
      if (!(a.levels as Row[]).every((l, i) => (sheet.length ? `${at(l)}` === `${sheet[i]}` : a.levels.length > 1 ? walls.has(`${at(l)}`) : at(l)[1] === (raw.foregroundElevation || 20)))) add('层高')
      if (`${[a.shiftX ?? 0, a.shiftY ?? 0]}` !== `${[raw.shiftX ?? raw.background?.offsetX ?? 0, raw.shiftY ?? raw.background?.offsetY ?? 0]}`) add('偏移')
      if (a.grid?.size !== (raw.grid?.size ?? raw.grid) || a.grid?.distance !== (raw.grid?.distance ?? raw.gridDistance)) add('网格')
      if ((a.environment?.darknessLevel ?? a.darkness ?? 0) !== (raw.environment?.darknessLevel ?? raw.darkness ?? 0)) add('明暗')
      for (const c of [...Object.keys(facts), 'tokens', 'regions']) if (`${((a[c] ?? []) as Row[]).map((x) => x._id)}` !== `${((raw[c] ?? []) as Row[]).map((x) => x._id)}`) add(`${c} 增删`)
    }
    expect(wrong).toEqual([])
    // 底图高度落在楼层之外或之间的两张真图：底图归最近的一层
    const home = (name: string): number => at((run([...was.values()].find((s) => s.name === name)!).levels as Row[]).find((l) => l.background?.src)!)[0]!
    expect([home('27. Empty Bridge'), home('29. The Nematode')]).toEqual([0, -10])
  }, 60_000)
})

// 给 tests/e2e/kernel/old-scenes.mjs 导出换算后的场景：DUMP=<文件> 时才跑。
describe.skipIf(!process.env.DUMP || !existsSync(SAMPLES))('导出换算后的旧场景', () => {
  it('全部样本里的旧版场景', async () => {
    const level = (await levelWorker()).read, out: Row[] = []
    for (const dir of readdirSync(SAMPLES, { withFileTypes: true }).filter((e) => e.isDirectory())) {
      for (const p of (await analyzeFoundry(await folder(join(SAMPLES, dir.name)), { level })).packages) {
        for (const m of p.maps) {
          const raw = p.records.get(m.record)!.value as Row, data = run(raw)
          if (data === raw) continue
          // 换算补出来或改过的字段路径（和 kept 里的路径同一种写法）
          const added = new Set<string>()
          const diff = (a: unknown, b: unknown, path: string): void => {
            if (a === b) return
            if (a === undefined) { added.add(path); return }
            if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of Object.keys(b as Row)) if (k !== 'kept') diff((a as Row)[k], (b as Row)[k], Array.isArray(b) ? `${path}.*` : path ? `${path}.${k}` : k) } else added.add(path)
          }
          diff(raw, data, '')
          out.push({ from: dir.name, name: raw.name, data: { ...data, _id: raw._id ?? 'S000000000000000' }, added: [...added].filter((x) => x && x !== 'flags') })
        }
      }
    }
    writeFileSync(process.env.DUMP!, JSON.stringify(out))
    console.log('DUMPED', out.length)
  }, 300_000)
})

describe('官方类装不下的字段', () => {
  it('读得到、存不下的兼容别名也算丢了，要记原值', () => {
    const after: Row = { _id: 's' }
    Object.defineProperty(after, 'backgroundColor', { get: () => '#999999', enumerable: false })
    expect(lostFields({ _id: 's', backgroundColor: '#999999' }, after).map((x) => [x.path, x.value])).toEqual([['backgroundColor', '#999999']])
  })
})
