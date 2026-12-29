import { describe, expect, it, vi } from 'vitest'
import { TrpgDatabase } from '../../src/core/db'
import { KernelSaveService, type KernelRefChecker } from '../../src/core/saves/kernel'
import { defaultCampaignLibrary, entryUnit } from '../../src/library/scopes'
import { kernelCampaignSchema, type KernelActorState, type KernelCampaign, type KernelChange } from '../../src/schemas/kernel'
import { SCHEMA_VERSIONS } from '../../src/schemas/common'
import { RuleRegistry } from '../../src/rules/registry'
import { TrpgError } from '../../src/core/errors'
import { OWNER, setup } from '../helpers/harness'
import { makeRegistry, withDb } from '../helpers/fixtures'

const REF = { set: 'en-official', prop: 'spell', hash: 'fireball' }
const NEW = { ...OWNER, ruleId: 'dnd5e2014', name: 'P3-3 测试' }

function campaign(): KernelCampaign {
  return kernelCampaignSchema.parse({
    rule: 'dnd5e2014',
    kernelVersion: 1,
    library: defaultCampaignLibrary('dnd5e2014', 'en'),
    dataVersion: { official: '1.0', brews: {} },
    actors: [{
      id: 'actor1', name: '测试角色',
      refs: [{ kind: 'spell', ...REF, label: '火球术' }],
      choices: { prepared: ['fireball'] },
      state: { actor: { system: { attributes: { hp: { value: 10 } } } }, items: {}, effects: {} },
      adjustments: { note: '玩家自己的备注' },
      dice: [3, 1],
    }],
    revision: 0,
    undo: [],
  })
}

async function code(promise: Promise<unknown>): Promise<string> {
  try { await promise } catch (error) {
    expect(error).toBeInstanceOf(TrpgError)
    return (error as TrpgError).code
  }
  throw new Error('应当抛出错误')
}

function hp(kernel: KernelCampaign): unknown {
  return (kernel.actors[0].state.actor as { system?: { attributes?: { hp?: { value?: number } } } })?.system?.attributes?.hp?.value
}

describe('P3-3 存档内核段', () => {
  it('绑定规则、保存、关书报缺、开书恢复、读档不丢引用与状态', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      const { save } = await service.startNewCampaign(NEW)
      const closed = new Set<string>()
      const checker: KernelRefChecker = async (refs, library) => refs.map((ref) => {
        if (closed.has(ref.hash)) return { ok: false, ref, reason: 'not-installed' }
        if (library.exclude.includes(entryUnit(ref))) return { ok: false, ref, reason: 'excluded' }
        return { ok: true, ref }
      })
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: checker })
      await kernel.bind(OWNER.ownerKey, campaign())
      await service.saveCurrent(OWNER.ownerKey)
      expect((await service.getSave(save.id))?.snapshot.kernel).toMatchObject({ rule: 'dnd5e2014', revision: 0 })

      expect((await kernel.check(OWNER.ownerKey)).missing).toEqual([])
      const closedLibrary = defaultCampaignLibrary('dnd5e2014', 'en')
      closedLibrary.exclude = [entryUnit(REF)]
      await kernel.setLibrary(OWNER.ownerKey, closedLibrary)
      const missing = await kernel.check(OWNER.ownerKey)
      expect(missing.missing).toMatchObject([{ actorId: 'actor1', actorName: '测试角色', reason: 'excluded', ref: { label: '火球术' } }])
      expect((await kernel.read(OWNER.ownerKey))?.actors[0].refs[0].hash).toBe('fireball')

      await kernel.setLibrary(OWNER.ownerKey, defaultCampaignLibrary('dnd5e2014', 'en'))
      expect((await kernel.check(OWNER.ownerKey)).missing).toEqual([])

      closed.add('fireball')
      expect((await kernel.check(OWNER.ownerKey)).missing[0]).toMatchObject({ reason: 'not-installed' })
      closed.delete('fireball')
      expect((await kernel.check(OWNER.ownerKey)).missing).toEqual([])

      await service.loadSave(OWNER, save.id)
      expect((await kernel.check(OWNER.ownerKey)).missing).toEqual([])
      const loaded = await kernel.read(OWNER.ownerKey)
      expect(loaded?.actors[0]).toMatchObject({ id: 'actor1', choices: { prepared: ['fireball'] }, adjustments: { note: '玩家自己的备注' }, dice: [3, 1] })
      expect(hp(loaded!)).toBe(10)
    })
  })

  it('反复问当前战役只读一次整份数据；这里写、别的窗口写、写到一半撤回，读到的都对', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      await service.startNewCampaign(NEW)
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: async (refs) => refs.map((ref) => ({ ok: true as const, ref })) })
      await kernel.bind(OWNER.ownerKey, campaign())
      const read = vi.spyOn(service, 'getWorkspace'), note = async () => (await kernel.read(OWNER.ownerKey))!.actors[0]!.adjustments.note
      for (let i = 0; i < 10; i++) { await kernel.campaignView(OWNER.ownerKey); await kernel.libraryOf(OWNER.ownerKey) }
      expect(read).toHaveBeenCalledTimes(1)
      const set = (note: string) => (d: Record<string, unknown>) => { const k = structuredClone(d.kernel) as KernelCampaign; k.actors[0]!.adjustments.note = note; k.revision++; return { ...d, kernel: k } }
      await service.updateData(OWNER.ownerKey, set('这里改的'))
      expect(await note()).toBe('这里改的')
      const other = new TrpgDatabase(db.name)
      const row = (await other.workspaces.get(OWNER.ownerKey))!
      await other.workspaces.put({ ...row, data: set('别的窗口改的')(row.data) as typeof row.data, updatedAt: (row.updatedAt ?? 0) + 5 })
      await new Promise((r) => setTimeout(r, 20))
      expect(await note()).toBe('别的窗口改的')
      await db.transaction('rw', db.workspaces, async () => {
        const ws = (await db.workspaces.get(OWNER.ownerKey))!
        await db.workspaces.put({ ...ws, data: set('撤回的')(ws.data) as typeof ws.data, updatedAt: (ws.updatedAt ?? 0) + 9 })
        await kernel.read(OWNER.ownerKey)
        throw new Error('撤回')
      }).catch(() => undefined)
      expect(await note()).toBe('别的窗口改的')
      other.close()
    })
  })

  it('只动地图的写入：不把整份读回来，底本引用照记，人物不作废；动了人物、写失败都不会读到旧的', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      await service.startNewCampaign(NEW)
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: async (refs) => refs.map((ref) => ({ ok: true as const, ref })) })
      await kernel.bind(OWNER.ownerKey, campaign())
      await kernel.read(OWNER.ownerKey)
      const ws = (await service.getWorkspace(OWNER.ownerKey))!, read = vi.spyOn(service, 'getWorkspace'), raw = vi.spyOn(IDBObjectStore.prototype, 'get')
      const map = { refs: [{ map: 'm1', version: 'v1' }, { map: 'm2', version: 'v2' }], scenes: [] }
      await service.putWorkspace({ ...ws, data: { ...ws.data, map } as typeof ws.data }, clock(), true)
      expect(raw).not.toHaveBeenCalled()
      raw.mockRestore()
      await new Promise((r) => setTimeout(r, 20))
      await kernel.read(OWNER.ownerKey)
      expect(read).not.toHaveBeenCalled()
      const row = await db.workspaces.get(OWNER.ownerKey) as { mapRefs?: string[]; data: { map?: unknown } }
      expect(row.data.map).toEqual(map)
      expect(await db.workspaces.where('mapRefs').anyOf(row.mapRefs!).distinct().count()).toBe(1)
      expect(row.mapRefs!.length).toBeGreaterThan(0)
      const changed = structuredClone(ws.data.kernel) as KernelCampaign
      changed.revision++; changed.actors[0]!.adjustments.note = '换了人物'
      await service.putWorkspace({ ...ws, data: { ...ws.data, kernel: changed } }, clock())
      expect((await kernel.read(OWNER.ownerKey))!.actors[0]!.adjustments.note).toBe('换了人物')
    })
  })

  it('规则绑定校验、规则缺失报告、修订号冲突与撤销', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      await service.startNewCampaign(NEW)
      const checker: KernelRefChecker = async (refs) => refs.map((ref) => ({ ok: true, ref }))
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: checker })
      await kernel.bind(OWNER.ownerKey, campaign())
      expect(await code(kernel.bind(OWNER.ownerKey, { ...campaign(), rule: 'coc7' }))).toBe('E_RULE_MISMATCH')

      const emptyRules = new KernelSaveService({ db, campaign: service, rules: new RuleRegistry(), now: clock, checkRefs: checker })
      expect((await emptyRules.check(OWNER.ownerKey)).ruleMissing).toBe(true)

      const change: KernelChange = { action: 'update', type: 'Actor', pack: null, parentUuid: 'Actor.actor1',
        data: { system: { attributes: { hp: { value: 5 } } } } }
      const preview = await kernel.preview(OWNER.ownerKey, [change])
      expect(preview.rows[0]).toMatchObject({ actorId: 'actor1', actorName: '测试角色' })
      expect(hp({ ...campaign(), actors: [{ ...campaign().actors[0], state: preview.rows[0].before as KernelActorState }] })).toBe(10)

      const applied = await kernel.apply(OWNER.ownerKey, [change], preview.revision)
      expect(applied.kernel.revision).toBe(1)
      expect(hp(applied.kernel)).toBe(5)
      expect(await code(kernel.apply(OWNER.ownerKey, [change], preview.revision))).toBe('E_REVISION_CONFLICT')

      const undone = await kernel.undo(OWNER.ownerKey, applied.kernel.revision)
      expect(undone?.kernel.revision).toBe(2)
      expect(hp(undone!.kernel)).toBe(10)
      expect(await kernel.undo(OWNER.ownerKey, undone!.kernel.revision)).toBeNull()
    })
  })

  it('数据版本变了会报告，但引用和状态不动', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      await service.startNewCampaign(NEW)
      const checker: KernelRefChecker = async (refs) => refs.map((ref) => ({ ok: true, ref }))
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: checker,
        currentVersion: () => ({ official: '2.0', brews: {} }) })
      await kernel.bind(OWNER.ownerKey, campaign())
      const check = await kernel.check(OWNER.ownerKey)
      expect(check.dataVersionChanged).toBe(true)
      expect(check.dataVersion).toEqual({ official: '1.0', brews: {} })
      expect((await kernel.read(OWNER.ownerKey))?.actors[0].refs).toHaveLength(1)
    })
  })

  it('版本/覆盖差异逐项列出；保留原样不写；采用现在的走 branch', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      const { save } = await service.startNewCampaign(NEW)
      const checker: KernelRefChecker = async (refs) => refs.map((ref) => ({ ok: true, ref }))
      const base = campaign()
      const override = {
        target: { kind: 'entry', ...REF },
        house: { kind: 'houserule', set: 'cn-brew', prop: 'spell', hash: 'house-1' },
        digest: 'digest-1',
      }
      const bound = { ...base, overrides: [override], dataVersion: { official: '1.0', brews: { 'brew-a': 'a1' } } }
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: checker })
      await kernel.bind(OWNER.ownerKey, bound)
      await service.saveCurrent(OWNER.ownerKey)
      const changed = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: checker,
        currentVersion: () => ({ official: '2.0', brews: { 'brew-a': 'a2', 'brew-b': 'b1' } }),
        currentOverrides: async () => [{ ...override, digest: 'digest-2' }] })
      const check = await changed.check(OWNER.ownerKey)
      expect(check.dataVersionChanged).toBe(true)
      expect(check.dataVersionChanges.official).toEqual({ before: '1.0', after: '2.0' })
      expect(check.dataVersionChanges.brews).toEqual([
        { id: 'brew-a', before: 'a1', after: 'a2', change: 'changed' },
        { id: 'brew-b', before: null, after: 'b1', change: 'added' },
      ])
      expect(check.overridesChanged).toBe(true)
      expect(check.overrideChanges).toMatchObject([{ change: 'changed', before: 'digest-1', after: 'digest-2' }])
      // B-34：版本变了只是一行提示，不改存档；没有"恢复原样 / 采用现在的"
      expect(check.plan.versionChanged).toBe(true)
      expect((await changed.read(OWNER.ownerKey))?.overrides[0].digest).toBe('digest-1')
      expect((await service.getSave(save.id))?.snapshot.kernel).toMatchObject({ dataVersion: { official: '1.0' } })
    })
  })

  it('存档结构太新 / 规则没装：不覆盖当前战役，原文件保留', async () => {
    await withDb(async (db) => {
      const { campaign: service } = await setup(db)
      const { save } = await service.startNewCampaign(NEW)
      const before = await service.getWorkspace(OWNER.ownerKey)
      await db.saves.put({ ...save, schemaVersion: SCHEMA_VERSIONS.save + 1 })
      expect(await code(service.loadSave(OWNER, save.id))).toBe('E_NEWER_DATA')
      expect(await db.saves.get(save.id)).toBeTruthy()
      expect((await service.getWorkspace(OWNER.ownerKey))?.currentSaveId).toBe(before?.currentSaveId)

      const other = { ...save, id: 'save-coc7', ruleId: 'coc7' }
      await db.saves.put(other)
      expect(await code(service.loadSave(OWNER, 'save-coc7'))).toBe('E_RULE_MISSING')
      expect(await db.saves.get('save-coc7')).toBeTruthy()
      expect((await service.getWorkspace(OWNER.ownerKey))?.currentSaveId).toBe(before?.currentSaveId)
    })
  })

  it('保存前现取版本记号与覆盖', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      const { save } = await service.startNewCampaign(NEW)
      const checker: KernelRefChecker = async (refs) => refs.map((ref) => ({ ok: true, ref }))
      const kernel = new KernelSaveService({
        db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: checker,
        currentVersion: () => ({ official: '2.0', brews: { 'brew-b': 'b2' } }),
        currentOverrides: async () => [{ target: { kind: 'entry', ...REF }, house: { kind: 'houserule', set: 'cn-brew', prop: 'spell', hash: 'h2' }, digest: 'd2' }],
      })
      await kernel.bind(OWNER.ownerKey, campaign())
      await service.saveCurrent(OWNER.ownerKey)
      expect(((await service.getSave(save.id))?.snapshot.kernel as KernelCampaign).dataVersion.official).toBe('1.0')
      const result = await kernel.save(OWNER.ownerKey)
      expect(result.changed).toBe(true)
      const saved = (await service.getSave(save.id))?.snapshot.kernel as KernelCampaign
      expect(saved.dataVersion).toEqual({ official: '2.0', brews: { 'brew-b': 'b2' } })
      expect(saved.overrides).toMatchObject([{ digest: 'd2' }])
    })
  })

  it('读档前检查存档槽：只看存档，不动当前战役；precheck 抛错不自动存档/切换', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      const { save } = await service.startNewCampaign(NEW)
      const checker: KernelRefChecker = async (refs, library) => refs.map((ref) => {
        if (library.exclude.includes(entryUnit(ref))) return { ok: false, ref, reason: 'excluded' }
        return { ok: true, ref }
      })
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: checker })
      await kernel.bind(OWNER.ownerKey, campaign())
      await kernel.save(OWNER.ownerKey)

      const closed = defaultCampaignLibrary('dnd5e2014', 'en')
      closed.exclude = [entryUnit(REF)]
      await kernel.setLibrary(OWNER.ownerKey, closed)
      expect((await kernel.check(OWNER.ownerKey)).missing.length).toBeGreaterThan(0)
      // B-20：选书设置是战役级的，存档检查用战役现在的设置，不用存档快照里的副本
      expect((await kernel.checkSave(save.id)).missing.length).toBeGreaterThan(0)
      await kernel.setLibrary(OWNER.ownerKey, defaultCampaignLibrary('dnd5e2014', 'en'))
      expect((await kernel.checkSave(save.id)).missing).toEqual([])

      const before = await service.getWorkspace(OWNER.ownerKey)
      const count = await db.saves.count()
      await expect(service.loadSave(OWNER, save.id, { precheck: async () => { throw new TrpgError('E_NOT_FOUND', '玩家取消') } })).rejects.toBeInstanceOf(TrpgError)
      expect(await db.saves.count()).toBe(count)
      expect((await service.getWorkspace(OWNER.ownerKey))?.savedHash).toBe(before?.savedHash)
    })
  })

  it('撤销上限由设置决定，不写死', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      await service.startNewCampaign(NEW)
      const checker: KernelRefChecker = async (refs) => refs.map((ref) => ({ ok: true, ref }))
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: checker, undoLimit: () => 2 })
      await kernel.bind(OWNER.ownerKey, campaign())
      const change: KernelChange = { action: 'update', type: 'Actor', pack: null, parentUuid: 'Actor.actor1',
        data: { system: { attributes: { hp: { value: 5 } } } } }
      let revision = 0
      for (let i = 0; i < 3; i++) revision = (await kernel.apply(OWNER.ownerKey, [change], revision)).kernel.revision
      expect((await kernel.read(OWNER.ownerKey))?.undo).toHaveLength(2)
      expect(revision).toBe(3)
    })
  })

  it('写入时按战役取已经拆好的人物，不再另取编号对照表', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      await service.startNewCampaign(NEW)
      const checker: KernelRefChecker = async (refs) => refs.map((ref) => ({ ok: true, ref }))
      const asked: Array<[string, string[]]> = []
      const mapped: string[] = []
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: checker,
        mapRef: (ownerKey) => { mapped.push(ownerKey); return () => null },
        compactActors: async (ownerKey, ids) => {
          asked.push([ownerKey, ids])
          return ids.map((id) => ({ id, name: '测试角色', seed: '测试角色', refs: [{ kind: 'spell', ...REF, label: '火球术' }], choices: {},
            state: { actor: { system: { attributes: { hp: { value: 4 } } } }, items: {}, effects: {}, itemAdded: [], itemRemoved: [], effectAdded: [], effectRemoved: [] } }))
        } })
      await kernel.bind(OWNER.ownerKey, campaign())
      const change: KernelChange = { action: 'update', type: 'Actor', pack: null, parentUuid: 'Actor.actor1',
        data: { system: { attributes: { hp: { value: 4 } } } } }
      const written = await kernel.apply(OWNER.ownerKey, [change], 0)
      expect(asked).toEqual([[OWNER.ownerKey, ['actor1']]])
      expect(mapped).toEqual([])
      expect(hp(written.kernel)).toBe(4)
      expect(written.kernel.actors[0].adjustments).toEqual({ note: '玩家自己的备注' })
    })
  })
})

describe('结算内核世界编号', () => {
  it('ownerKey 带冒号和点也能变成 Foundry 认的编号，同一个战役每次一样', async () => {
    const { worldIdOf } = await import('../../src/rules/kernel/runtime')
    const id = worldIdOf('char:龙金劫.png')
    expect(id).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(worldIdOf('char:龙金劫.png')).toBe(id)
    expect(worldIdOf('group:7')).not.toBe(id)
  })

  it('B-20 战役设置：读档、回档不改它；同一战役的分支共用；保存时副本同步；不让工作副本变成未保存', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      const { save } = await service.startNewCampaign(NEW)
      const checker: KernelRefChecker = async (refs) => refs.map((ref) => ({ ok: true, ref }))
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: checker })
      await kernel.bind(OWNER.ownerKey, campaign())
      await kernel.save(OWNER.ownerKey)

      const closed = { ...defaultCampaignLibrary('dnd5e2014', 'en'), exclude: [entryUnit(REF)] }
      await kernel.setLibrary(OWNER.ownerKey, closed)
      const ws = await service.getWorkspace(OWNER.ownerKey)
      expect(service.isDirty(ws!)).toBe(false) // 改设置不算存档改动

      const branch = await service.branch(OWNER.ownerKey, '分支')
      await service.loadSave(OWNER, save.id) // 读回根存档
      expect((await kernel.libraryOf(OWNER.ownerKey)).exclude).toEqual(closed.exclude) // 设置没被读档改回
      await service.loadSave(OWNER, branch.save.id)
      expect((await kernel.libraryOf(OWNER.ownerKey)).exclude).toEqual(closed.exclude) // 分支共用

      await kernel.save(OWNER.ownerKey) // 保存时同步副本
      const saved = await service.getSave(branch.save.id)
      expect((saved?.snapshot.library as { exclude: string[] }).exclude).toEqual(closed.exclude)
    })
  })

  it('战役编号（2026-11-12）：开关静默保存在战役上——读自动存档、自动存档另存、删掉根存档都不会读回旧设置；旧数据按树根接上原设置', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      const { save: root } = await service.startNewCampaign(NEW)
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: async (refs) => refs.map((ref) => ({ ok: true, ref })) })
      await kernel.bind(OWNER.ownerKey, campaign())
      await kernel.save(OWNER.ownerKey)
      const closed = { ...defaultCampaignLibrary('dnd5e2014', 'en'), exclude: ['src:phb'] }
      const exclude = async (): Promise<string[]> => (await kernel.libraryOf(OWNER.ownerKey)).exclude

      // 分支后读档前会写一份自动存档；读这份自动存档：仍是同一个战役，开关照常能改、能读回
      const branch = await service.branch(OWNER.ownerKey, '分支')
      await service.loadSave(OWNER, root.id)
      const auto = (await service.listAuto(OWNER.ownerKey, 'dnd5e2014'))[0]
      expect(auto.campaignId).toBe(root.id)
      await service.loadSave(OWNER, auto.id)
      await kernel.setLibrary(OWNER.ownerKey, closed) // 以前：当前是自动存档时报「先保存一次」
      expect(await exclude()).toEqual(['src:phb'])
      await service.loadSave(OWNER, branch.save.id)
      expect(await exclude()).toEqual(['src:phb'])

      // 删掉根存档：分支还在同一个战役，设置不丢
      await service.deleteSave(root.id)
      expect(await exclude()).toEqual(['src:phb'])

      // 自动存档另存为手动 = 新战役，看到的开关和原来一样，之后各改各的
      const manual = await service.saveAutoAsManual(auto.id)
      await service.loadSave(OWNER, manual.id)
      expect(await exclude()).toEqual(['src:phb'])
      await kernel.setLibrary(OWNER.ownerKey, defaultCampaignLibrary('dnd5e2014', 'en'))
      await service.loadSave(OWNER, branch.save.id)
      expect(await exclude()).toEqual(['src:phb'])
    })
  })

  it('战役编号：旧数据（第 8 版，没有编号）按存档树根接上原来的设置', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      const { save: root } = await service.startNewCampaign(NEW)
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: async (refs) => refs.map((ref) => ({ ok: true, ref })) })
      await kernel.bind(OWNER.ownerKey, campaign())
      await kernel.save(OWNER.ownerKey)
      // 做成旧数据：去掉编号，设置存在旧键 campaignLibrary:<树根>
      const ws = await service.getWorkspace(OWNER.ownerKey)
      const { campaignId: _w, ...oldWs } = ws!
      await db.workspaces.put(oldWs)
      for (const s of await db.saves.toArray()) { const { campaignId: _s, ...old } = s; await db.saves.put(old) }
      await db.setMeta(`campaignLibrary:${root.id}`, { ...defaultCampaignLibrary('dnd5e2014', 'en'), exclude: ['src:mm'] })
      expect((await kernel.libraryOf(OWNER.ownerKey)).exclude).toEqual(['src:mm'])
      expect((await service.getWorkspace(OWNER.ownerKey))?.campaignId).toBe(root.id) // 补上编号后写回
    })
  })

  it('B-34 读档三张清单：没装的包默认建议下载；条目没了单列；本战役关着的放行并可开启；版本变了一行提示', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      await service.startNewCampaign(NEW)
      const second = { set: 'en-official', prop: 'item', hash: 'rope', label: '绳索' }
      const checker: KernelRefChecker = async (refs, library) => refs.map((ref) => {
        if (ref.hash === 'rope') return { ok: false, ref, reason: 'not-found' }
        if (ref.set === 'cn-official') return { ok: false, ref, reason: 'not-installed' }
        if (library.exclude.includes(`src:phb`)) return { ok: true, ref, closed: true, source: 'PHB' }
        return { ok: true, ref, closed: false, source: 'PHB' }
      })
      const base = campaign()
      const withRefs = { ...base, actors: [{ ...base.actors[0], refs: [{ kind: 'spell', ...REF, label: '火球术' }, { kind: 'item', ...second }, { kind: 'item', set: 'cn-official', prop: 'item', hash: 'sword', label: '长剑' }] }] }
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: checker })
      await kernel.bind(OWNER.ownerKey, withRefs)
      await service.saveCurrent(OWNER.ownerKey)
      await kernel.setLibrary(OWNER.ownerKey, { ...defaultCampaignLibrary('dnd5e2014', 'en'), exclude: ['src:phb'] })
      const plan = (await kernel.check(OWNER.ownerKey)).plan
      expect(plan.download).toEqual([{ set: 'cn-official', kind: 'official', refs: 1, labels: ['长剑'] }])
      expect(plan.gone).toEqual([{ set: 'en-official', prop: 'item', hash: 'rope', label: '绳索' }])
      expect(plan.closed).toEqual([{ set: 'en-official', source: 'PHB', refs: 1, labels: ['火球术'] }])
      await kernel.openSources(OWNER.ownerKey, ['PHB'])
      expect((await kernel.check(OWNER.ownerKey)).plan.closed).toEqual([])
      expect((await kernel.libraryOf(OWNER.ownerKey)).include).toContain('src:phb')
    })
  })

  it('B-26 读档检查失败会写日志，再把错误抛出去', async () => {
    await withDb(async (db) => {
      const { campaign: service, clock } = await setup(db)
      await service.startNewCampaign(NEW)
      const logged: Array<{ kind: string; message: string }> = []
      const kernel = new KernelSaveService({ db, campaign: service, rules: makeRegistry(), now: clock, checkRefs: async (refs) => refs.map((ref) => ({ ok: true, ref })), onLog: (e) => logged.push(e) })
      expect(await code(kernel.checkSave('不存在的存档'))).toBe('E_NOT_FOUND')
      expect(logged).toMatchObject([{ kind: 'load-check', message: '没有找到这个存档' }])
    })
  })
})
