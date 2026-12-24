// 挑一次东西的规矩（稿 §5.5.1、§5.5.8）。
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { askOne, createPick, type PickJob, type Picked } from '../../src/stores/pick'

const p = (key: string): Picked => ({ key, name: key, to: { kind: 'actor', actor: key } })
function setup(more: Partial<PickJob> = {}) {
  const version = ref(1), page = ref('map'), wrote: string[][] = [], pick = createPick({ version, page }); let closed = 0
  const job: PickJob = { title: '给「黑龙酒馆」加关联', done: '加上', many: true, state: (k) => (k === '在了' ? 'here' : k === '自己' ? 'self' : k === '书' ? { no: '笔记放不到书上' } : null), finish: (l) => { wrote.push(l.map((x) => x.key)) }, lost: () => null, ...more }
  pick.start(job, () => { closed++ })
  return { pick, version, page, wrote, job, closed: () => closed }
}
describe('勾', () => {
  it('有先后，再点去掉；勾不了的写原因，点了没用', () => {
    const { pick } = setup(); for (const k of ['甲', '乙', '在了', '自己', '书', '丙', '乙']) pick.toggle(p(k))
    expect(pick.picked.value.map((x) => x.key)).toEqual(['甲', '丙']); expect(['在了', '自己', '书', '甲'].map(pick.why)).toEqual(['已经在这里', '就是它自己', '笔记放不到书上', ''])
  })
  it('只能勾一个的：再勾就换成它；双击只留它，勾不了的双击不动', () => { const { pick } = setup({ many: false }); pick.toggle(p('甲')); pick.toggle(p('乙')); expect(pick.picked.value.map((x) => x.key)).toEqual(['乙']); const b = setup().pick; b.toggle(p('甲')); expect(b.only(p('在了'))).toBe(false); expect(b.only(p('乙'))).toBe(true); expect(b.picked.value.map((x) => x.key)).toEqual(['乙']) })
  it('一个都没勾，收尾是灰的', async () => { const { pick, wrote, closed } = setup(); expect(pick.ready.value).toBe(false); expect(await pick.finish()).toBe(false); expect(wrote).toEqual([]); expect(closed()).toBe(0) })
})
describe('收尾、退出', () => {
  it('一次写进去，关掉那一页', async () => { const { pick, wrote, closed } = setup(); pick.toggle(p('甲')); pick.toggle(p('乙')); expect(await pick.finish()).toBe(true); expect(wrote).toEqual([['甲', '乙']]); expect(closed()).toBe(1); expect(pick.job.value).toBeNull() })
  it('没存上：停在这一页，勾的都在，写原因，能再按', async () => {
    let bad = true; const { pick, closed } = setup({ finish: () => { if (bad) throw new Error('磁盘满了') } }); pick.toggle(p('甲')); expect(await pick.finish()).toBe(false)
    expect([pick.error.value, pick.picked.value.length, pick.ready.value, closed()]).toEqual(['没存上：磁盘满了', 1, true, 0]); bad = false; expect(await pick.finish()).toBe(true)
  })
  it('取消、自己关掉、换战役、去别的页：都不写', () => {
    for (const end of [(s: ReturnType<typeof setup>) => s.pick.cancel(), (s: ReturnType<typeof setup>) => s.pick.left(s.job), (s: ReturnType<typeof setup>) => { s.version.value++ }, (s: ReturnType<typeof setup>) => { s.page.value = 'home' }]) { const s = setup(); s.pick.toggle(p('甲')); end(s); expect(s.pick.job.value).toBeNull(); expect(s.pick.picked.value).toEqual([]); expect(s.wrote).toEqual([]) }
  })
  it('写到一半换了战役：不关别人的页，勾的不留', async () => { let go = (): void => {}; const { pick, version, closed } = setup({ finish: () => new Promise<void>((r) => { go = r }) }); pick.toggle(p('甲')); const w = pick.finish(); version.value++; go(); await w; expect(pick.job.value).toBeNull(); expect(closed()).toBe(1) })
  it('在地图页上挑：结束以后各处马上当没在挑', () => { const s = setup(); expect(s.pick.onMap.value).toBe(false); s.pick.start(s.job, () => {}, 'map'); expect(s.pick.onMap.value).toBe(true); s.pick.cancel(); expect(s.pick.onMap.value).toBe(false) })
  it('只挑一个就交回来：再勾换成它，按收尾才算；取消、关掉、换战役都是没挑', async () => {
    const o = { title: '换成…', done: '换成它', state: () => null, lost: () => null }
    const ask = (end: (s: { pick: ReturnType<typeof createPick>; version: { value: number }; job: PickJob }) => unknown): Promise<Picked | null> => { const version = ref(1), pick = createPick({ version, page: ref('map') }); let job!: PickJob; const r = askOne((j) => { job = j; pick.start(j, () => {}) }, o); pick.toggle(p('甲')); pick.toggle(p('乙')); void end({ pick, version, job }); return r }
    expect((await ask((s) => s.pick.finish()))?.key).toBe('乙'); expect(await ask((s) => s.pick.cancel())).toBeNull(); expect(await ask((s) => s.pick.left(s.job))).toBeNull(); expect(await ask((s) => { s.version.value++ })).toBeNull()
  })
  it('要加的那个没了：收尾变灰，写原因；勾着的没了：去掉，写一句', async () => {
    const gone = ref(false), left = ref(['甲', '乙']), { pick } = setup({ lost: () => (gone.value ? '「黑龙酒馆」已经不在了' : null), has: (k) => left.value.includes(k) }); pick.toggle(p('甲')); pick.toggle(p('乙'))
    left.value = ['乙']; await nextTick(); expect(pick.picked.value.map((x) => x.key)).toEqual(['乙']); expect(pick.note.value).toBe('「甲」已经不在了，去掉了'); gone.value = true; expect(pick.ready.value).toBe(false); expect(pick.lost.value).toBe('「黑龙酒馆」已经不在了')
  })
})
