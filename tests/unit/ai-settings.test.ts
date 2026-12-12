import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import { defaultAiSettings, effectiveCompact, effectiveRecursion, pruneAiSettings, readAiSettings, type AiSettings } from '../../src/ai/settings'
import { migrateRecord } from '../../src/core/migrate'
import type { Services } from '../../src/core/services'
import type { Workspace } from '../../src/schemas/campaign'
import { SCHEMA_VERSIONS } from '../../src/schemas/common'
import { useAiStore } from '../../src/stores/ai'
import { useCampaignStore } from '../../src/stores/campaign'
import { useToastStore } from '../../src/stores/toast'
import { withDb } from '../helpers/fixtures'
import { OWNER, setup } from '../helpers/harness'

const sample = (): AiSettings => ({
  ...defaultAiSettings(),
  enabled: true,
  mode: 'semi',
  rules: { 'people/party': 'constant', 'people/npc': 'mention' },
  semiPool: 'save+library',
  semiKinds: ['spell', 'monster'],
  preset: 'balanced',
  presetTweaks: { balanced: { rules: { 'people/enemy': 'names' }, pool: 'save' } },
  overrides: { 'actor/a1': { mode: 'constant', lastVisible: 'constant' }, 'actor/a2/spell': { mode: 'off', keys: ['火球术'], scanDepth: 3, sticky: null } },
  manualSnapshot: { 'actor/a1': { mode: 'mention' } },
  channel: { position: 0, depth: 4, role: 1, scanDepth: 2, sticky: 1, recursion: 'one', compact: false, chapterLimit: 5000, diceResults: false, tableShow: 'both' },
  bannedKeys: ['贵族'],
})

describe('AI 开关表：读', () => {
  it('旧存档没有这一格 → 默认：总开关关、手动、仅存档池，不报问题', () => {
    for (const raw of [undefined, null]) {
      const { settings, problems } = readAiSettings(raw)
      expect(settings).toEqual(defaultAiSettings())
      expect(settings).toMatchObject({ enabled: false, mode: 'manual', semiPool: 'save', overrides: {} })
      expect(problems).toEqual([])
    }
  })

  it('完整的表原样读回', () => {
    const s = sample()
    expect(readAiSettings(JSON.parse(JSON.stringify(s)))).toEqual({ settings: s, problems: [] })
  })

  it('坏了的单项只换回默认，别的照留，并列出坏项', () => {
    const raw = {
      ...sample(),
      mode: '不认识',
      overrides: { 'actor/a1': { mode: 'constant' }, 'actor/a2': { mode: '乱写' } },
      rules: { 'people/party': 'constant', 'people/npc': 42 },
      channel: { position: 9, depth: 4, role: 1, scanDepth: -1, sticky: 1, recursion: false },
      futureField: { keep: true },
    }
    const { settings, problems } = readAiSettings(raw)
    expect(settings.mode).toBe('manual')
    expect(settings.enabled).toBe(true)
    expect(settings.overrides).toEqual({ 'actor/a1': { mode: 'constant' } })
    expect(settings.rules).toEqual({ 'people/party': 'constant' })
    expect(settings.channel).toEqual({ ...defaultAiSettings().channel, depth: 4, role: 1, sticky: 1, recursion: 'off' })
    expect(problems.sort()).toEqual(['channel.position', 'channel.scanDepth', 'mode', 'overrides.actor/a2', 'rules.people/npc'].sort())
  })

  it('旧存档的连锁开 / 关：开（当时的默认值）读成跟模式默认，关读成不连锁（P11-2）', () => {
    expect(readAiSettings({ channel: { recursion: true } }).settings.channel.recursion).toBeNull()
    expect(readAiSettings({ channel: { recursion: false } }).settings.channel.recursion).toBe('off')
    expect(readAiSettings({ channel: { recursion: '乱写' } }).problems).toEqual(['channel.recursion'])
  })

  it('连锁与去累赘写法：没单独设就跟模式（自动 / 半自动省 token，手动原样）；单独设了按设的', () => {
    const d = defaultAiSettings()
    expect([effectiveRecursion(d), effectiveCompact(d)]).toEqual(['all', false])
    for (const mode of ['semi', 'auto'] as const) expect([effectiveRecursion({ ...d, mode }), effectiveCompact({ ...d, mode })]).toEqual(['off', true])
    const set = { ...d, mode: 'auto' as const, channel: { ...d.channel, recursion: 'one' as const, compact: false } }
    expect([effectiveRecursion(set), effectiveCompact(set)]).toEqual(['one', false])
  })

  it('整格不是对象 → 全部默认并报告', () => {
    expect(readAiSettings('坏了')).toEqual({ settings: defaultAiSettings(), problems: ['ai'] })
  })
})

describe('AI 开关表：清掉没了主人的设置', () => {
  it('彻底清除的人物的设置全部去掉；还在的（含回收站里的）和不属于人物的保留', () => {
    const out = pruneAiSettings(sample(), new Set(['a1']))
    expect(Object.keys(out.overrides)).toEqual(['actor/a1'])
    expect(out.rules).toEqual(sample().rules)
    expect(out.manualSnapshot).toEqual({ 'actor/a1': { mode: 'mention' } })
  })

  it('预设微调里属于已清除人物的规则也去掉', () => {
    const s = { ...sample(), presetTweaks: { balanced: { rules: { 'actor/gone': 'off' as const, 'people/npc': 'names' as const } } } }
    expect(pruneAiSettings(s, new Set(['a1', 'a2'])).presetTweaks).toEqual({ balanced: { rules: { 'people/npc': 'names' } } })
  })

  it('没有可清的 → 原对象不变', () => {
    const s = sample()
    expect(pruneAiSettings(s, new Set(['a1', 'a2']))).toBe(s)
  })
})

describe('存档格式第 10 版', () => {
  it('第 9 版的当前数据与存档升到第 10 版，内容一个字不改', () => {
    const data = { kernel: { actors: [{ id: 'a1' }] }, library: { x: 1 }, note: '备注' }
    expect(migrateRecord('workspace', { schemaVersion: 9, data })).toEqual({ schemaVersion: SCHEMA_VERSIONS.workspace, data })
    expect(migrateRecord('save', { schemaVersion: 9, snapshot: data })).toEqual({ schemaVersion: SCHEMA_VERSIONS.save, snapshot: data })
    expect(SCHEMA_VERSIONS.workspace).toBeGreaterThanOrEqual(10)
  })

  it('开关表跟着存档走：保存、改动、读档后回到存档时的样子；分支带上', async () => {
    await withDb(async (db) => {
      const { campaign } = await setup(db)
      await campaign.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: 'AI 开关' })
      const saved = sample()
      await campaign.updateData(OWNER.ownerKey, (d) => ({ ...d, ai: saved }))
      const { workspace } = await campaign.saveCurrent(OWNER.ownerKey)
      const saveId = workspace.currentSaveId as string
      await campaign.updateData(OWNER.ownerKey, (d) => ({ ...d, ai: { ...saved, enabled: false, mode: 'manual' } }))
      const loaded = await campaign.loadSave(OWNER, saveId, { skipAutoSave: true })
      expect(readAiSettings(loaded.data.ai).settings).toEqual(saved)
      const { workspace: branched } = await campaign.branch(OWNER.ownerKey, '分支')
      expect(readAiSettings(branched.data.ai).settings).toEqual(saved)
    })
  })
})

describe('AI 开关表的状态入口', () => {
  async function stores(data: Record<string, unknown>) {
    setActivePinia(createPinia())
    const ws: Workspace = { ownerKey: OWNER.ownerKey, ownerLabel: OWNER.ownerLabel, ruleId: 'dnd5e2014', currentSaveId: null, data, savedHash: '', schemaVersion: SCHEMA_VERSIONS.workspace, updatedAt: 1 }
    const written: Workspace[] = []
    const services = {
      lock: { onChange: () => undefined, start: () => undefined, readOnly: false },
      campaign: { getWorkspace: async () => ws, putWorkspace: async (w: Workspace) => { written.push(w) } },
    } as unknown as Services
    const campaign = useCampaignStore()
    await campaign.init(services, OWNER)
    return { campaign, ai: useAiStore(), toast: useToastStore(), written }
  }

  it('旧存档读成默认；写入后其它数据不动、写盘', async () => {
    const { campaign, ai, written } = await stores({ kernel: { actors: [{ id: 'a1' }] }, note: '别动' })
    expect(ai.settings).toEqual(defaultAiSettings())
    ai.write((s) => ({ ...s, enabled: true }))
    expect(ai.settings.enabled).toBe(true)
    expect(campaign.workspace?.data.note).toBe('别动')
    await campaign.flush()
    expect(written.at(-1)?.data.ai).toMatchObject({ enabled: true })
  })

  it('写入时顺手清掉主人已不在的设置', async () => {
    const { ai } = await stores({ kernel: { actors: [{ id: 'a1' }] }, ai: { overrides: { 'actor/a1': { mode: 'constant' }, 'actor/gone': { mode: 'mention' } } } })
    expect(Object.keys(ai.settings.overrides)).toEqual(['actor/a1', 'actor/gone'])
    ai.write((s) => ({ ...s, enabled: true }))
    expect(Object.keys(ai.settings.overrides)).toEqual(['actor/a1'])
  })

  it('批量操作给可撤销提示条，撤销后整张表回到操作前（原来没有这一格就去掉）', async () => {
    const { campaign, ai, toast } = await stores({ kernel: { actors: [] } })
    ai.batch('已切到半自动', (s) => ({ ...s, mode: 'semi', rules: { 'people/party': 'constant' } }))
    expect(ai.settings.mode).toBe('semi')
    const t = toast.toasts.at(-1)
    expect(t).toMatchObject({ kind: 'undo', message: '已切到半自动' })
    await t?.undo?.()
    expect('ai' in (campaign.workspace?.data ?? {})).toBe(false)
    expect(ai.settings).toEqual(defaultAiSettings())

    ai.write((s) => ({ ...s, enabled: true }))
    ai.batch('已套用预设', (s) => ({ ...s, mode: 'auto', preset: 'balanced' }))
    await toast.toasts.at(-1)?.undo?.()
    expect(ai.settings).toMatchObject({ enabled: true, mode: 'manual', preset: null })
  })
})
