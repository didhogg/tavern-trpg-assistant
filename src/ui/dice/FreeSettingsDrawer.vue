<script setup lang="ts">
import { computed, ref } from 'vue'
import { ADVANCED_MODS, presetById, TARGET_PRESETS, type TargetPresetId } from '../../rules/dice'
import { useDicePrefsStore } from '../../stores/dice-prefs'
import { useDiceStore } from '../../stores/dice'
import HelpPopover from '../kit/HelpPopover.vue'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'

defineProps<{ animOn: boolean }>()
const emit = defineEmits<{ 'toggle-anim': [] }>()

const dice = useDiceStore()
const prefs = useDicePrefsStore()
const presetName = ref('')

const currentPreset = computed(() => presetById(prefs.targetPreset))

function saveCurrentPreset(): void {
  if (!dice.text.trim()) return
  dice.savePreset(presetName.value)
  presetName.value = ''
}

function loadAndClose(id: string): void {
  if (dice.loadPreset(id)) dice.settingsOpen = false
}
</script>

<template>
  <section class="trpg-dfree__settings" aria-label="自由骰设置" data-testid="free-settings-drawer">
    <header class="trpg-dfree__set-head">
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" data-testid="free-settings-back" @click="dice.settingsOpen = false">
        <Icon name="caret-left" :size="14" />返回自由骰
      </button>
      <strong>自由骰设置</strong>
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" data-testid="free-settings-reset" @click="prefs.resetDefaults()">重置</button>
    </header>

    <div class="trpg-dfree__set-tabs" role="tablist" aria-label="设置分页">
      <button type="button" role="tab" :aria-selected="dice.settingsTab === 'advanced'" data-testid="free-set-tab-advanced" @click="dice.settingsTab = 'advanced'">快捷高阶</button>
      <button type="button" role="tab" :aria-selected="dice.settingsTab === 'target'" data-testid="free-set-tab-target" @click="dice.settingsTab = 'target'">目标与判定</button>
      <button type="button" role="tab" :aria-selected="dice.settingsTab === 'anim'" data-testid="free-set-tab-anim" @click="dice.settingsTab = 'anim'">动画与常用</button>
    </div>

    <div class="trpg-dfree__set-body">
      <template v-if="dice.settingsTab === 'advanced'">
        <p class="trpg-dice__small">勾选的项目会显示在主盘「高阶」药丸栏，点击右侧 (?) 可看具体用法与示例。</p>
        <ul class="trpg-dfree__set-list">
          <li v-for="m in ADVANCED_MODS" :key="m.id" class="trpg-dfree__set-item">
            <label class="trpg-dfree__check-lbl">
              <input
                type="checkbox"
                :checked="prefs.visibleAdvancedIds.includes(m.id)"
                :data-testid="`free-set-adv-${m.id}`"
                @change="prefs.toggleVisibleAdvanced(m.id)"
              />
              <span><b>{{ m.label }}</b><small>{{ m.defaultFormula }}</small></span>
            </label>
            <HelpPopover :title="m.helpTitle" :lines="m.helpLines" />
          </li>
        </ul>
        <div class="trpg-dfree__grid2">
          <label class="trpg-dfree__inline-lbl">
            <span>爆炸上限</span>
            <input v-model.number="prefs.explodeCap" type="number" min="1" max="100" class="trpg-input trpg-dfree__dc-input" @change="prefs.persist()" />
          </label>
          <label class="trpg-dfree__inline-lbl">
            <span>重骰上限</span>
            <input v-model.number="prefs.rerollCap" type="number" min="1" max="50" class="trpg-input trpg-dfree__dc-input" @change="prefs.persist()" />
          </label>
        </div>
      </template>

      <template v-else-if="dice.settingsTab === 'target'">
        <p class="trpg-dice__small">选择常用判定预设后可微调默认难度与区间，主盘点击「目标」即可开关。</p>
        <ul class="trpg-dfree__set-list">
          <li v-for="p in TARGET_PRESETS" :key="p.id" class="trpg-dfree__set-item">
            <label class="trpg-dfree__check-lbl">
              <input
                type="radio" name="trpg-free-preset" :value="p.id" :checked="prefs.targetPreset === p.id"
                @change="prefs.applyPreset(p.id as TargetPresetId)"
              />
              <span><b>{{ p.label }}</b><small>{{ p.hint }}</small></span>
            </label>
          </li>
        </ul>
        <div class="trpg-dfree__box">
          <div class="trpg-dfree__grid2">
            <label class="trpg-dfree__inline-lbl">
              <span>{{ currentPreset.targetLabel }}</span>
              <input v-model.number="prefs.targetValue" type="number" class="trpg-input trpg-dfree__dc-input" @input="prefs.persist()" />
            </label>
            <label class="trpg-dfree__inline-lbl">
              <span>CoC 分级</span>
              <Switch v-model="prefs.tiered" label="显示困难与极难分级" @update:model-value="prefs.persist()" />
            </label>
          </div>
          <div class="trpg-dfree__grid2">
            <label class="trpg-dfree__inline-lbl">
              <span>大成功</span>
              <input v-model.number="prefs.critMin" type="number" class="trpg-input trpg-dfree__tiny-num" aria-label="大成功最小" @input="prefs.persist()" />
              <span>~</span>
              <input v-model.number="prefs.critMax" type="number" class="trpg-input trpg-dfree__tiny-num" aria-label="大成功最大" @input="prefs.persist()" />
            </label>
            <label class="trpg-dfree__inline-lbl">
              <span>大失败</span>
              <input v-model.number="prefs.fumbleMin" type="number" class="trpg-input trpg-dfree__tiny-num" aria-label="大失败最小" @input="prefs.persist()" />
              <span>~</span>
              <input v-model.number="prefs.fumbleMax" type="number" class="trpg-input trpg-dfree__tiny-num" aria-label="大失败最大" @input="prefs.persist()" />
            </label>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="trpg-dfree__set-row">
          <span>启用骰盘动画（关闭后收起成单行）</span>
          <Switch :model-value="animOn" label="启用骰盘动画" @update:model-value="emit('toggle-anim')" />
        </div>
        <p class="trpg-dice__small" data-testid="free-anim-note">
          当前仅开放一套经典 SVG 旋转动画（主题配色多切面骰子）；更多动画方案待后续接入开源骰盘动画库。
        </p>
        <div class="trpg-dfree__box">
          <div class="trpg-dice__preset-save">
            <input
              v-model="presetName" class="trpg-input" type="text" placeholder="名称（留空用当前备注/骰式）"
              aria-label="常用骰式名称" @keydown.stop @keydown.enter.prevent="saveCurrentPreset"
            />
            <button class="trpg-btn trpg-btn--small" type="button" :disabled="!dice.text.trim()" data-testid="dice-preset-save" @click="saveCurrentPreset">保存当前</button>
          </div>
          <p v-if="!dice.presets.length" class="trpg-dice__small">还没有保存的常用骰式（会连同备注与目标设定一起保存）。</p>
          <ul v-else class="trpg-dice__preset-list">
            <li v-for="p in dice.presets" :key="p.id">
              <button type="button" class="trpg-dice__preset-load" @click="loadAndClose(p.id)">
                <b>{{ p.name }}</b><small>{{ p.formula }}</small>
              </button>
              <button type="button" class="trpg-icon-btn" :aria-label="`移除常用骰式 ${p.name}`" @click="dice.removePreset(p.id)"><Icon name="x" :size="14" /></button>
            </li>
          </ul>
        </div>
      </template>
    </div>
  </section>
</template>
