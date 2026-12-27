// 地图、地图集、楼层挪动、改名、删一个集：拖动、菜单、地图库详情页都走这里，两边（本战役、地图库）同一套。每做一次给一条能撤销的提示。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import LossConfirm from './LossConfirm.vue'
import { atlasOfScene, folderContents, scenesIn, siblingFolders } from '../../core/map/atlas'
import { DEFAULT_ATLAS_NAME, levelsOf } from '../../core/map/data'
import { atlasPositionChoices, positionChoices, type Step } from '../../core/map/order'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import { askDeleteGroup, askMoveTo } from '../kit/tree/ask'
import { moveChoices, type MapMove } from './drop-plan'
import { useCampaignSpace, useShelfSpace } from './manage-space'
import { atlasNameError } from './new-blank'
import { useSpaceOps, type PlaceTo } from './space-ops'
import { openLevelOp } from './tree-dialogs'
import { LOOSE_ID, kidsOf, mapModel, nodeOf } from './tree-model'

/** 一行是什么：地图集、地图、楼层。 */
export type MapTarget = { kind: 'atlas'; id: string } | { kind: 'folder'; id: string } | { kind: 'scene'; id: string } | { kind: 'level'; id: string; scene: string }

/** show：做完露出哪一行，闪一下。 */
export function useMapMoves(shelf: () => boolean, show: (key: string) => void = () => {}) {
  const map = useMapStore(), toast = useToastStore(), camp = useSpaceOps(false), lib = useSpaceOps(true), campSpace = useCampaignSpace(), shelfSpace = useShelfSpace()
  const ops = (): typeof camp => (shelf() ? lib : camp)
  const fail = (what: string, e: unknown): void => { toast.push('error', `${what}：${e instanceof Error ? e.message : String(e)}`) }
  async function once(said: string, fn: () => Promise<unknown>, key?: string): Promise<void> {
    const undo = await ops().tracked(fn)
    if (undo) toast.push('undo', said, { undo: async () => { try { await undo() } catch (e) { fail('没能撤销', e) } } })
    if (key) show(key)
  }
  async function go(m: MapMove, said: string): Promise<void> {
    if (m.do === 'level') openLevelOp('move', m.scene, m.level, m.to)
    else if (m.do === 'floors') await once(said, () => map.orderLevels(m.scene, m.order))
    else if (m.do === 'folder') await once(said, () => ops().moveFolder(m.id, m), `c:${m.id}`)
    else if (m.do === 'atlas') await once(said, () => ops().placeAtlas(m.id, m.before), `a:${m.id}`)
    else if (m.ask) await moveTo(m.id, m)
    else await once(said, () => ops().place(m.id, { ...m, withKids: true }), `s:${m.id}`)
  }
  /** 移到…。from = 拖过去的、换集又带着子地图：窗口已经选好那一处，只问带不带走。 */
  async function moveTo(id: string, from?: Extract<MapMove, { do: 'scene' }>): Promise<void> {
    const s = shelf() ? shelfSpace.value : campSpace.value, roots = mapModel({ ...s, inside: 'none' }), me = nodeOf(roots, `s:${id}`)
    if (!me) return
    const list = moveChoices(roots, me), n = kidsOf(me), NEW = 'new', start = from ? (from.parent ? `s:${from.parent}` : from.folder === from.atlas || !from.folder ? `a:${from.atlas}` : `c:${from.folder}`) : null
    const got = await askMoveTo({
      title: '移到…', lead: `把「${me.name}」移到`, choices: [...list.map(({ node: _n, ...c }) => c), { key: NEW, label: '＋ 新建地图集并移进去…', naming: { hint: '新地图集的名字…', check: (x) => atlasNameError(x, ops().atlases.value) || null } }], ...(start ? { start } : {}),
      ...(n ? { also: { label: `连同 ${n} 张子地图一起移过去`, on: true, off: `不带走的留在「${nodeOf(roots, `a:${me.atlas}`)?.name ?? '原来的地方'}」，${me.up?.kind === 'scene' ? `移到「${me.up.name}」下面` : '放在最外层'}`, when: (k) => k === NEW || list.find((c) => c.key === k)?.node.atlas !== me.atlas } } : {}),
    })
    if (!got) return
    const withKids = got.also || !n
    if (got.key === NEW) { const name = got.name!; await once(`已把「${me.name}」移到「${name}」`, async () => { const a = await ops().createAtlas(name); await ops().place(id, { atlas: a, folder: a, parent: null, before: null, withKids }) }, me.key); return }
    const to = list.find((c) => c.key === got.key)!.node, slot: PlaceTo = got.key === start ? { ...from!, withKids } : { atlas: to.atlas, parent: to.kind === 'scene' ? to.id : null, before: null, withKids, ...(to.kind !== 'scene' && to.id !== LOOSE_ID ? { folder: to.id } : {}) }
    await once(`已把「${me.name}」移到「${to.name}」${to.atlas !== me.atlas && n ? (withKids ? `，连同 ${n} 张子地图` : `，${n} 张子地图留在原来的地图集`) : ''}`, () => ops().place(id, slot), me.key)
  }
  /** 中间文件夹的「移到…」。 */
  async function moveFolderTo(id: string): Promise<void> {
    const s = shelf() ? shelfSpace.value : campSpace.value, roots = mapModel({ ...s, inside: 'none' }), me = nodeOf(roots, `c:${id}`)
    if (!me) return
    const list = moveChoices(roots, me)
    const got = await askMoveTo({ title: '移到…', lead: `把「${me.name}」移到`, choices: list.map(({ node: _n, ...c }) => c) })
    if (!got) return
    const to = list.find((c) => c.key === got.key)!.node
    await once(`已把「${me.name}」移到「${to.name}」`, () => ops().moveFolder(id, { folder: to.id, before: null }), me.key)
  }
  /** 和它排在一起的文件夹（手动次序）。 */
  const folderPeers = (id: string) => { const v = ops().view.value, me = v.folders.find((f) => f._id === id); return me?.folder ? siblingFolders(v, me.folder) : [] }
  async function removeMiddle(id: string): Promise<void> {
    const me = ops().view.value.folders.find((f) => f._id === id)
    if (!me) return
    const inside = folderContents(ops().view.value, id), n = inside.scenes.length, lib = shelf()
    const how = await askDeleteGroup({
      title: `删除文件夹「${me.name}」？`, lead: `里面有 ${n} 张地图、${inside.folders.size - 1} 个子文件夹，怎么办？`, keep: '只删文件夹，图留下（上提一级）',
      notes: lib ? ['已经放进战役的地图和历史存档不受影响。', '连里面的一起删，删了不能撤销。'] : ['不影响地图库、其他战役和历史存档。'], go: '删除文件夹',
    })
    if (!how) return
    const said = `已删除文件夹「${me.name}」`
    if (how === 'keep') await once(said, () => ops().removeFolder(id, 'keep'))
    else if (lib) { await ops().removeFolder(id, 'delete'); toast.push('success', said) }
    else if (!n) await once(said, () => ops().removeFolder(id, 'delete'))
    else useModalStore().open({ key: 'folder-delete', title: `删除文件夹「${me.name}」和里面的图？`, component: markRaw(LossConfirm), props: { what: { folder: id }, yes: '删除', run: (withNotes: boolean) => once(said, () => map.removeMapFolder(id, 'delete', { withNotes })) }, variant: 'dialog', width: 440, height: 360 })
  }
  const inAtlas = (id: string) => { const v = ops().view.value, s = v.scenes.find((x) => x._id === id); return s ? scenesIn(v, atlasOfScene(v, s)) : [] }
  const floors = (scene: string): string[] => { const s = map.mapView.scenes.find((x) => x._id === scene); return s ? levelsOf(s).map((l) => l._id) : [] }
  async function step(t: MapTarget, how: Step): Promise<void> {
    if (t.kind === 'folder') { const l = folderPeers(t.id), i = l.findIndex((f) => f._id === t.id), me = l[i]; if (me && l[i + (how === 'up' ? -1 : 1)]) await once('已调整位置', () => ops().moveFolder(t.id, { folder: me.folder!, before: how === 'up' ? l[i - 1]!._id : l[i + 2]?._id ?? null }), `c:${t.id}`) }
    else if (t.kind === 'level') { const l = floors(t.scene), i = l.indexOf(t.id), j = i + (how === 'up' ? -1 : 1); if (l[j]) { [l[i], l[j]] = [l[j]!, l[i]!]; await once('已调整位置', () => map.orderLevels(t.scene, l), `l:${t.scene}:${t.id}`) } }
    else await once('已调整位置', () => (t.kind === 'atlas' ? ops().stepAtlas(t.id, how) : ops().stepScene(t.id, how)), `${t.kind === 'atlas' ? 'a' : 's'}:${t.id}`)
  }
  async function placeAt(t: MapTarget): Promise<void> {
    const name = t.kind === 'atlas' ? ops().atlases.value.find((a) => a._id === t.id)?.name : ops().view.value.scenes.find((s) => s._id === t.id)?.name, atlases = t.kind === 'atlas' ? atlasPositionChoices(ops().atlasesManual.value, t.id) : [], scenes = t.kind === 'scene' ? positionChoices(inAtlas(t.id), t.id) : []
    const got = await askMoveTo({ title: '移到指定位置', lead: `把「${name ?? ''}」放到哪里`, choices: [...atlases, ...scenes].map((c, i) => ({ key: String(i), label: c.label, ...(c.here ? { here: true } : {}) })) })
    if (!got) return
    const i = Number(got.key)
    if (t.kind === 'atlas') await once('已调整位置', () => ops().placeAtlas(t.id, atlases[i]!.before), `a:${t.id}`)
    else await once('已调整位置', () => ops().place(t.id, { ...scenes[i]!.slot, atlas: atlasOf(t.id), withKids: true }), `s:${t.id}`)
  }
  const atlasOf = (scene: string): string => { const v = ops().view.value, s = v.scenes.find((x) => x._id === scene); return (s && atlasOfScene(v, s)) ?? LOOSE_ID }
  async function rename(t: MapTarget, name: string): Promise<void> {
    if (t.kind === 'level') await once('已改名', () => map.renameLevel(t.scene, t.id, name), `l:${t.scene}:${t.id}`)
    else if (t.kind === 'atlas') await once('已改名', () => ops().editAtlas(t.id, { name }), `a:${t.id}`)
    else if (t.kind === 'folder') await once('已改名', () => ops().editAtlas(t.id, { name }), `c:${t.id}`)
    else await once('已改名', () => ops().renameScene(t.id, name), `s:${t.id}`)
  }
  async function newAtlas(name: string): Promise<void> { show(`a:${await ops().createAtlas(name)}`) }
  async function removeAtlas(id: string): Promise<void> {
    const me = ops().atlases.value.find((a) => a._id === id)
    if (!me) return
    const n = scenesIn(ops().view.value, id).length, lib = shelf()
    const how = !n ? 'keep' : await askDeleteGroup({
      title: `删除地图集「${me.name}」？`, lead: `里面有 ${n} 张地图，怎么办？`, keep: `留着，移到「${DEFAULT_ATLAS_NAME}」`, ...(me.name === DEFAULT_ATLAS_NAME ? { keepOff: '这就是默认地图集，没有别的地方可以留' } : {}),
      notes: lib ? ['已经放进战役的地图和历史存档不受影响。', '连里面的一起删，删了不能撤销。'] : ['不影响地图库、其他战役和历史存档。'], go: '删除地图集',
    })
    if (!how) return
    const said = `已删除地图集「${me.name}」`
    // 连里面的图一起删（本战役）：再说清会跟着没什么、上面的笔记删不删
    if (!lib && n && how === 'all') {
      useModalStore().open({ key: 'atlas-delete', title: `删除地图集「${me.name}」和里面的图？`, component: markRaw(LossConfirm), props: { what: { atlas: id }, yes: '删除', run: (withNotes: boolean) => once(said, () => map.removeAtlas(id, null, { withNotes })) }, variant: 'dialog', width: 440, height: 360 })
      return
    }
    if (lib && how === 'all') { await ops().removeAtlas(id, false); toast.push('success', said) } else await once(said, () => (n ? ops().removeAtlas(id, how === 'keep') : lib ? map.shelfRemoveAtlas(id, null) : map.removeAtlas(id, null)))
  }
  return { ops, fail, once, go, moveTo, moveFolderTo, folderPeers, removeMiddle, step, placeAt, rename, newAtlas, removeAtlas, inAtlas, floors }
}
