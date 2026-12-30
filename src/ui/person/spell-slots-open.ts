// 打开「法术位」悬浮窗（法术页组头 ⚙ / 施法卡 / 工具条的兜底 ⚙）。slot = 打开时滚到哪一环那一行。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import SpellSlotsPage from './SpellSlotsPage.vue'

export function openSpellSlots(slot?: string | null): void {
  useModalStore().open({ key: `person-spell-slots:${slot ?? 'all'}`, title: '施法与法术位设置', component: markRaw(SpellSlotsPage), props: { slot: slot ?? null }, variant: 'dialog', width: 640, height: 720 })
}
