// P8-3 2B：从【库】导入的编排（ui/libview/map-actions.ts importPicks）——一本一次落地，失败整本记下、不留半成品，第二本落进同一个新地图集。
import { describe, expect, it, vi } from 'vitest'
import { importPicks, type MapPick } from '../../src/ui/libview/map-actions'

const pick = (corpus: string, maps: string[]): MapPick => ({ set: 'cn-official', prop: 'adventure', corpus, corpusName: corpus, maps })
type Analysis = { vtt: Record<string, { scenes: Array<{ library?: { map: string } }> }>; problems?: string[] }
const analysis = (landed: string[]): Analysis => ({ vtt: { doc: { scenes: landed.map((m) => ({ library: { map: m } })) } }, problems: [] })

function fakeMap(opts: { analyze: (corpus: string, maps: string[]) => Analysis | Error; place?: (n: number) => { first: string | null; atlases: Record<string, string>; problems: string[] } }) {
  const targets: unknown[] = []
  let n = 0
  const map = {
    libraryLocation: (set: string, prop: string, corpus: string, maps?: string[]) => ({ kind: 'library', pack: set, ref: `${prop}:${corpus}`, maps, corpus }),
    analyzeFrom: vi.fn(async (loc: { corpus: string; maps: string[] }) => { const r = opts.analyze(loc.corpus, loc.maps); if (r instanceof Error) throw r; return r }),
    mapView: { scenes: [], positions: [], folders: [] },
    buildPlan: vi.fn((_a: unknown, target: unknown) => { targets.push(target); return { atlases: [], maps: [], levels: [], puts: [] } }),
    validatePlan: vi.fn(() => [] as string[]),
    placePlan: vi.fn(async () => { n++; return opts.place ? opts.place(n) : { first: `scene${n}`, atlases: { atlas1: 'A-1' }, problems: [] } }),
    discardAnalysis: vi.fn(async () => 0),
  }
  return { map: map as never, raw: map, targets }
}

describe('importPicks', () => {
  it('全部落地：张数、第一张图、地图集；第二本落进第一本建的地图集（不重复建集）', async () => {
    const f = fakeMap({ analyze: (_c, maps) => analysis(maps) })
    const out = await importPicks(f.map, [pick('A', ['1', '2']), pick('B', ['3'])], { atlas: { name: '新集' }, parent: null })
    expect(out.landed).toBe(3)
    expect(out.failed).toEqual([])
    expect(out.firstScene).toBe('scene1')
    expect(out.atlasId).toBe('A-1')
    expect(f.targets).toEqual([{ mode: 'new', atlas: { name: '新集' }, parent: null, name: '' }, { mode: 'new', atlas: { id: 'A-1' }, parent: null, name: '' }])
  })
  it('作者这一版没给出的图记为失败，其余照常落地', async () => {
    const f = fakeMap({ analyze: (_c, maps) => analysis(maps.filter((m) => m !== '2')) })
    const out = await importPicks(f.map, [pick('A', ['1', '2'])], { atlas: { id: 'X' }, parent: 'P' })
    expect(out.landed).toBe(1)
    expect(out.failed.map((x) => x.map)).toEqual(['2'])
    expect(f.targets[0]).toEqual({ mode: 'new', atlas: { id: 'X' }, parent: 'P', name: '' })
  })
  it('读取失败：这一本整批记为失败，不落地；别的本不受影响，重试只会传失败的', async () => {
    const f = fakeMap({ analyze: (c, maps) => (c === 'A' ? new Error('读不到资料') : analysis(maps)) })
    const out = await importPicks(f.map, [pick('A', ['1', '2']), pick('B', ['3'])], { atlas: { name: '新集' }, parent: null })
    expect(out.landed).toBe(1)
    expect(out.failed.map((x) => `${x.pick.corpus}:${x.map}:${x.reason}`)).toEqual(['A:1:读不到资料', 'A:2:读不到资料'])
    expect(f.raw.placePlan).toHaveBeenCalledTimes(1)
  })
  it('计划不合法：整本退回并清掉已读的原件（不留半成品）', async () => {
    const f = fakeMap({ analyze: (_c, maps) => analysis(maps) })
    f.raw.validatePlan.mockReturnValueOnce(['地图集重名'])
    const out = await importPicks(f.map, [pick('A', ['1'])], { atlas: { name: '新集' }, parent: null })
    expect(out.landed).toBe(0)
    expect(out.failed[0]!.reason).toBe('地图集重名')
    expect(f.raw.discardAnalysis).toHaveBeenCalledTimes(1)
    expect(f.raw.placePlan).not.toHaveBeenCalled()
  })
  it('取消：中断，不继续下一本', async () => {
    const ctl = new AbortController()
    const f = fakeMap({ analyze: (_c, maps) => { ctl.abort(); return analysis(maps) } })
    await expect(importPicks(f.map, [pick('A', ['1']), pick('B', ['2'])], { atlas: { name: '新集' }, parent: null }, ctl.signal)).rejects.toBeDefined()
    expect(f.raw.analyzeFrom).toHaveBeenCalledTimes(1)
  })
})

describe('整本导：先前导过一部分', () => {
  const whole = { ...pick('A', ['1', '2']), whole: true }
  const run = async (here: string[], outline: { vehicles: string[]; lost: boolean }) => {
    const asked: unknown[] = [], f = fakeMap({ analyze: (_c, maps) => { asked.push(maps); return analysis(maps ?? ['1', '2', ...outline.vehicles]) } })
    const linkBookMaps = vi.fn(async () => undefined)
    Object.assign(f.raw, { scenes: [], bookHere: async () => ({ maps: new Set(here), noWalls: [] }), libraryBookOutline: async () => ({ ...outline, under: [['v', '1']] }), bookAtlas: () => (here.length ? 'OLD' : null), linkBookMaps, beforeImport: () => ({ rollback: () => undefined }) })
    return { out: await importPicks(f.map, [whole], { atlas: { name: '新集' }, parent: null }), asked, targets: f.targets as Array<{ atlas: unknown }>, linkBookMaps }
  }
  it('缺的图连载具一起补，放回原来那个地图集，上下级补接', async () => {
    const got = await run(['1'], { vehicles: ['v'], lost: false })
    expect(got.asked).toEqual([['2', 'v'], ['@notes']])
    expect(got.targets[0]!.atlas).toEqual({ id: 'OLD' })
    expect(got.linkBookMaps).toHaveBeenCalledOnce()
  })
  it('删过的载具图（记录里还在）不再点名要', async () => {
    expect((await run(['1', '2', 'v'], { vehicles: ['v'], lost: false })).asked).toEqual([['@notes']])
  })
  it('载具这次没取到：写明', async () => {
    expect((await run(['1', '2'], { vehicles: [], lost: true })).out.problems).toContain('载具平面图这次没取到，联网后再导一次会补')
  })
})
