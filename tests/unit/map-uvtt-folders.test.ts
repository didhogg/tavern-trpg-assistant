/* eslint-disable @typescript-eslint/no-explicit-any -- 原件原样读 */
// 返修 J8、J9：分两个文件夹的白天、夜晚合成一张图，楼层照作者的层号；合不了的名字带文件夹名。真实原件。
import 'fake-indexeddb/auto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { readUvtt, uvttScene } from '../../src/core/map/uvtt-scene'
import { REFERENCE } from '../helpers/foundry-fixtures'

const ROOT = join(REFERENCE, 'WDH_05b_TrollskullManorRevisited_SummerAutumn- VTT/FoundryVTT')
const folders = ['Disrepair_Day_NoLight', 'Disrepair_Night_Light']
const read = (folder: string, as = `pack/${folder}`) => readdirSync(join(ROOT, folder)).filter((n) => n.endsWith('.dd2vtt')).map((n) => ({ path: `${as}/${n}`, file: new File([readFileSync(join(ROOT, folder, n))], n) }))
const texts = new Map<string, string>(existsSync(ROOT) ? folders.flatMap((f) => readdirSync(join(ROOT, f)).filter((n) => n.endsWith('.dd2vtt')).map((n) => [`pack/${f}/${n}`, readFileSync(join(ROOT, f, n), 'utf8')] as const)) : [])
const plan = async (input: unknown[]) => {
  const b = await bench({}), full = (await b.map.analyzeBatch(input as never)).analysis!
  const got = b.map.buildPlan(full, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never)
  return { b, full, got }
}

describe.skipIf(!existsSync(ROOT))('两个文件夹的同一栋楼', () => {
  it('10 份合成一张图：五层照作者的层号，每层白天、夜晚两版；调换次序结果一样', async () => {
    const input = folders.flatMap((f) => read(f))
    for (const order of [input, [...input].reverse()]) {
      const { got } = await plan(order)
      expect(got.maps.map((m) => m.name)).toEqual(['TMRev_SA'])
      // 落地用的就是这一个函数
      const scene = uvttScene(order.map((x) => { const text = texts.get(x.path)!, map = readUvtt(text), cell = JSON.parse(text).resolution.pixels_per_grid as number; return { fileName: x.file.name, bytes: x.file.size, map, width: map.size.x * cell, height: map.size.y * cell, cellSize: cell } }))
      const levels = scene.data.levels as Array<{ _id: string; name: string }>
      expect(levels.map((l) => l.name)).toEqual(['第 0 层', '第 1 层', '第 2 层', '第 3 层', '第 4 层'])
      for (const l of levels) expect([scene.versionImages![l._id]!.first.name, ...scene.versionImages![l._id]!.others.map((v) => v.name)]).toEqual(['Day NoLight', 'Night Light'])
    }
  }, 120_000)
  it('同一层分不清版别（两份白天）：各建各的，名字带上文件夹名', async () => {
    const { got } = await plan([...read(folders[0]!), ...read(folders[0]!, 'pack/备份')])
    expect(got.maps.map((m) => m.name).sort()).toEqual(['TMRev_SA · Disrepair_Day_NoLight', 'TMRev_SA · 备份'])
  }, 120_000)
  it('两栋楼各一个文件夹、名字只有层号：各自照单独导入那样，不拆成单层', async () => {
    const [a, b] = read(folders[0]!), as = (dir: string) => [a!, b!].map((x, i) => ({ path: `pack/${dir}/Lvl${i + 1}.dd2vtt`, file: new File([x.file], `Lvl${i + 1}.dd2vtt`) }))
    for (const order of [[...as('Inn'), ...as('Mill')], [...as('Inn'), ...as('Mill')].reverse()]) {
      const { got } = await plan(order)
      expect([got.maps.length, got.levels.length]).toEqual([2, 2 * 2])
    }
  }, 120_000)
  it('两个文件夹各有白天、夜晚两版、图幅不同：两张图，各两版，不拆开', async () => {
    const text = readFileSync(join(ROOT, folders[0]!, readdirSync(join(ROOT, folders[0]!)).find((n) => n.endsWith('.dd2vtt'))!), 'utf8')
    const small = JSON.stringify({ ...JSON.parse(text), resolution: { ...JSON.parse(text).resolution, map_size: { x: 9, y: 9 } } })
    const two = (dir: string, body: string) => ['cave_day', 'cave_night'].map((n) => ({ path: `pack/${dir}/${n}.dd2vtt`, file: new File([body], `${n}.dd2vtt`) }))
    const { got } = await plan([...two('甲', text), ...two('乙', small)])
    expect(got.maps.map((m) => m.name).sort()).toEqual(['cave · 甲', 'cave · 乙'].sort())
  }, 120_000)
  it('上级文件夹不同的不合', async () => {
    const { got } = await plan([...read(folders[0]!, `甲/${folders[0]}`), ...read(folders[1]!, `乙/${folders[1]}`)])
    expect(got.maps).toHaveLength(2)
  }, 120_000)
})
