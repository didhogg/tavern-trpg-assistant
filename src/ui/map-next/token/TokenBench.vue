<script setup lang="ts">
// 棋子的底部快捷栏（P8-6A §5.4①）：和工具工作台同一套外壳、同一个停靠位；真工具开着时让给工具，不把棋子塞进 tools.active。
import { computed, ref, watch } from 'vue'
import { activeRows } from '../../../core/status'
import { useMapStore } from '../../../stores/map'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { useRosterStore } from '../../../stores/roster'
import { tokenKey } from '../../../stores/status-service'
import Icon from '../../kit/Icon.vue'
import { openStatusPicker } from '../../person/status-open'
import TokenHp from './TokenHp.vue'
import { useTokenStatus } from './use-token-status'

/** pane = 放在右栏里那一份（多选用），不带收起。 */
defineProps<{ float?: boolean; pane?: boolean }>()
const map = useMapStore(), tokens = useMapTokensStore(), roster = useRosterStore()
if (!roster.rows.length && !roster.loading) void roster.load()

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
const secret = computed(() => (many.value ? tokens.members.every((m) => m.flags.secret || m.token.hidden) : !!one.value && (!!one.value.flags.secret || one.value.token.hidden === true)))
const locked = computed(() => (many.value ? tokens.members.every((m) => m.token.locked) : one.value?.token.locked === true))
function toggleSecret(): void { if (many.value) void tokens.secretMany(!secret.value); else if (one.value) void tokens.setSecret(one.value.scene, one.value.id, !secret.value) }
function toggleLock(): void { if (many.value) void tokens.lockMany(!locked.value); else if (one.value) void tokens.setOfficial(one.value.scene, one.value.id, locked.value ? '已解锁' : '已锁定位置', { locked: !locked.value }) }
function remove(): void { if (many.value) void tokens.removeMany(); else if (one.value) void tokens.remove(one.value.scene, one.value.id) }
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
        <button v-if="hp" type="button" class="trpg-btn trpg-btn--small" :aria-expanded="hpOpen" data-testid="token-bench-hp" @click="hpOpen = !hpOpen">生命 {{ hp.value }}/{{ hp.max }}</button>
        <button v-if="!ro" type="button" class="trpg-btn trpg-btn--small" data-testid="token-bench-status" :title="marks.map((r) => r.name).join('、')" @click="openStatusPicker(target())">状态{{ marks.length ? ` ${marks.length}` : "" }}</button>
      </template>
      <select v-if="many && tokens.manyFree" class="trpg-input mn-tkbench__select" aria-label="态度" value="" :disabled="ro" @change="tokens.dispositionMany(Number(($event.target as HTMLSelectElement).value)); ($event.target as HTMLSelectElement).value = ''"><option value="" disabled>态度…</option><option :value="1">友善</option><option :value="0">中立</option><option :value="-1">敌对</option><option :value="-2">未知</option></select>
      <button v-if="!many || tokens.manyFree" type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-on': secret }" :aria-pressed="secret" :disabled="ro" data-testid="token-bench-secret" @click="toggleSecret">秘密</button>
      <button type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-on': locked }" :aria-pressed="locked" :disabled="ro" data-testid="token-bench-lock" @click="toggleLock">锁定</button>
      <button v-if="one && !one.flags.personId" type="button" class="trpg-btn trpg-btn--small" :disabled="ro" data-testid="token-bench-copy" @click="tokens.duplicate(one.scene, one.id)">复制</button>
      <button v-if="many && tokens.multiTeam" type="button" class="trpg-btn trpg-btn--small" :disabled="ro" data-testid="token-bench-fold" @click="tokens.foldMulti()">收拢</button>
      <button v-if="many && tokens.multiTeam" type="button" class="trpg-btn trpg-btn--small" :disabled="ro" data-testid="token-bench-remove" @click="remove">撤下</button>
      <button v-if="!many || tokens.manyFree" type="button" class="trpg-btn trpg-btn--small" :disabled="ro" data-testid="token-bench-remove" @click="remove">{{ removeWord }}</button>
      <div v-if="hpOpen && one" class="mn-tkbench__hp"><TokenHp :scene="one.scene" :id="one.id" compact /></div>
    </div>
  </section>
</template>
