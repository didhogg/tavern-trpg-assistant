/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 人物没了、解除同步以后，脸和名字都在（P8-6A §7）。
//   官方场景类会给没设图的棋子补默认人影（icons/svg/mystery-man.svg）；它只在浏览器的结算小窗里跑，这里在台子的清洗那一步照着补。
import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useAppStore } from '../../src/stores/app'
import { tokenFlags } from '../../src/core/map/token-data'
import { tokenLook } from '../../src/core/map/token-look'
import { useMapTokensStore } from '../../src/stores/map-tokens'
import { useRosterStore } from '../../src/stores/roster'

vi.mock('../../src/ui/kit/confirm', () => ({ askConfirm: async () => true }))
const A = 'sceneaaaaaaaaaaa', STOCK = 'icons/svg/mystery-man.svg', HEAD = 'https://img.test/head.png'

async function table() {
  const b = await bench({}), svc = useAppStore().svc() as any
  const { session } = await svc.backend.kernel.session('bench')
  const official = { call: async (cmd: string, op: any) => {
    const out = await session.call(cmd, op)
    if (cmd === 'mapScene') for (const t of out.tokens ?? []) if (!t.texture?.src) t.texture = { ...t.texture, src: STOCK }
    return out
  } }
  svc.backend.kernel.session = async () => ({ session: official })
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'defaultLevel0000', name: '一层' }], tokens: [], walls: [], flags: {} }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  ;(b.data().kernel as any).actors = [{ id: 'p1', name: '阿岚', adjustments: {}, doc: { img: HEAD } }]
  let disk: any = null
  svc.campaign = new Proxy({}, { get: (_x, k) => (k === 'then' ? undefined : k === 'getWorkspace' ? async () => disk : k === 'putWorkspace' ? async (ws: any) => { disk = ws } : async () => null) })
  const change = (fn: (a: any[]) => any[]) => async () => { disk = structuredClone(b.campaign.workspace); disk.data.kernel.actors = fn(disk.data.kernel.actors); return { workspace: disk } }
  svc.backend.kernelSave = { libraryOf: async () => ({ rule: 'none' }) }
  svc.backend.people = {
    glossary: async () => ({ statuses: [] }), sheet: async () => ({ status: 'complete', result: { flags: {}, effects: [], shellRows: { effects: [] }, system: {} } }),
    undo: change((a) => a.filter((x) => x.id !== 'p1')),
    adjust: async (_k: string, ids: string[], patch: any) => change((a) => a.map((x) => (ids.includes(x.id) ? { ...x, adjustments: { trashed: !!patch.trashed } } : x)))(),
    purge: async (_k: string, ids: string[]) => change((a) => a.filter((x) => !ids.includes(x.id)))(),
  }
  b.map.open(A)
  const tokens = useMapTokensStore(), roster = useRosterStore()
  vi.spyOn(roster, 'refresh').mockResolvedValue(undefined as never)
  roster.rows = [{ id: 'p1', name: '阿岚', img: HEAD, category: 'party', adjustments: {}, classes: [] }] as never
  const id = (await tokens.placePerson('p1', { x: 150, y: 150 }))!
  const token = () => (b.raw() as any).scenes[0].tokens.find((t: any) => t._id === id)
  const faced = () => {
    expect(tokenFlags(token()).personId).toBeUndefined()
    expect(tokenLook(token()).src).toBe(HEAD)
    expect(token().name).toBe('阿岚')
  }
  return { b, tokens, roster, id, token, faced, gone: change((a) => a.filter((x) => x.id !== 'p1')) }
}

describe('脸和名字都在', () => {
  it('放上图时默认人影确实被补上了，画的还是头像', async () => {
    const t = await table()
    expect(t.token().texture.src).toBe(STOCK)
    expect(tokenLook(t.token(), HEAD).src).toBe(HEAD)
  })
  it('解除同步', async () => { const t = await table(); await t.tokens.unlink(A, t.id); t.faced() })
  it('进回收站', async () => { const t = await table(); await t.roster.trashed(['p1'], true); t.faced() })
  it('彻底删除', async () => { const t = await table(); await t.roster.purge(['p1']); t.faced() })
  it('撤销掉人物', async () => { const t = await table(); await t.b.campaign.backendWrite(t.gone); await new Promise((r) => setTimeout(r, 0)); t.faced() })
  it('人没了以后撤销旧的地图步骤：图上的棋子脸和名字都在', async () => {
    const t = await table()
    await t.tokens.moveTo(A, t.id, { x: 650, y: 450 })
    await t.roster.trashed(['p1'], true)
    await t.b.map.undoDraw(); t.faced()
    await t.b.map.redoDraw(); t.faced()
  })
  it('人没了以后撤销旧的地图步骤：收着的也在', async () => {
    const t = await table()
    await t.tokens.foldTeam('party')
    await t.tokens.unfoldTeam('party')
    await t.roster.trashed(['p1'], true)
    await t.b.map.undoDraw()
    const stowed = (t.b.raw() as any).positions.flatMap((p: any) => p.folded ?? [])[0]
    expect(tokenFlags(stowed).personId).toBeUndefined()
    expect([tokenLook(stowed).src, stowed.name]).toEqual([HEAD, '阿岚'])
  })
})
