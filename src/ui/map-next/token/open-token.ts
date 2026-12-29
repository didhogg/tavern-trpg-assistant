// 从棋子出去的几个动作：打开人物卡（能返回地图）、看资料卡、转成人物、关联已有人物、去定位。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { useModalStore } from '../../../stores/modal'
import { usePersonStore } from '../../../stores/person'
import { useToastStore } from '../../../stores/toast'
import { useUiStore } from '../../../stores/ui'
import { tokenFlags, type TokenSpot } from '../../../core/map/token-data'
import { pickActors, pickLibrary } from '../../kit/open-pick'
import { openEntry } from '../../libview/open'
import { useMapNav } from '../nav'
import ApplyChoicePage from './ApplyChoicePage.vue'
import { askChoice } from '../../kit/choice'
import { askOne } from '../../../stores/pick'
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

/** 按钮上的字：规则名从体系登记取；没登记棋子资料的体系交回空（按钮不出现）。 */
export const applyLabel = (): string => { const spec = useMapTokensStore().specs; return spec ? `套用 ${spec.sheet} 资料…` : '' }
/** 给棋子挑一份资料套上（换一份也是它）：取消、关掉 = 什么都不写。 */
export async function applyEntryTo(scene: string, id: string): Promise<void> {
  const tokens = useMapTokensStore(), spot = tokens.spot(scene, id), specs = tokens.specs
  if (!spot || !specs) return
  const name = tokens.nameOf(spot.token)
  const got = await askOne(pickLibrary, { title: `给「${name}」套资料`, done: '套用', state: () => null, lost: () => (tokens.spot(scene, id) ? null : '这枚棋子已经不在了'), props: specs.entries.map((e) => e.prop) })
  const to = got?.to
  if (!got || to?.kind !== 'entry') return
  const now = tokens.spot(scene, id)
  if (!now) return
  let keep = false
  if (tokenFlags(now.token).runtime?.hp) {
    const answer = await askChoice<'mine' | 'entry' | null>({ key: `apply-entry:${id}`, title: '用哪一份数值', component: markRaw(ApplyChoicePage), props: (onAnswer) => ({ message: `「${name}」已经填过生命值。套用「${got.name}」时，生命、护甲、速度用哪一份？`, onAnswer }) }, null)
    if (!answer) return
    keep = answer === 'mine'
  }
  await tokens.applyEntry(scene, id, { set: to.set, prop: to.prop, hash: to.hash }, got.name, keep)
}
