<script setup lang="ts">
// 右栏里的一枚棋子（P8-6A 设计稿 §5.4②）：底部快捷栏能做的这里全能做。没有的数据不占行。
import HeightControl from './HeightControl.vue'
import HeightRuler from './HeightRuler.vue'
import TokenVision from './TokenVision.vue'
import { ownImage } from '../../../core/map/token-look'
import { artLocked } from '../../../core/map/facing'
import { computed, ref } from 'vue'
import { refKey, type HolderRef } from '../../../core/map/refs'
import { tokenFlags, type TokenAppearance } from '../../../core/map/token-data'
import { useMapStore } from '../../../stores/map'
import { useMapMovementStore } from '../../../stores/map-movement'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { CATEGORIES, useRosterStore } from '../../../stores/roster'
import { tokenKey } from '../../../stores/status-service'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import Segmented from '../../kit/Segmented.vue'
import Switch from '../../kit/Switch.vue'
import StatusBar from '../../person/StatusBar.vue'
import { openPortraitStudio } from '../../person/avatar/open-studio'
import { openStatusPicker } from '../../person/status-open'
import HeldEnd from '../object/HeldEnd.vue'
import HeldPane from '../object/HeldPane.vue'
import TabRow from '../object/TabRow.vue'
import { usePaneScroll, vObTop } from '../object/pane-scroll'
import { useHeld } from '../object/use-held'
import { linkPerson, openConvert, openPersonFromMap, openTokenCard, applyEntryTo, applyLabel } from './open-token'
import { useNotesUi } from '../notes/use-notes'
import TokenFace from './TokenFace.vue'
import TokenHp from './TokenHp.vue'
import { useTokenStatus } from './use-token-status'

const props = defineProps<{ scene: string; id: string }>()
const map = useMapStore(), tokens = useMapTokensStore(), roster = useRosterStore()
if (!roster.rows.length && !roster.loading) void roster.load()

const token = computed(() => tokens.spot(props.scene, props.id)?.token ?? null)
const flags = computed(() => tokenFlags(token.value))
const row = computed(() => (flags.value.personId ? roster.rows.find((r) => r.id === flags.value.personId) ?? null : null))
const name = computed(() => tokens.nameOf(token.value))
const notesUi = useNotesUi()
const kind = computed(() => {
  if (flags.value.personId) return CATEGORIES.find((c) => c.id === row.value?.category)?.label ?? '人物'
  const ref = flags.value.entryRef
  if (ref) {
    // 棋子可能叫别的，副标题写资料的名字
    const view = notesUi.entryView(ref.set, ref.prop, ref.hash)
    return `资料库 · ${tokens.specs?.entries.find((e) => e.prop === ref.prop)?.label ?? '条目'}${typeof view === 'string' ? '' : `：${view.name}`}`
  }
  return '棋子'
})
const ro = computed(() => map.readOnly)
const showRuler = ref(false)
const movement = useMapMovementStore()
const modes = computed(() => (token.value ? movement.optionsOf(token.value) : []))
const mode = computed(() => (token.value ? movement.modeOf(token.value) : null))

const holder = (): HolderRef => (flags.value.personId ? { kind: 'actor', actor: flags.value.personId } : { kind: 'embedded', scene: props.scene, field: 'tokens', id: props.id })
const held = useHeld(holder, () => name.value)
const tab = ref<'control' | 'look' | 'notes' | 'related'>('control')
const tabs = computed(() => [{ id: 'control' as const, label: '控制' }, { id: 'look' as const, label: '外观' }, ...held.tabs.value])
/** 笔记、关联这两页和地图对象是同一份。 */
const heldTab = computed(() => (tab.value === 'notes' || tab.value === 'related' ? tab.value : null))

const status = useTokenStatus(() => flags.value.personId ?? tokenKey(props.scene, props.id))
const ac = computed(() => (flags.value.personId ? row.value?.ac : flags.value.runtime?.ac) ?? null)
const speed = computed(() => (flags.value.personId ? tokens.speedOf(row.value) : flags.value.runtime?.speed ?? null))

const menu = computed<MenuItem[]>(() => [
  ...(flags.value.personId ? [] : [{ key: 'copy', label: '复制一枚', disabled: ro.value }]),
  ...(flags.value.entryRef && !flags.value.personId ? [{ key: 'swap', label: '换一份资料…', disabled: ro.value }, { key: 'unapply', label: '取消套用', disabled: ro.value }] : []),
  { key: 'top', label: '置顶', disabled: ro.value }, { key: 'bottom', label: '置底', disabled: ro.value },
  { key: 'remove', label: flags.value.personId ? '撤下' : '删除', danger: true, sep: true, disabled: ro.value },
])
function act(key: string): void {
  if (key === 'copy') void tokens.duplicate(props.scene, props.id)
  else if (key === 'swap') void applyEntryTo(props.scene, props.id)
  else if (key === 'unapply') void tokens.clearEntry(props.scene, props.id)
  else if (key === 'remove') void tokens.remove(props.scene, props.id)
  else void tokens.restack(props.scene, props.id, key as 'top' | 'bottom')
}
function rename(e: Event): void {
  const box = e.target as HTMLInputElement, next = box.value.trim()
  if (!next || next === name.value) { box.value = name.value; return }
  const person = flags.value.personId
  if (person) void tokens.setFlags(props.scene, props.id, '已改名', { named: next === tokens.personName(person) ? undefined : true }, { name: next })
  else void tokens.setOfficial(props.scene, props.id, '已改名', { name: next })
}
const set = (label: string, fields: Record<string, unknown>): void => { void tokens.setOfficial(props.scene, props.id, label, fields) }
const secret = computed({ get: () => !!flags.value.secret || token.value?.hidden === true, set: (on: boolean) => void tokens.setSecret(props.scene, props.id, on) })
const locked = computed({ get: () => token.value?.locked === true, set: (on: boolean) => set(on ? '已锁定位置' : '已解锁', { locked: on }) })
const turns = computed({ get: () => !token.value || !artLocked(token.value), set: (on: boolean) => void tokens.setTurns(props.scene, props.id, on) })
const autoTurn = computed({ get: () => flags.value.autoTurn !== false, set: (on: boolean) => void tokens.setFlags(props.scene, props.id, on ? '移动时自动转向' : '关闭移动时自动转向', { autoTurn: on ? undefined : false }) })
const centre = (): void => {
  const shape = map.sceneObjects.items.find((i) => i.key === `tokens:${props.id}`)?.shape
  if (shape?.type === 'rect') map.focusOn({ x: shape.x + shape.width / 2, y: shape.y + shape.height / 2 })
}

const size = computed(() => Number(token.value?.width ?? 1))
const tall = computed(() => Number(token.value?.height ?? 1))
const square = computed(() => size.value === tall.value)
const rotation = computed(() => Math.round(Number(token.value?.rotation ?? 0)))
const texture = computed(() => (token.value?.texture ?? {}) as { src?: string; scaleX?: number; scaleY?: number })
const zoom = computed(() => Math.abs(Number(texture.value.scaleX ?? 1)))
const look = computed(() => flags.value.appearance ?? {})
/** 框形、框色、底色：和换皮窗口走同一个动作（记下改之前的样子，「恢复默认」放得回去）。 */
const setLook = (patch: TokenAppearance): void => { const { base: _b, ...had } = look.value; void tokens.applyLook(props.scene, props.id, { face: { ...had, ...patch }, src: ownImage(token.value!) }) }
const SIZES = [0.5, 1, 2, 3, 4]
const RINGS = [{ value: '', label: '按态度' }, { value: '#4f9d5d', label: '绿' }, { value: '#c9574b', label: '红' }, { value: '#c9a13b', label: '黄' }, { value: '#4a7fb5', label: '蓝' }, { value: '#e8e4da', label: '白' }]
const root = ref<HTMLElement | null>(null)
usePaneScroll(root)
const origin = computed(() => String((token.value?._stats as { compendiumSource?: unknown } | undefined)?.compendiumSource ?? ''))
</script>

<template>
  <section v-if="token" ref="root" class="ob mn-tk" data-testid="token-pane" :data-notes-drop="refKey(holder())">
    <div v-ob-top class="ob-top">
    <header class="mn-tk__head">
      <button v-if="!ro" type="button" class="mn-tk__skin" aria-label="换棋子图" title="换棋子图" data-testid="token-skin" @click="openPortraitStudio(name, { scene, id })"><TokenFace big :look="tokens.lookOf(token)" /><Icon name="pencil-simple" :size="10" /></button>
      <TokenFace v-else big :look="tokens.lookOf(token)" />
      <div class="mn-tk__title">
        <input class="mn-tk__name" type="text" :value="name" :readonly="ro" :title="flags.personId ? '改名只改这一枚棋子，不动人物卡' : '改名'" aria-label="棋子名字" data-testid="token-name" @change="rename" @keydown.enter="($event.target as HTMLInputElement).blur()">
        <span class="mn-tk-muted">{{ kind }}</span>
      </div>
      <MoreMenu :label="name" :items="menu" testid="token-menu" @select="act" />
    </header>
    <div class="mn-tk__main">
      <button v-if="flags.personId" type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" data-testid="token-open-person" @click="openPersonFromMap(flags.personId!)">打开人物卡</button>
      <template v-else-if="flags.entryRef">
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" data-testid="token-open-entry" @click="openTokenCard(scene, id)">查看资料卡</button>
        <button v-if="tokens.canConvert(token) && !ro" type="button" class="trpg-btn trpg-btn--small" data-testid="token-to-person" @click="openConvert(scene, id)">转成人物…</button>
      </template>
      <template v-else-if="!ro">
        <button v-if="tokens.specs" type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" data-testid="token-apply" @click="applyEntryTo(scene, id)">{{ applyLabel() }}</button>
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="token-link" @click="linkPerson(scene, id)">关联人物…</button>
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="token-new-person" @click="openConvert(scene, id)">建为新人物…</button>
      </template>
      <button type="button" class="trpg-btn trpg-btn--small" data-testid="token-centre" @click="centre"><Icon name="crosshair" :size="14" />居中</button>
    </div>
    <TabRow v-model="tab" :tabs="tabs" :label="tabs.map((x) => x.label).join('、')">
      <template #end><HeldEnd v-if="heldTab" :held="held" :page="heldTab" /></template>
    </TabRow>
    </div>
    <HeldPane v-if="heldTab" class="ob-body" :held="held" :page="heldTab" />
    <div v-else-if="tab === 'control'" class="ob-body mn-tk__body" role="tabpanel">
      <p v-if="ac !== null || speed || mode" class="mn-tk__block mn-tk__stats"><span v-if="ac !== null">护甲 <b>{{ ac }}</b></span><label v-if="modes.length > 1">速度 <select class="trpg-input mn-tk__speed" :value="mode?.id" :disabled="ro" aria-label="移动方式" data-testid="token-speed" @change="movement.setMode([id], ($event.target as HTMLSelectElement).value)"><option v-for="o in modes" :key="o.id" :value="o.id">{{ o.label }} {{ o.feet }} 尺</option></select></label><span v-else-if="mode" data-testid="token-speed">速度 <b>{{ mode.label }} {{ mode.feet }} 尺</b></span><span v-else-if="speed">速度 <b>{{ speed }}</b></span></p>
      <HeightControl :ids="[id]" @ruler="showRuler = !showRuler" />
      <HeightRuler v-if="showRuler" :ids="[id]" />
      <div class="mn-tk__block"><TokenHp :scene="scene" :id="id" /></div>
      <div class="mn-tk__block">
        <p v-if="status.error.value" class="mn-tk-muted" role="alert">状态没读出来：{{ status.error.value }}</p>
        <StatusBar v-else :rows="status.rows.value" :readonly="ro" :about="status.about" :can-see="status.canSee" @dismiss="status.dismiss" @level="status.level" @see="status.see">
          <template #end><button v-if="!ro" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet mn-tk__add" aria-label="添加状态与效果" title="添加状态与效果" data-testid="token-status-add" @click="openStatusPicker(flags.personId ?? tokenKey(scene, id))"><Icon name="plus" :size="14" /></button></template>
        </StatusBar>
      </div>
      <TokenVision :key="id" :scene="scene" :id="id" />
      <div class="mn-tk__block mn-tk__pair">
        <span class="mn-tk__switch">秘密<Switch v-model="secret" label="秘密" :disabled="ro" /></span>
        <span class="mn-tk__switch">锁定位置<Switch v-model="locked" label="锁定位置" :disabled="ro" /></span>
      </div>
      <details class="mn-tk__block mn-tk__fold" data-testid="token-identity">
        <summary>身份与来源</summary>
        <p class="mn-tk-muted">{{ flags.personId ? `和人物卡「${row?.name ?? name}」同步` : flags.entryRef ? '从资料库放的，血量和状态只记在这一枚上' : '没有关联人物，血量和状态只记在这一枚上' }}</p>
        <p v-if="origin" class="mn-tk-muted">导入原件来源：{{ origin }}</p>
        <div v-if="!ro" class="mn-tk__main">
          <template v-if="flags.personId"><button v-if="row?.category !== 'party'" type="button" class="trpg-btn trpg-btn--small" data-testid="token-unlink" @click="tokens.unlink(scene, id)">解除同步</button></template>
          <template v-else>
            <button type="button" class="trpg-btn trpg-btn--small" @click="linkPerson(scene, id)">关联已有人物…</button>
            <button type="button" class="trpg-btn trpg-btn--small" data-testid="token-copy" @click="tokens.duplicate(scene, id)">复制</button>
          </template>
        </div>
      </details>
    </div>
    <div v-else class="ob-body mn-tk__body" role="tabpanel" data-testid="token-look">
      <label class="mn-tk__row">占格<select class="trpg-input" :value="square ? size : ''" :disabled="ro" data-testid="token-size" @change="tokens.resize(scene, id, Number(($event.target as HTMLSelectElement).value))"><option v-if="!square" value="" disabled>{{ size }}×{{ tall }}</option><option v-for="n in SIZES.includes(size) || !square ? SIZES : [...SIZES, size]" :key="n" :value="n">{{ n }}×{{ n }}</option></select></label>
      <label class="mn-tk__row">图片缩放<input type="range" min="0.5" max="2.5" step="0.05" :value="zoom" :disabled="ro" @change="set('已缩放图片', { texture: { ...texture, scaleX: Number(($event.target as HTMLInputElement).value) * Math.sign(texture.scaleX || 1), scaleY: Number(($event.target as HTMLInputElement).value) * Math.sign(texture.scaleY || 1) } })"></label>
      <label class="mn-tk__row">朝向<input class="trpg-input" type="number" min="0" max="359" step="15" :value="rotation" :disabled="ro" data-testid="token-rotation" @change="set('已转向', { rotation: ((Number(($event.target as HTMLInputElement).value) % 360) + 360) % 360 })"></label>
      <div class="mn-tk__row"><span>图片随朝向旋转</span><Switch v-model="turns" label="图片随朝向旋转" :disabled="ro" /></div>
      <div class="mn-tk__row"><span>移动时自动转向</span><Switch v-model="autoTurn" label="移动时自动转向" :disabled="ro" data-testid="token-autoturn" /></div>
      <div class="mn-tk__row">框形<Segmented :model-value="token ? tokens.lookOf(token).shape : 'round'" label="框形" :options="[{ value: 'round', label: '圆' }, { value: 'square', label: '方' }, { value: 'none', label: '无框' }]" @update:model-value="setLook({ shape: $event as 'round' })" /></div>
      <label class="mn-tk__row">态度<select class="trpg-input" :value="Number(token.disposition ?? 0)" :disabled="ro" @change="set('已改态度', { disposition: Number(($event.target as HTMLSelectElement).value) })"><option :value="1">友善</option><option :value="0">中立</option><option :value="-1">敌对</option><option :value="-2">未知</option></select></label>
      <label class="mn-tk__row">框色<select class="trpg-input" :value="look.ring ?? ''" :disabled="ro" @change="setLook({ ring: ($event.target as HTMLSelectElement).value || null })"><option v-for="c in RINGS" :key="c.value" :value="c.value">{{ c.label }}</option></select></label>
      <label class="mn-tk__row">不透明度<input type="range" min="0.2" max="1" step="0.05" :value="Number(token.alpha ?? 1)" :disabled="ro" @change="set('已改透明度', { alpha: Number(($event.target as HTMLInputElement).value) })"></label>
    </div>
  </section>
</template>
