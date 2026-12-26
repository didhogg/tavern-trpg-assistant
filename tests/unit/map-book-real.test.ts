/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 真书原件走同一条真导入：先导几张再导整本 = 一次导整本；再导零写入。
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bench, resultOf, type Shelf } from '../helpers/map-bench'
import { importPicks } from '../../src/ui/libview/map-actions'
import { effectScope } from 'vue'
import { useLinks } from '../../src/ui/map-next/related/use-links'
import { parseKey } from '../../src/core/map/refs'
import { outlineOf } from '../../src/core/map/book-plan'

type Row = Record<string, any>
type B = Awaited<ReturnType<typeof bench>>
const X = { set: 'en-official', prop: 'adventure' as const, corpus: '' }
const put = async (b: B, ask: Row, atlas: string) => { const old = b.map.atlasList.find((a) => a.name === atlas); return importPicks(b.map, [{ maps: [], ...ask } as never], { atlas: old ? { id: old._id } : { name: atlas }, parent: null }) }
const whole = (b: B, book: Row, atlas: string) => put(b, { ...book, whole: true }, atlas)
const some = (b: B, maps: string[], book: Row, atlas: string) => put(b, { ...book, maps }, atlas)
const clean = (out: Row): void => { expect(out.failed).toEqual([]) }

// 真书原件（只读；这台机器没有就跳过）
const HOME = '/Users/xxx/DND- reference（DO NO DELETE！）/5etools-src-main/data'
const real = (id: string): Shelf[string] | null => { const f = `${HOME}/adventure/adventure-${id.toLowerCase()}.json`; if (!existsSync(f)) return null; return { head: (JSON.parse(readFileSync(`${HOME}/adventures.json`, 'utf8')) as Row).adventure.find((x: Row) => x.id === id), data: (JSON.parse(readFileSync(f, 'utf8')) as Row).data } }
describe.skipIf(!existsSync(HOME))('真书：分次和一次一样', () => {
  for (const id of ['CoS', 'LMoP', 'LoX']) it(id, async () => {
    const book = real(id)!, set = 'en-official', on = { [`${set}|adventure|${id}`]: book }, at = { ...X, set, corpus: id }, o = outlineOf(book.data)
    const one = await bench(on); clean(await whole(one, at, id)); const want = await resultOf(one)
    const b = await bench(on), kid = [...o.parent][0] ?? [o.order[0]!, o.order[0]!], mains = o.order.filter((k) => !o.players.has(k))
    for (const m of new Set([mains.at(-1)!, kid[0], kid[1], mains[0]!])) clean(await some(b, [m], at, id))
    clean(await whole(b, at, id)); expect(await resultOf(b)).toEqual(want)
    const was = b.raw(); expect((await whole(b, at, id)).changed).toBe(false); expect(b.raw()).toEqual(was)
  }, 60_000)
  it('上级写了不止一张的：不替用户接，那几张图的那一处都在【关联】里找得到', async () => {
    const id = 'CoS', book = real(id)!, at = { ...X, corpus: id }, o = outlineOf(book.data), b = await bench({ 'en-official|adventure|CoS': book }); expect(o.unsure.size).toBeGreaterThan(0)
    clean(await whole(b, at, id)); for (const s of b.map.scenes) await b.map.ensureSources(s._id)
    const key = (s: Row): string => s.flags['trpg-assistant'].libraryMap.map, byKey = new Map(b.map.scenes.map((s) => [key(s), s._id])), layer = new Map(b.map.allLayers.map((l) => [l.id, l.scene]))
    for (const [child, ups] of o.unsure) {
      const holder = { kind: 'scene', scene: byKey.get(child)! } as const, links = effectScope().run(() => useLinks(() => holder))!; await new Promise((r) => setTimeout(r, 0))
      const seen = new Set(links.items.value.flatMap((i) => { const k = parseKey(i.key); return k?.kind === 'feature' ? [layer.get(k.layer)] : [] }))
      expect([...seen].sort()).toEqual(ups.map((u) => byKey.get(u)).sort())
      expect((b.map.scenes.find((s) => s._id === holder.scene) as Row).flags['trpg-assistant'].parent).toBeUndefined()
    }
  }, 60_000)
})
