/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 单元 3 · B2：Sablewood 真包走真导入。计数、两个模组先后导各指各的、重开 / 整份存档导出再导进空库 / 只带几张图复制。
import 'fake-indexeddb/auto'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { folder, SAMPLES } from '../helpers/foundry-fixtures'
import { OTHER_OWNER, OWNER, setup } from '../helpers/harness'
import { fileStoreOf } from '../../src/core/files/file-store'
import { restorePackage } from '../../src/core/map/content/foundry-inputs'
import { storedNotes } from '../../src/core/map/content/foundry-import'
import { analyzeFoundry, selectDocuments, selectedOriginals } from '../../src/core/map/content/foundry-package'
import { sliceForExport } from '../../src/core/map/library/export'
import { packMaps, unpackMaps } from '../../src/core/map/library/transfer'
import { exportSaves } from '../../src/core/transfer/exporter'
import { importSaves } from '../../src/core/transfer/importer'
import { readSaveFile } from '../../src/core/transfer/saveFile'
import { TrpgDatabase } from '../../src/core/db'
import type { ImportInput } from '../../src/core/map/content/import'

// 新库的读法换成测试里跑打包好的那个后台线程
vi.mock('../../src/core/map/sources/foundry-db/client', async (real) => {
  const orig = await real() as Record<string, any>
  return { ...orig, levelReader: (url: URL, make?: unknown) => (make ? orig.levelReader(url, make) : async function* (...a: unknown[]) { const { levelWorker } = await import('../helpers/foundry-fixtures'); yield* ((await levelWorker()).read as any)(...a) }) }
})

type Row = Record<string, any>
const DIR = join(SAMPLES, 'v14-Sablewood整本冒险带棋子')
/** as = 只改清单里的模组编号另存的一份。读进内存：单测线程里读盘的 Blob 不能传给后台线程。 */
async function inputs(as?: string): Promise<ImportInput[]> {
  return Promise.all((await folder(DIR)).map(async (x) => {
    const bytes = await (x.file as Blob).arrayBuffer()
    if (!as || !x.path.endsWith('/module.json')) return { path: x.path, file: new Blob([bytes]) }
    return { path: x.path, file: new Blob([JSON.stringify({ ...JSON.parse(new TextDecoder().decode(bytes)), id: as })]) }
  }))
}
type Bench = Awaited<ReturnType<typeof bench>>
async function place(b: Bench, as?: string): Promise<void> {
  const a = (await b.map.analyzeBatch(await inputs(as) as never)).analysis!
  await b.map.placePlan(a, b.map.buildPlan(a, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never), { open: false })
}
const packId = (x: Row): string | undefined => x.flags?.['trpg-assistant']?.pack?.id
/** 一个模组的图钉、正文链接指着谁：不许指到别的模组上；指到图和日志的要在自己这份里。 */
function links(map: Row, mod: string): { pins: number; home: number; foreign: string[] } {
  const all = [...map.scenes, ...map.journal] as Row[], owner = new Map(all.map((d) => [d._id as string, packId(d)]))
  const foreign: string[] = []
  let pins = 0, home = 0
  for (const d of all.filter((x) => packId(x) === mod)) {
    for (const p of d.notes ?? []) { pins++; const n = map.journal.find((j: Row) => j._id === p.entryId); if (n && packId(n) === mod && (!p.pageId || n.pages.some((g: Row) => g._id === p.pageId))) home++; else if (owner.has(p.entryId)) foreign.push(`${d.name} 图钉`) }
    for (const page of d.pages ?? []) for (const m of String(page.text?.content ?? '').matchAll(/@UUID\[(Scene|JournalEntry)\.([A-Za-z0-9]{16})/g)) {
      if (owner.get(m[2]!) === mod) home++
      else if (owner.has(m[2]!)) foreign.push(`${d.name} 正文 ${m[1]}`)
    }
  }
  return { pins, home, foreign }
}
/** 存下的其余资料 + 各条场景、日志来源 → 原记录。 */
async function restored(db: TrpgDatabase, map: Row, mod: string): Promise<unknown[]> {
  const text = async (s: Row): Promise<any> => JSON.parse(new TextDecoder().decode((await fileStoreOf(db).get(s.files.find((f: Row) => f.path === s.entry).hash))!.bytes))
  const mine = (map.sources as Row[]).filter((s) => s.package?.id === mod), values = new Map<string, any>()
  for (const s of mine) if (s.uses.some((u: Row) => u.as === 'data')) values.set(s.package.uid, await text(s))
  for (const s of mine) if (s.uses.some((u: Row) => u.as === 'notes')) for (const [uid, v] of storedNotes(await text(s))) values.set(uid, v)
  return restorePackage(await text(mine.find((s) => s.reader === 'fvtt-pack')!), values)
}

import { nothingToWrite, withoutSkipped } from '../../src/core/map/content/vtt-plan'
import { hitObjects, sceneView } from '../../src/core/map/scene-view'

describe.skipIf(!existsSync(DIR))('Sablewood', () => {
  it('整包导过再导、默认跳过：判定和落地用同一个，没有要写的；改成另存就有', async () => {
    const b = await bench({})
    await place(b)
    const a = (await b.map.analyzeBatch(await inputs() as never)).analysis!, plan = b.map.buildPlan(a, { mode: 'new', atlas: { name: '' }, parent: null, name: '' } as never)
    const rows = (await b.map.vttBatch(a, plan)).rows, old = await b.map.nothingNew(a)
    const left = (r: typeof rows): boolean => !nothingToWrite(b.map.withoutRepeatedNotes(withoutSkipped(plan, r), old))
    expect([rows.length, left(rows), left(rows.map((x, i) => (i ? x : { ...x, action: 'copy' as const })))]).toEqual([9, false, true])
    expect(!nothingToWrite(b.map.withoutRepeatedNotes(withoutSkipped(plan, rows), new Set()))).toBe(true) // 笔记有新内容时照样能写
  }, 120_000)
  it('自带图标的图钉照作者的大小：0 Lobby 写的 150，点图标边上也算点中', async () => {
    const p = (await analyzeFoundry(await inputs(), { level: (await (await import('../helpers/foundry-fixtures')).levelWorker()).read })).packages[0]!
    const lobby = p.maps.map((m) => p.records.get(m.record)!.value).find((v) => /Lobby/.test(String(v.name)))!
    const view = sceneView(lobby as never, { level: (lobby.levels as Row[] | undefined)?.[0]?._id ?? '', limited: false, marks: new Set() })
    const pins = view.items.filter((i) => i.category === 'pin' && i.art?.size === 150), at = pins[0]!.shape as { x: number; y: number }
    expect(pins.length).toBeGreaterThan(0)
    expect(hitObjects([pins[0]!], at.x + 70, at.y, 8, 0)).toHaveLength(1)
    expect(hitObjects([pins[0]!], at.x + 90, at.y, 8, 0)).toHaveLength(0)
  }, 120_000)
  it('9 张图、15 篇笔记、图片页指到已存文件、图钉到页；重开和整份存档导进空库后还原得回；只带几张图复制不带其余资料', async () => {
    const b = await bench({})
    await place(b)
    const map = b.raw() as Row, mod = packId(map.scenes[0])!
    const p = (await analyzeFoundry(await inputs(), { level: (await (await import('../helpers/foundry-fixtures')).levelWorker()).read })).packages[0]!
    const want = [...selectedOriginals(p, selectDocuments(p, { maps: 'all' })!)].map((x) => x.value)
    expect([map.scenes.length, map.journal.length]).toEqual([9, 15])
    const pages = (map.journal as Row[]).flatMap((n) => n.pages).filter((x) => x.type === 'image')
    expect([pages.length, pages.filter((x) => String(x.src).startsWith('trpg-asset/')).length]).toEqual([10, 10])
    expect(links(map, mod)).toMatchObject({ pins: 16, foreign: [] })
    expect((map.scenes as Row[]).flatMap((s) => s.notes ?? []).every((x) => (map.journal as Row[]).some((j) => j._id === x.entryId && (!x.pageId || j.pages.some((g: Row) => g._id === x.pageId))))).toBe(true)
    // 重开
    b.load(map)
    expect(await restored(b.db, b.raw() as Row, mod)).toEqual(want)
    // 整份存档导出，导进空库
    const from = await setup(new TrpgDatabase('sable-from')), to = await setup(new TrpgDatabase('sable-to'))
    await from.db.blobs.bulkPut(await b.db.blobs.toArray())
    await from.campaign.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: '甲战役' })
    await from.campaign.updateData(OWNER.ownerKey, (d) => ({ ...d, map }))
    const { workspace } = await from.campaign.saveCurrent(OWNER.ownerKey)
    const { blob } = await exportSaves({ db: from.db, now: from.clock, appVersion: '1.0.0' }, { type: 'save', saveId: workspace.currentSaveId! })
    const file = await readSaveFile(blob)
    await importSaves({ db: to.db, campaign: to.campaign, now: to.clock, hasRule: () => true }, file, { owner: OTHER_OWNER, selectedIds: [workspace.currentSaveId!] })
    const back = (await to.db.saves.toArray()).find((s) => (s.snapshot as Row).map)!.snapshot as Row
    expect(await restored(to.db, back.map, mod)).toEqual(want)
    expect([back.map.scenes.length, back.map.journal.length, links(back.map, mod).foreign]).toEqual([9, 15, []])
    // 带两张有图钉的图复制走：它们的图钉笔记跟着，不带其余资料和别的图
    const picked = (map.scenes as Row[]).filter((s) => s.notes?.length).slice(0, 2)
    const { block } = sliceForExport(map, picked.map((s) => ({ id: s._id, base: true, notes: true, state: false })), () => undefined)
    const copy = (await unpackMaps(await packMaps(b.db, block, { bases: [], versions: [], objects: [] }, 'test'), false, () => undefined))!.block as Row
    expect(copy.scenes.map((s: Row) => s.name).sort()).toEqual(picked.map((s) => s.name).sort())
    expect((copy.sources as Row[]).map((s) => s.reader)).not.toContain('fvtt-pack')
    expect((copy.sources as Row[]).map((s) => s.package.uid).sort()).toEqual(picked.map((s) => s.flags['trpg-assistant'].pack.record).sort())
    const ids = new Set((copy.journal as Row[]).map((n) => n._id))
    expect((copy.scenes as Row[]).flatMap((s) => s.notes ?? []).every((x) => ids.has(x.entryId))).toBe(true)
  }, 120_000)

  it('改了清单编号的另一份先导、原包后导：各指各的；删掉一张有图钉的再导，接回自己那份', async () => {
    const b = await bench({})
    await place(b, 'other-mod')
    await place(b)
    const mod = packId((b.raw() as Row).scenes.at(-1))!
    const check = (): void => { for (const m of ['other-mod', mod]) { const got = links(b.raw() as Row, m); expect([got.pins, got.foreign]).toEqual([16, []]); expect(got.home).toBeGreaterThan(16) } }
    check()
    const lobby = (b.raw() as Row).scenes.find((s: Row) => packId(s) === mod && s.notes?.length === 2)
    await b.map.remove(lobby._id)
    await place(b)
    check()
  }, 120_000)
})
