<script setup lang="ts">
// 棋子的底部快捷栏（P8-6A §5.4①）：和工具工作台同一套外壳、同一个停靠位；真工具开着时让给工具，不把棋子塞进 tools.active。
import { armed } from './placing'
import { askPlace } from '../pick-place'
import CarriedLight from './CarriedLight.vue'
import { useLightTool } from '../light-tool'
import { useMapSightStore } from '../../../stores/map-sight'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, inject, ref, watch } from 'vue'
import { activeRows } from '../../../core/status'
import { MAP_FLAG } from '../../../core/map/data'
import { allTokens } from '../../../core/map/token-data'
import { useMapStore } from '../../../stores/map'
import { useMapMovementStore } from '../../../stores/map-movement'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { useRosterStore } from '../../../stores/roster'
import { useToastStore } from '../../../stores/toast'
import { tokenKey } from '../../../stores/status-service'
import Icon from '../../kit/Icon.vue'
import { openStatusPicker } from '../../person/status-open'
import TokenHp from './TokenHp.vue'
import { heightOpen, pathPick } from './ruler'
import HeightControl from './HeightControl.vue'
import HeightRuler from './HeightRuler.vue'
import { useTokenStatus } from './use-token-status'

/** pane = 放在右栏里那一份（多选用），不带收起。 */
const props = defineProps<{ float?: boolean; pane?: boolean }>()
/** 手机上按住拖的时候点不到底栏：给一个点着走的入口。 */
const touch = computed(() => !!props.float || matchMedia('(pointer: coarse)').matches)
const map = useMapStore(), tokens = useMapTokensStore(), roster = useRosterStore(), toast = useToastStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
if (!roster.rows.length && !roster.loading) void roster.load()

const lamp = useLightTool(), sight = useMapSightStore(), lightOpen = ref(false)
const many = computed(() => tokens.members.length >= 2)
const one = computed(() => (many.value ? null : tokens.selected))
const name = computed(() => (many.value ? `已选 ${tokens.members.length} 枚` : tokens.nameOf(one.value?.token)))
const folded = ref(false)
const hpOpen = ref(false)
watch(() => one.value?.id, () => { hpOpen.value = false })
const target = (): string => { const t = one.value; return t ? t.flags.personId ?? tokenKey(t.scene, t.id) : 'token:none:none' }
const status = useTokenStatus(target)
const marks = computed(() => (one.value ? status.rows.value.filter((r) => !r.passive) : []) as ReturnType<typeof activeRows>)
const hp = computed(() => (one.value ? tokens.hpOf(one.value.token) : null))
const summary = computed(() => (one.value ? [hp.value ? `HP ${hp.value.value}/${hp.value.max}` : '', marks.value.map((r) => r.name).join('、')].filter(Boolean).join(' · ') : ''))
const ro = computed(() => map.readOnly)
const movement = useMapMovementStore(), modeOpen = ref(false)
const ids = computed(() => (many.value ? tokens.members.map((m) => m.id) : one.value ? [one.value.id] : []))
/** 多选只列大家都有的方式；速度写第一枚的。 */
const modes = computed(() => (many.value ? movement.sharedOptions(ids.value) : one.value ? movement.optionsOf(one.value.token) : []))
const mode = computed(() => { const t = many.value ? tokens.members[0]?.token : one.value?.token, own = t ? movement.modeOf(t) : null; return modes.value.find((o) => o.id === own?.id) ?? modes.value[0] ?? null })
const heightWord = computed(() => { if (many.value) return '高度'; const t = one.value?.token; if (!t) return '高度'; const v = movement.aboveOf(t); return v ? `${v} 尺` : '地面' })
/** 下栏那颗和画布角标开的是同一个浮层；多选时右栏里也有一份，各开各的，不然两个一起弹、互相抢点。 */
const paneHeight = ref(false)
const heightShown = computed({ get: () => (props.pane ? paneHeight.value : heightOpen.value), set: (v: boolean) => { if (props.pane) paneHeight.value = v; else heightOpen.value = v } })
watch(() => ids.value.join(), () => { heightShown.value = false })
/** 移到别层别图：用全插件同一个「移到…」小窗（带搜索），图按地图列表的顺序和层级，多层图每层一行。 */
async function askSend(): Promise<void> {
  const got = await askPlace(`把${many.value ? `${ids.value.length} 枚棋子` : `「${name.value}」`}移到哪张图，选好再点图上要放的地方`)
  if (got) sendTo(got.scene, got.level)
}
function sendTo(scene: string, level: string): void {
  const from = map.current!._id, list = ids.value.map((id) => ({ scene: from, id })), label = many.value ? `${list.length} 枚棋子` : tokens.nameOf(one.value!.token)
  map.open(scene)
  if (level) map.openLevel(level)
  armed.value = { label, size: 1, run: (at, snap) => movement.sendHere(list, at, snap) }
}
const secret = computed(() => (many.value ? tokens.members.every((m) => m.flags.secret || m.token.hidden) : !!one.value && (!!one.value.flags.secret || one.value.token.hidden === true)))
const locked = computed(() => (many.value ? tokens.members.every((m) => m.token.locked) : one.value?.token.locked === true))
function toggleSecret(): void { if (many.value) void tokens.secretMany(!secret.value); else if (one.value) void tokens.setSecret(one.value.scene, one.value.id, !secret.value) }
function toggleLock(): void { if (many.value) void tokens.lockMany(!locked.value); else if (one.value) void tokens.setOfficial(one.value.scene, one.value.id, locked.value ? '已解锁' : '已锁定位置', { locked: !locked.value }) }
function remove(): void { if (many.value) void tokens.removeMany(); else if (one.value) void tokens.remove(one.value.scene, one.value.id) }
const lightWord = computed(() => { const l = one.value ? lamp.find(`token:${one.value.id}`) : null; return l && lamp.lit(l) ? lamp.presets.find((p) => p.id === lamp.presetIdFor(l))?.label ?? '灯' : '灯' })
const summonCastId = computed(() => {
  const f = one.value?.token.flags as Record<string, Record<string, unknown>> | undefined
  const id = f?.[MAP_FLAG]?.summonCastId
  return typeof id === 'string' && id ? id : null
})
async function dismissSummonBatch(): Promise<void> {
  const castId = summonCastId.value
  if (!castId || ro.value) return
  const hits = allTokens(map.wholeMap).filter((s) => !s.folded && ((s.token.flags as Record<string, Record<string, unknown>> | undefined)?.[MAP_FLAG]?.summonCastId === castId))
  if (!hits.length) return
  const mark = map.undoMark()
  await map.writeTokens(hits.map((h) => ({ scene: h.scene, id: h.token._id, token: null })))
  map.clearSelection()
  map.undoToast(`已撤下本次召唤 ${hits.length} 枚`, mark)
  toast.info(`已成批撤下召唤物（${hits.length} 枚），野生同类不受影响`)
}
const removeWord = computed(() => (!many.value && one.value?.flags.personId ? '撤下' : many.value ? '移走' : '删除'))
function close(): void { if (many.value) tokens.clearMulti(); else map.clearSelection() }
</script>

<template>
  <section class="mn-bench mn-tkbench" :class="{ 'mn-bench--float': float, 'is-folded': folded && !pane, 'mn-tkbench--pane': pane }" :data-testid="pane ? 'token-batch' : 'token-bench'" :data-folded="folded ? 'true' : 'false'">
    <header class="mn-bench__head" :class="{ 'is-click': folded }" @click="folded && (folded = false)">
      <button v-if="!pane" class="mn-iconbtn" type="button" :aria-label="folded ? '展开棋子快捷栏' : '收起棋子快捷栏'" data-testid="token-bench-toggle" @click.stop="folded = !folded"><Icon :name="folded ? 'caret-right' : 'caret-down'" :size="14" /></button>
      <b data-testid="token-bench-title">{{ name }}</b>
      <span v-if="folded" class="mn-bench__sum">{{ summary }}</span>
      <span class="mn-bench__sp" />
      <button v-if="float" class="mn-iconbtn" type="button" aria-label="取消选中" @click.stop="close"><Icon name="x" :size="14" /></button>
    </header>
    <div v-if="!folded || pane" class="mn-bench__body mn-tkbench__body">
      <template v-if="one">
        <PopoverRoot v-if="hp" v-model:open="hpOpen">
          <PopoverTrigger as-child>
            <button type="button" class="mn-tkbtn" :aria-label="`生命 ${hp.value}/${hp.max}`" :title="`生命 ${hp.value}/${hp.max}`" data-testid="token-bench-hp"><Icon name="heart" :size="18" /><span>{{ hp.value }}/{{ hp.max }}</span></button>
          </PopoverTrigger>
          <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
            <PopoverContent class="mn-tkbench__pop" side="top" :side-offset="6" :collision-padding="8" data-testid="token-bench-hp-pop"><TokenHp :scene="one.scene" :id="one.id" /></PopoverContent>
          </PopoverPortal>
        </PopoverRoot>
        <button v-if="summonCastId && !ro" type="button" class="mn-tkbtn" aria-label="撤下本次召唤" title="按本次施放批次成批撤下召唤物（不动野生同类）" data-testid="token-bench-dismiss-summon" @click="dismissSummonBatch"><Icon name="trash" :size="18" /><span>撤召唤</span></button>
      <button v-if="!ro" type="button" class="mn-tkbtn" :aria-label="marks.length ? `状态：${marks.map((r) => r.name).join('、')}` : '状态'" :title="marks.map((r) => r.name).join('、') || '状态'" data-testid="token-bench-status" @click="openStatusPicker(target())"><Icon name="tag" :size="18" /><span>{{ marks.length ? `状态 ${marks.length}` : '状态' }}</span></button>
      </template>
      <button v-if="touch && one && !ro && !locked" type="button" class="mn-tkbtn" :class="{ 'is-on': pathPick?.id === one.id }" aria-label="移动" title="点地图选路走过去" data-testid="token-bench-go" @click="pathPick = pathPick ? null : { id: one.id, points: [], target: null }"><Icon name="route" :size="18" /><span>移动</span></button>
      <PopoverRoot v-if="mode" v-model:open="modeOpen">
        <PopoverTrigger as-child>
          <button type="button" class="mn-tkbtn" :aria-label="`移动方式 ${mode.label} ${mode.feet}`" :title="`移动方式：${mode.label} ${mode.feet} 尺`" data-testid="token-bench-move"><Icon :name="mode.icon" :size="18" /><span>{{ mode.label }} {{ mode.feet }}</span></button>
        </PopoverTrigger>
        <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
          <PopoverContent class="mn-tkbench__pop mn-tkbench__modes" side="top" :side-offset="6" :collision-padding="8" data-testid="token-bench-move-pop">
            <button v-for="o in modes" :key="o.id" type="button" class="trpg-btn trpg-btn--small" :class="{ 'trpg-btn--primary': o.id === mode.id }" :aria-pressed="o.id === mode.id" :disabled="ro" :data-testid="`token-mode-${o.id}`" @click="modeOpen = false; movement.setMode(ids, o.id)"><Icon :name="o.icon" :size="14" />{{ o.label }} {{ o.feet }} 尺</button>
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
      <PopoverRoot v-if="ids.length" v-model:open="heightShown">
        <PopoverTrigger as-child>
          <button type="button" class="mn-tkbtn" :aria-label="`高度 ${heightWord}`" title="高度" data-testid="token-bench-height"><Icon name="elevation" :size="18" /><span>{{ heightWord }}</span></button>
        </PopoverTrigger>
        <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
          <PopoverContent class="mn-tkbench__pop" side="top" :side-offset="6" :collision-padding="8" data-testid="token-bench-height-pop">
            <!-- 一枚：高度尺自带 − 数字 ＋ 落地那一行；几枚：只有“一起升降、设成一样高”，不放尺子，免得一拖就把大家拉平 -->
            <HeightControl v-if="many" :ids="ids" />
            <HeightRuler v-else :ids="ids" />
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
      <PopoverRoot v-if="ids.length && lamp.presets.length" v-model:open="lightOpen">
        <PopoverTrigger as-child>
          <button type="button" class="mn-tkbtn" :aria-label="`随身光 ${lightWord}`" title="随身光" data-testid="token-bench-light"><Icon name="lightbulb" :size="18" /><span>{{ lightWord }}</span></button>
        </PopoverTrigger>
        <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
          <PopoverContent class="mn-tkbench__pop mn-tkbench__light" side="top" :side-offset="6" :collision-padding="8" data-testid="token-bench-light-pop"><CarriedLight :ids="ids" /></PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
      <button v-if="one && sight.on && sight.gives(one.token)" type="button" class="mn-tkbtn" :class="{ 'is-on': sight.focus === one.id }" :aria-pressed="sight.focus === one.id" aria-label="仅看此人" title="画面只按这一个人看" data-testid="token-bench-focus" @click="sight.focus = sight.focus === one.id ? null : one.id"><Icon name="eye" :size="18" /><span>仅看此人</span></button>
      <button v-if="!ro && !locked && ids.length" type="button" class="mn-tkbtn" aria-label="移到别层或别图" title="移到别层或别图" data-testid="token-bench-send" @click="askSend"><Icon name="arrow-elbow-down-right" :size="18" /><span>移到…</span></button>
      <select v-if="many && tokens.manyFree" class="trpg-input mn-tkbench__select" aria-label="态度" value="" :disabled="ro" @change="tokens.dispositionMany(Number(($event.target as HTMLSelectElement).value)); ($event.target as HTMLSelectElement).value = ''"><option value="" disabled>态度…</option><option :value="1">友善</option><option :value="0">中立</option><option :value="-1">敌对</option><option :value="-2">未知</option></select>
      <button v-if="!many || tokens.manyFree" type="button" class="mn-tkbtn" :class="{ 'is-on': secret }" :aria-pressed="secret" aria-label="秘密" :title="secret ? '现在是秘密，点一下取消' : '设为秘密'" :disabled="ro" data-testid="token-bench-secret" @click="toggleSecret"><Icon :name="secret ? 'eye-slash' : 'eye'" :size="18" /><span>秘密</span></button>
      <button type="button" class="mn-tkbtn" :class="{ 'is-on': locked }" :aria-pressed="locked" aria-label="锁定" :title="locked ? '位置锁着，点一下解开' : '锁定位置'" :disabled="ro" data-testid="token-bench-lock" @click="toggleLock"><Icon :name="locked ? 'lock' : 'lock-open'" :size="18" /><span>锁定</span></button>
      <button v-if="one && !one.flags.personId" type="button" class="mn-tkbtn" aria-label="复制" title="复制一枚" :disabled="ro" data-testid="token-bench-copy" @click="tokens.duplicate(one.scene, one.id)"><Icon name="copy" :size="18" /><span>复制</span></button>
      <button v-if="many && tokens.multiTeam" type="button" class="mn-tkbtn" aria-label="收拢" title="收拢" :disabled="ro" data-testid="token-bench-fold" @click="tokens.foldMulti()"><Icon name="users" :size="18" /><span>收拢</span></button>
      <button v-if="many && tokens.multiTeam" type="button" class="mn-tkbtn" aria-label="撤下" title="撤下" :disabled="ro" data-testid="token-bench-remove" @click="remove"><Icon name="sign-out" :size="18" /><span>撤下</span></button>
      <button v-if="!many || tokens.manyFree" type="button" class="mn-tkbtn" :aria-label="removeWord" :title="removeWord" :disabled="ro" data-testid="token-bench-remove" @click="remove"><Icon :name="removeWord === '撤下' ? 'sign-out' : 'trash'" :size="18" /><span>{{ removeWord }}</span></button>
    </div>
  </section>
</template>
