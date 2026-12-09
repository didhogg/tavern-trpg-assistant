<script setup lang="ts">
// 生命骰 / 力竭 / 死亡豁免三个抽屉（线框 u1-dice）。
// 每一步都是一条改动记录，可撤销；数字全来自读数，界面不算规则。
import { computed, onMounted, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import Stepper from '../kit/Stepper.vue'
import Term from '../kit/Term.vue'
import { openEntry } from '../libview/open'
import { resolveTagOnce } from '../libview/useTags'
import { triggerCheck } from '../dice/entry'
import { useModalStore } from '../../stores/modal'
import HitDiceDrawer from './HitDiceDrawer.vue'
import { deathShown, exhaustionPips } from './view'

const props = defineProps<{ kind: 'hitDice' | 'exhaustion' | 'death' }>()
const person = usePersonStore()
const modal = useModalStore()
const app = useAppStore()
const campaign = useCampaignStore()
const s = computed(() => person.sheet)
const ro = computed(() => person.readOnly)

/* eslint-disable @typescript-eslint/no-explicit-any -- 读数是官方数据，界面只读字段 */
// ---- 力竭：级数上限按官方给的圆点（没有就不设上限，由结算内核限制）；每级效果看库里「力竭」的作者原文 ----
const pips = computed(() => (s.value ? exhaustionPips(s.value) : []))
const level = computed(() => Number(s.value?.system.attributes.exhaustion ?? 0))
const setLevel = (n: number): void => { void person.edit(`力竭设为 ${n} 级`, [{ kind: 'set', path: 'system.attributes.exhaustion', value: n }]) }
const rule = ref<{ ref: any; label: string } | null>(null)
onMounted(async () => {
  if (props.kind !== 'exhaustion' || !campaign.owner) return
  const lib = await app.svc().backend.kernelSave.libraryOf(campaign.owner.ownerKey)
  const hit = await resolveTagOnce(app.svc(), lib.codeSet, '@condition', 'exhaustion')
  const located = hit.kind === 'link' ? hit.target.located : null
  if (located) rule.value = { ref: { set: located.set, prop: located.prop, hash: located.hash }, label: hit.label }
})

// ---- 死亡豁免：成功 / 失败各三个圆点，点哪个就设成几（再点同一个 = 少一个）----
const death = computed(() => s.value?.system.attributes.death ?? { success: 0, failure: 0 })
function setDeath(which: 'success' | 'failure', n: number): void {
  const now = Number(death.value[which] ?? 0)
  const next = now === n ? n - 1 : n
  void person.edit(`死亡豁免${which === 'success' ? '成功' : '失败'}设为 ${next}`, [{ kind: 'set', path: `system.attributes.death.${which}`, value: next }])
}
const resetDeath = (): void => { void person.edit('死亡豁免重置', [{ kind: 'set', path: 'system.attributes.death.success', value: 0 }, { kind: 'set', path: 'system.attributes.death.failure', value: 0 }]) }
</script>

<template>
  <HitDiceDrawer v-if="s && kind === 'hitDice'" />
  <div v-else-if="s" class="ps-drawer" :data-testid="`ps-drawer-${kind}`">
    <template v-if="kind === 'exhaustion'">
      <div class="ps-drawer-row">
        <span class="ps-drawer-label">力竭等级</span>
        <Stepper
:value="level" minus-label="少一级" plus-label="多一级" :minus-disabled="ro || level <= 0" :plus-disabled="ro || (pips.length > 0 && level >= pips.length)"
          @minus="setLevel(level - 1)" @plus="setLevel(level + 1)" />
      </div>
      <p v-if="rule" class="ps-drawer-note">每一级的效果：<Term :label="`查看${rule.label}`" @open="openEntry(rule.ref, rule.label)">{{ rule.label }}</Term></p>
    </template>

    <template v-else>
      <p v-if="!deathShown(s)" class="ps-drawer-note">这个人物现在不需要死亡豁免。</p>
      <div v-for="which in (['success', 'failure'] as const)" :key="which" class="ps-drawer-row">
        <span class="ps-drawer-label">{{ which === 'success' ? '成功' : '失败' }}</span>
        <span class="ps-pips" role="group" :aria-label="which === 'success' ? '死亡豁免成功' : '死亡豁免失败'">
          <button v-for="n in 3" :key="n" type="button" class="ps-pip" :data-on="n <= Number(death[which] ?? 0) || undefined" :data-kind="which" :disabled="ro" :aria-label="`设为 ${n}`" @click="setDeath(which, n)">{{ n }}</button>
        </span>
      </div>
      <div class="ps-drawer-actions">
        <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="ps-drawer-death-roll" @click="modal.done(); triggerCheck({ actorId: person.id, kind: 'death' }, $event)">掷死亡豁免</button>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" @click="resetDeath">重置</button>
      </div>
    </template>
  </div>
</template>
