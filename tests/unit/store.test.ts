import { readFileSync } from 'node:fs'
import { createPinia, setActivePinia } from 'pinia'
import { reactive, ref, shallowReactive } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createServices, type Services } from '../../src/core/services'
import { useBannerStore } from '../../src/stores/banners'
import { useCampaignStore } from '../../src/stores/campaign'
import { OWNER } from '../helpers/harness'
import { makeClock } from '../helpers/fixtures'
import { uuid } from '../../src/core/ids'

let services: Services

beforeEach(async () => {
  setActivePinia(createPinia())
  services = createServices({ dbName: `store-${uuid()}`, now: makeClock() })
})

afterEach(async () => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  services.lock.stop()
  services.db.close()
  await services.db.delete()
})

describe('campaign store', () => {
  it('没有打开聊天时没有当前战役，写操作被拒绝', async () => {
    const store = useCampaignStore()
    await store.init(services, null)
    expect(store.ready).toBe(true)
    expect(store.hasCampaign).toBe(false)
    await expect(store.startNew({ ruleId: 'dnd5e2014', name: 'x' })).rejects.toThrow('请先在酒馆中打开一个聊天')
    expect(() => store.updateData((d) => d)).toThrow('还没有当前战役')
  })

  it('新存档 → 修改（内存立即变、存储延迟写）→ 保存；未保存状态随之变化', async () => {
    const store = useCampaignStore()
    await store.init(services, OWNER)
    await store.startNew({ ruleId: 'dnd5e2014', name: '龙金劫-2' })
    expect(store.hasCampaign && store.dirty).toBe(false)
    vi.useFakeTimers()
    store.updateData((d) => ({ ...d, gold: 3 }))
    expect(store.dirty).toBe(true)
    expect(store.workspace?.data.gold).toBe(3)
    expect((await services.campaign.getWorkspace(OWNER.ownerKey))?.data.gold).toBeUndefined() // 还没写入
    await vi.advanceTimersByTimeAsync(600)
    vi.useRealTimers()
    expect((await services.campaign.getWorkspace(OWNER.ownerKey))?.data.gold).toBe(3)
    expect(await store.save()).toBe(true)
    expect(store.dirty).toBe(false)
    expect(await store.save()).toBe(false)
  })

  it('保存、分支、读取前会先把内存中的改动写入存储（不丢改动）', async () => {
    const store = useCampaignStore()
    await store.init(services, OWNER)
    const first = await store.startNew({ ruleId: 'dnd5e2014', name: 'A' })
    store.updateData((d) => ({ ...d, n: 1 }))
    await store.branch('B')
    expect((await services.campaign.getSave(first.id))?.snapshot.n).toBeUndefined()
    store.updateData((d) => ({ ...d, n: 2 }))
    await store.load(first.id)
    expect(store.workspace?.data.n).toBeUndefined()
    const autos = await services.campaign.listAuto(OWNER.ownerKey, 'dnd5e2014')
    expect(autos[0].snapshot.n).toBe(2)
  })

  it('重新初始化时恢复已有的当前数据', async () => {
    const first = useCampaignStore()
    await first.init(services, OWNER)
    await first.startNew({ ruleId: 'dnd5e2014', name: 'A' })
    first.updateData((d) => ({ ...d, k: 'v' }))
    await first.flush()
    setActivePinia(createPinia())
    const second = useCampaignStore()
    await second.init(services, OWNER)
    expect(second.workspace?.data.k).toBe('v')
    expect(second.dirty).toBe(true)
  })

  it('只读窗口：所有写操作被拒绝，且不会写入存储', async () => {
    const store = useCampaignStore()
    await store.init(services, OWNER)
    await store.startNew({ ruleId: 'dnd5e2014', name: 'A' })
    store.readOnly = true
    expect(() => store.updateData((d) => ({ ...d, x: 1 }))).toThrow('这个窗口只能查看')
    await expect(store.save()).rejects.toThrow('这个窗口只能查看')
    await expect(store.branch()).rejects.toThrow('这个窗口只能查看')
    await store.flush()
    expect((await services.campaign.getWorkspace(OWNER.ownerKey))?.data.x).toBeUndefined()
  })
})

// 稿 §9.2 第 37 条：0.6.98 里关联了人物 / 物品以后，整份战役再也写不进磁盘，界面照样写「已保存」
describe('存进磁盘', () => {
  const onDisk = async (): Promise<Record<string, unknown>> => (await services.campaign.getWorkspace(OWNER.ownerKey))!.data as Record<string, unknown>
  const begin = async (): Promise<ReturnType<typeof useCampaignStore>> => {
    const store = useCampaignStore()
    await store.init(services, OWNER)
    await store.startNew({ ruleId: 'dnd5e2014', name: 'A' })
    return store
  }

  it('界面的响应式对象混进来：照样写得进磁盘，内容一字不差，后面的改动也写得进', async () => {
    const store = await begin()
    const picked = ref({ target: { kind: 'actor', actor: 'a1' }, tags: ['x', { deep: [1, 2] }] })
    store.updateData((d) => ({ ...d, map: { relLinks: [{ holder: { kind: 'actor', actor: 'a0' }, type: 'entity', to: picked.value.target }], other: { list: [picked.value.tags] } } }))
    store.updateData((d) => ({ ...d, after: '关联以后写的' }))
    await store.flush()
    expect(await onDisk()).toMatchObject({ map: { relLinks: [{ holder: { kind: 'actor', actor: 'a0' }, type: 'entity', to: { kind: 'actor', actor: 'a1' } }], other: { list: [['x', { deep: [1, 2] }]] } }, after: '关联以后写的' })
    expect(store.diskState).toBe('saved')
  })

  it('存进去以后和界面脱开：界面那个对象再变，存档不跟着变', async () => {
    const store = await begin()
    const form = reactive({ name: '旧名', items: [{ n: 1 }] })
    store.updateData((d) => ({ ...d, form }))
    form.name = '新名'; form.items[0]!.n = 2; form.items.push({ n: 3 })
    expect(store.workspace?.data.form).toEqual({ name: '旧名', items: [{ n: 1 }] })
  })

  it('没有界面对象时一个引用都不换（大地图每次改一格，不整份重抄）', async () => {
    const store = await begin()
    const layer = { features: [{ id: 1 }, { id: 2 }] }, scene = Object.freeze({ _id: 's', flags: Object.freeze({ a: 1 }) })
    store.updateData((d) => ({ ...d, map: { layers: [layer], scenes: [scene] } }))
    const before = store.workspace!.data.map as { layers: unknown[]; scenes: unknown[] }
    expect(before.layers[0]).toBe(layer)
    expect(before.scenes[0]).toBe(scene)
    store.updateData((d) => ({ ...d, map: { ...(d.map as object), layers: [shallowReactive({ features: layer.features }), layer] } }))
    const after = store.workspace!.data.map as { layers: unknown[]; scenes: unknown[] }
    expect(after.scenes).toBe(before.scenes)
    expect(after.layers[1]).toBe(layer)
    await store.flush()
    expect(((await onDisk()).map as { layers: unknown[] }).layers).toEqual([layer, layer])
  })

  it('磁盘写不进：红条说出来、一直留着，内容还在；存得进以后红条自己走，改动都在磁盘上', async () => {
    const store = await begin(), banners = useBannerStore(), real = services.campaign.putWorkspace.bind(services.campaign)
    const put = vi.spyOn(services.campaign, 'putWorkspace').mockRejectedValue(Object.assign(new Error('The quota has been exceeded.'), { name: 'QuotaExceededError' }))
    vi.useFakeTimers()
    store.updateData((d) => ({ ...d, n: 1 }))
    expect(store.diskState).toBe('pending')
    await vi.advanceTimersByTimeAsync(600)
    expect(store.diskState).toBe('failed')
    expect(banners.banners.map((b) => b.text)).toEqual([expect.stringMatching(/^没存进磁盘.*存储空间不足/)])
    await vi.advanceTimersByTimeAsync(60_000)
    store.updateData((d) => ({ ...d, m: 2 }))
    await vi.advanceTimersByTimeAsync(600)
    expect(banners.banners).toHaveLength(1) // 再失败也只有一条，不越叠越多
    expect(store.workspace?.data).toMatchObject({ n: 1, m: 2 })
    put.mockImplementation(real)
    await vi.advanceTimersByTimeAsync(30_000) // 不用再动什么，自己会再试
    vi.useRealTimers()
    await vi.waitFor(() => expect(store.diskState).toBe('saved'))
    expect(banners.banners).toEqual([])
    expect(await onDisk()).toMatchObject({ n: 1, m: 2 })
  })

  it('红条上的 [再试] 点了马上再存；浏览器存不了的内容不悄悄丢掉，原因照实说', async () => {
    const store = await begin(), banners = useBannerStore()
    store.updateData((d) => ({ ...d, bad: { run: () => 1 }, good: '还在' }))
    await expect(store.flush()).rejects.toThrow()
    expect(store.diskState).toBe('failed')
    expect(banners.banners[0]!.text).toMatch(/^没存进磁盘/)
    store.updateData((d) => { const rest = { ...d }; delete rest.bad; return rest })
    banners.banners[0]!.actions.find((a) => a.label === '再试')!.run()
    await vi.waitFor(() => expect(store.diskState).toBe('saved'))
    expect(await onDisk()).toMatchObject({ good: '还在' })
  })

  it('红条点 × 收起：它自己再试没成功不再弹；又改了东西还是存不进，才再出来；存上以后重新算', async () => {
    const store = await begin(), banners = useBannerStore(), real = services.campaign.putWorkspace.bind(services.campaign)
    const put = vi.spyOn(services.campaign, 'putWorkspace').mockRejectedValue(Object.assign(new Error('满了'), { name: 'QuotaExceededError' }))
    vi.useFakeTimers()
    store.updateData((d) => ({ ...d, n: 1 }))
    await vi.advanceTimersByTimeAsync(600)
    banners.banners[0]!.dismiss!()
    expect(banners.banners).toEqual([])
    const tries = put.mock.calls.length
    await vi.advanceTimersByTimeAsync(60_000)
    expect(put.mock.calls.length).toBeGreaterThan(tries + 3) // 收起的只是红条，它照样自己再试
    expect(banners.banners).toEqual([])
    expect(store.diskState).toBe('failed') // 笔记窗口标题旁边照样写“没存进磁盘”
    store.updateData((d) => ({ ...d, m: 2 }))
    expect(banners.banners).toEqual([]) // 还不知道存不存得进，先不弹
    await vi.advanceTimersByTimeAsync(600)
    expect(banners.banners).toHaveLength(1)
    banners.banners[0]!.dismiss!()
    put.mockImplementation(real)
    await vi.advanceTimersByTimeAsync(30_000)
    vi.useRealTimers()
    await vi.waitFor(() => expect(store.diskState).toBe('saved'))
    expect(await onDisk()).toMatchObject({ n: 1, m: 2 })
    put.mockRejectedValue(new Error('又写不进'))
    store.updateData((d) => ({ ...d, k: 3 }))
    await expect(store.flush()).rejects.toThrow('又写不进')
    expect(banners.banners).toHaveLength(1)
    put.mockImplementation(real)
    await store.flush()
  })

  it('收起以后去人物页改东西，前面的还存不进：红条也再出来', async () => {
    const store = await begin(), banners = useBannerStore(), real = services.campaign.putWorkspace.bind(services.campaign)
    const put = vi.spyOn(services.campaign, 'putWorkspace').mockRejectedValue(new Error('满了'))
    store.updateData((d) => ({ ...d, n: 1 }))
    await expect(store.flush()).rejects.toThrow('满了')
    banners.banners[0]!.dismiss!()
    await expect(store.backendWrite(async () => 1)).rejects.toThrow('满了')
    expect(banners.banners).toHaveLength(1)
    put.mockImplementation(real)
    await store.flush()
  })

  it('好几条红条一起时，没存进磁盘那条排最前；别的照旧新的在前', async () => {
    const store = await begin(), banners = useBannerStore()
    vi.spyOn(services.campaign, 'putWorkspace').mockRejectedValue(new Error('满了'))
    store.updateData((d) => ({ ...d, n: 1 }))
    await expect(store.flush()).rejects.toThrow('满了')
    for (const text of ['下载失败', '排序失败']) banners.set({ id: banners.add(), text, actions: [] })
    expect(banners.ordered.map((b) => b.text.slice(0, 5))).toEqual(['没存进磁盘', '排序失败', '下载失败'].map((t) => t.slice(0, 5)))
    vi.restoreAllMocks()
    await store.flush()
  })
})

describe('版本号', () => {
  it('manifest、package.json 与打包注入的版本一致', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf-8')) as { version: string }
    const manifest = JSON.parse(readFileSync('manifest.json', 'utf-8')) as { version: string }
    expect(manifest.version).toBe(pkg.version)
    expect(__APP_VERSION__).toBe(pkg.version)
  })
})
