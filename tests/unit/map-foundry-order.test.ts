/* eslint-disable @typescript-eslint/no-explicit-any -- 原件原样读 */
// 返修 J7：真实原件里，计划里的图照作者文件夹里的次序排。
import 'fake-indexeddb/auto'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { packTree, type PickNode } from '../../src/core/map/content/foundry-import'
import { folder, SAMPLES } from '../helpers/foundry-fixtures'

// 测试环境没有浏览器线程：新库格式用打包好的同一个线程文件读
vi.mock('../../src/core/map/sources/foundry-db/client', async (real) => {
  const orig = await real<typeof import('../../src/core/map/sources/foundry-db/client')>()
  return { ...orig, levelReader: (url: URL, make?: unknown) => (make ? orig.levelReader(url, make as never) : async function* (...a: unknown[]) { const { levelWorker } = await import('../helpers/foundry-fixtures'); yield* ((await levelWorker()).read as (...x: unknown[]) => AsyncIterable<never>)(...a) }) }
})

const dirs = existsSync(SAMPLES) ? readdirSync(SAMPLES).filter((n) => /ADayAt|Zeitgeist/i.test(n) && n.startsWith('v14')) : []

describe.skipIf(!dirs.length)('真实原件', () => {
  it.each(dirs)('%s：同一个文件夹里的图，计划里的先后 = 作者的先后', async (dir) => {
    const b = await bench({}), full = (await b.map.analyzeBatch(await folder(join(SAMPLES, dir)) as never)).analysis!
    const plan = b.map.buildPlan(full, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never)
    const at = plan.maps.map((m) => m.name)
    let groups = 0
    const walk = (list: PickNode[]): void => {
      const own = list.filter((n) => n.map).map((n) => at.indexOf(n.name)).filter((i) => i >= 0)
      if (own.length > 1) { groups++; expect(own, list.map((n) => n.name).join()).toEqual([...own].sort((x, y) => x - y)) }
      list.forEach((n) => walk(n.children))
    }
    walk(packTree(full.picker!.packs[0]!.pkg))
    expect(groups).toBeGreaterThan(0)
  }, 120_000)
})
