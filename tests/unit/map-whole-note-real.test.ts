/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 支线 BUG-3：真书（LMoP）导进来，整张图上直接有所在那一节的说明。
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { importPicks } from '../../src/ui/libview/map-actions'

const HOME = '/Users/xxx/DND- reference（DO NO DELETE！）/5etools-src-main/data'
describe.skipIf(!existsSync(HOME))('真书整图说明', () => {
  it('整本导入：每张图挂正文里装着它的那一节', async () => {
    const book = { head: JSON.parse(readFileSync(`${HOME}/adventures.json`, 'utf8')).adventure.find((x: any) => x.id === 'LMoP'), data: JSON.parse(readFileSync(`${HOME}/adventure/adventure-lmop.json`, 'utf8')).data }
    const b = await bench({ 'en-official|adventure|LMoP': book }), ask = { set: 'en-official', prop: 'adventure', corpus: 'LMoP', maps: [], whole: true } as never
    expect((await importPicks(b.map, [ask], { atlas: { name: 'x' }, parent: null, again: 'overwrite' })).failed).toEqual([])
    const named = (): Record<string, string | null> => Object.fromEntries(b.raw().scenes.map((s: any) => [s.name, s.journal ? b.raw().journal.find((n: any) => n._id === s.journal)?.name ?? '找不到' : null]))
    const got = named()
    // 作者把图放在哪一节就是哪一节
    expect(got).toMatchObject({ 'Cragmaw Hideout': 'Cragmaw Hideout', Phandalin: 'Town Description', 'Wave Echo Cave': 'Wandering Monsters' })
  }, 60_000)
})
