import { expect, it } from 'vitest'
import { computed, nextTick, ref } from 'vue'
import { createPick } from '../../src/stores/pick'
import { purseKey } from '../../src/rules/kernel/frame/coins'
import { usePurseRows, flipPurseGroup } from '../../src/ui/person/PickPursesPage.vue'

it('排除转出钱包及回收站；折叠与搜索不丢已有勾选，取消不会更换名单', async () => {
  const a = { actorId: 'a' }, b = { actorId: 'b' }, c = { actorId: 'c' }, d = { actorId: 'd' }, bag = { actorId: 'a', containerId: 'bag' }
  const actors = [{ id: 'a', name: '自己', category: 'party' }, { id: 'b', name: '队友', category: 'party' }, { id: 'c', name: '铁匠', category: 'npc' }, { id: 'd', name: '铁卫', category: 'npc' }, { id: 'trash', name: '废弃', category: 'enemy', adjustments: { trashed: true } }].map(r => ({ img: null, adjustments: {}, ...r })) as Parameters<typeof usePurseRows>[0]['value']
  const model = usePurseRows(ref(actors), ref([{ purse: bag, name: '背包', path: ['背包'], currency: { gp: 0 } }]), ref(a))
  const pick = createPick({ version: ref(1), page: ref('people') })
  let confirmed = [purseKey(b)]
  pick.start({ title: '选择收款人', done: '选好了', many: true, state: () => null, lost: () => null, finish: picked => { confirmed = picked.map(p => p.key) } }, () => undefined)
  const keys = computed(() => model.rows.value.map(r => r.key))
  expect(keys.value).toEqual(['party', purseKey(b), 'npc', 'containers'])
  expect(model.nodes.value.map(r => r.key)).not.toContain(purseKey(a))
  expect(model.nodes.value.map(r => r.key)).not.toContain(purseKey({ actorId: 'trash' }))
  flipPurseGroup(pick, model.members('party'), true)
  model.query.value = '铁匠'
  await nextTick()
  expect(keys.value).toEqual(['npc', purseKey(c)])
  flipPurseGroup(pick, model.members('npc'), true)
  expect([...pick.keys.value]).toEqual([purseKey(b), purseKey(c)])
  model.query.value = ''
  await nextTick()
  expect(keys.value).toEqual(['party', purseKey(b), 'npc', 'containers'])
  expect(model.members('npc').map(r => r.key)).toEqual([purseKey(c), purseKey(d)])
  pick.cancel()
  expect(confirmed).toEqual([purseKey(b)])
})
