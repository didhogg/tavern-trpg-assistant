// 从棋子出去的几个动作：打开人物卡（能返回地图）、看资料卡、转成人物、关联已有人物、去定位。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { useModalStore } from '../../../stores/modal'
import { usePersonStore } from '../../../stores/person'
import { useToastStore } from '../../../stores/toast'
import { useUiStore } from '../../../stores/ui'
import { tokenFlags, type TokenSpot } from '../../../core/map/token-data'
import { pickActors } from '../../kit/open-pick'
import { openEntry } from '../../libview/open'
import { useMapNav } from '../nav'
import ConvertToPersonDialog from './ConvertToPersonDialog.vue'

export function openPersonFromMap(actorId: string): void {
  const nav = useMapNav()
  nav.fromToken = nav.mark()
  useUiStore().go('people')
  usePersonStore().open(actorId)
}
export function locateToken(spot: TokenSpot): void {
  const map = useMapStore()
  useUiStore().go('map')
  if (spot.folded) {
    // 收着的：去它的标记那里
    const mark = (map.wholeMap as { positions?: Array<{ who: string; level?: string; point?: { x: number; y: number } }> }).positions?.find((p) => p.who === spot.folded)
    map.open(spot.scene)
    if (mark?.level) map.openLevel(mark.level)
    if (mark?.point) map.focusOn(mark.point)
    useToastStore().info('它现在收在队伍标记里')
    return
  }
  if (!map.openSceneObject('tokens', spot.token._id, spot.scene)) useToastStore().info('这枚棋子现在看不到')
}
/** 棋子的主按钮和画布双击是同一件事。 */
export function openTokenCard(scene: string, id: string): boolean {
  const spot = useMapTokensStore().spot(scene, id)
  if (!spot) return false
  const flags = tokenFlags(spot.token)
  if (flags.personId) { openPersonFromMap(flags.personId); return true }
  if (flags.entryRef) { openEntry(flags.entryRef as never, String(spot.token.name ?? '')); return true }
  return false
}
export function openConvert(scene: string, id: string): void {
  useModalStore().open({ key: `token-convert:${id}`, title: '转成战役人物', component: markRaw(ConvertToPersonDialog), props: { scene, id }, variant: 'dialog', width: 460, height: 440 })
}
export function linkPerson(scene: string, id: string): void {
  const tokens = useMapTokensStore(), toast = useToastStore()
  let chosen = ''
  pickActors({
    title: '关联已有人物', done: '关联', many: false, lost: () => (tokens.spot(scene, id) ? null : '这枚棋子已经不在了'), state: () => null,
    finish: async (picked) => {
      const to = picked[0]?.to
      if (to?.kind !== 'actor') return
      chosen = to.actor
      const done = await tokens.link(scene, id, chosen)
      if (!done.ok && done.taken) { const spot = done.taken; toast.push('info', '这个人物已经有棋子了，没有关联', { actions: [{ label: '去定位', run: () => locateToken(spot) }], ms: 8000 }) }
    },
  })
}
