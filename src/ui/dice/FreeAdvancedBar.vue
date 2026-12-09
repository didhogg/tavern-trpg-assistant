<script setup lang="ts">
import { computed, ref } from 'vue'
import { ADVANCED_MODS, type AdvancedModId } from '../../rules/dice'
import { useDicePrefsStore } from '../../stores/dice-prefs'
import { useDiceStore } from '../../stores/dice'
import HelpPopover from '../kit/HelpPopover.vue'

const dice = useDiceStore()
const prefs = useDicePrefsStore()

const activeMod = ref<AdvancedModId | null>(null)
const dropCount = ref(1)
const cmpOp = ref<'=' | '>' | '>=' | '<' | '<='>('>=')
const cmpVal = ref(8)
const botchVal = ref(1)

const visibleMods = computed(() =>
  ADVANCED_MODS.filter((m) => prefs.visibleAdvancedIds.includes(m.id)),
)
const activeDef = computed(() => ADVANCED_MODS.find((m) => m.id === activeMod.value) ?? null)

function pickMod(id: AdvancedModId): void {
  activeMod.value = id
  if (id === 'dl' || id === 'dh') dropCount.value = 1
  else if (id === 'explode' || id === 'explodeOnce') { cmpOp.value = '>='; cmpVal.value = 0 }
  else if (id === 'rerollOnce' || id === 'rerollRec') { cmpOp.value = '<'; cmpVal.value = 3 }
  else if (id === 'success') { cmpOp.value = '>='; cmpVal.value = 8 }
  else if (id === 'botch') botchVal.value = 1
  dice.applyAdvanced(id, {
    dropCount: dropCount.value,
    cmpOp: cmpOp.value,
    cmpVal: cmpVal.value > 0 ? cmpVal.value : undefined,
    botchVal: botchVal.value,
  })
}

function tweak(): void {
  if (!activeMod.value) return
  dice.applyAdvanced(activeMod.value, {
    dropCount: dropCount.value,
    cmpOp: cmpOp.value,
    cmpVal: cmpVal.value > 0 ? cmpVal.value : undefined,
    botchVal: botchVal.value,
  }, true)
}
</script>

<template>
  <section class="trpg-dfree__box" aria-label="高阶骰法" data-testid="free-advanced-bar">
    <div class="trpg-dfree__adv-pills">
      <div v-for="m in visibleMods" :key="m.id" class="trpg-dfree__adv-pill-wrap">
        <button
          type="button" class="trpg-btn trpg-btn--small trpg-dcheck__chip"
          :data-active="activeMod === m.id" :data-testid="`free-adv-${m.id}`" @click="pickMod(m.id)"
        >
{{ m.label }}
</button>
        <HelpPopover :title="m.helpTitle" :lines="m.helpLines" :test-id="`free-adv-help-${m.id}`" />
      </div>
      <button
        type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet"
        data-testid="free-adv-customize" @click="dice.openSettings('advanced')"
      >
自定义 ⚙
</button>
    </div>

    <div v-if="activeDef && activeDef.id !== 'fate'" class="trpg-dfree__adv-tweak" data-testid="free-adv-tweak">
      <span class="trpg-dice__small">{{ activeDef.short }} 参数</span>
      <template v-if="activeDef.id === 'dl' || activeDef.id === 'dh'">
        <label class="trpg-dfree__inline-lbl">
          <span>舍弃颗数</span>
          <input v-model.number="dropCount" type="number" min="1" max="50" class="trpg-input trpg-dfree__dc-input" @input="tweak" @keydown.stop />
        </label>
      </template>
      <template v-else-if="activeDef.id === 'botch'">
        <label class="trpg-dfree__inline-lbl">
          <span>扣成功点数</span>
          <input v-model.number="botchVal" type="number" min="1" max="100" class="trpg-input trpg-dfree__dc-input" @input="tweak" @keydown.stop />
        </label>
      </template>
      <template v-else>
        <select v-model="cmpOp" class="trpg-input trpg-dfree__op-select" aria-label="比较方式" @change="tweak">
          <option value="=">=</option>
          <option value=">=">≥</option>
          <option value=">">&gt;</option>
          <option value="<=">≤</option>
          <option value="<">&lt;</option>
        </select>
        <input
          v-model.number="cmpVal" type="number" min="0" max="100" class="trpg-input trpg-dfree__dc-input"
          :placeholder="activeDef.category === 'explode' ? '0=最大面' : '点数'"
          aria-label="条件数值" @input="tweak" @keydown.stop
        />
      </template>
    </div>
  </section>
</template>
