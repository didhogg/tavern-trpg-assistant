// 返修 J4：宏链接只在同一个模组包里按名字找图。DOTMM 原件里数。
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { isMacroSource, macroSaid, scenesForMacro } from '../../src/core/map/macro-link'
import { fvttTarget, readFvtt } from '../../src/core/map/note-tags'
import { levelWorker, REFERENCE } from '../helpers/foundry-fixtures'

type Row = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- 原件原样读
const pack = (id: string, row: Row): Row => ({ ...row, flags: { 'trpg-assistant': { pack: { id } } } })
const map = { journal: [pack('A', { _id: 'n' }), { _id: 'mine' }], scenes: [pack('A', { _id: 's1', name: ' Level 3-G ' }), pack('B', { _id: 's2', name: 'level 3-g' }), pack('A', { _id: 's3', name: 'Twin' }), pack('A', { _id: 's4', name: 'twin' })] }

describe('宏链接', () => {
  it('只认宏；别的 Foundry 内容不算', () => {
    const source = '@UUID[Macro.abc123]{Level 3-G}'
    expect(isMacroSource(readFvtt(fvttTarget(source))!)).toBe(true)
    expect(['@UUID[Item.abc]{Macro}', '@UUID[Compendium.x.y.Actor.z]'].map(isMacroSource)).toEqual([false, false])
    expect(isMacroSource('@UUID[Compendium.x.macros.Macro.z]')).toBe(true)
  })
  it('同一个包里整名相等才算；别的包同名不跳过去；笔记没有包标记不找', () => {
    expect(scenesForMacro(map, 'n', 'level 3-G')).toEqual(['s1'])
    expect(scenesForMacro(map, 'n', 'Level 3')).toEqual([])
    expect(scenesForMacro(map, 'n', 'Twin')).toEqual(['s3', 's4'])
    expect(scenesForMacro(map, 'mine', 'Level 3-G')).toEqual([])
    expect([macroSaid('Twin', 2), macroSaid('开灯', 0)]).toEqual(['有几张图都叫「Twin」，请在左栏里选', '这是 Foundry 的宏，这里没有叫「开灯」的图'])
  })
})

const DIR = join(REFERENCE, 'tychmaps-dotmm-VTT/packs/adventure')
describe.skipIf(!existsSync(DIR))('DOTMM 原件', () => {
  it('日志里的宏链接：绝大多数在包里找得到同名图，找不到的只是开关宏', async () => {
    const files = new Map(readdirSync(DIR).map((n) => [n, new Blob([new Uint8Array(readFileSync(join(DIR, n)))])])), adventures: Row[] = []
    for await (const [key, value] of (await levelWorker()).read(files)) if (key.startsWith('!adventures!') && !key.slice(12).includes('!')) adventures.push(JSON.parse(value))
    const byId = (rows: Row[]): Row[] => [...new Map(rows.map((r) => [r._id, pack('dotmm', r)])).values()] // 两份冒险文档里是同样的编号，导入按编号只留一份
    const world = { journal: byId(adventures.flatMap((a) => a.journal ?? [])), scenes: byId(adventures.flatMap((a) => a.scenes ?? [])) }
    const links = new Map<string, { note: string; label: string }>()
    for (const j of world.journal) for (const p of j.pages ?? []) for (const m of String(p.text?.content ?? '').matchAll(/@UUID\[Macro\.[^\]]+\]\{([^}]+)\}/g)) links.set(`${j.name}|${p.name}|${m.index}`, { note: j._id, label: m[1]! })
    const got = [...links.values()].map((l) => ({ label: l.label, n: scenesForMacro(world, l.note, l.label).length }))
    expect(got.length).toBeGreaterThan(50)
    expect(got.filter((g) => g.n !== 1).length).toBeLessThan(got.length / 20)
  }, 60000)
})
