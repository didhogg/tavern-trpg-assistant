<script setup lang="ts">
// 右栏「队伍」卡（P8-6A 设计稿 §5.3）：折叠、[坐标|棋子]、队员头像、只在做得到时出现的按钮、卡片内原地编队。
//   谁在哪只问 core/map/party-effective.ts；写入只走 stores/map-tokens.ts 和 map store 的 placeParty / clearParty。
import Switch from '../kit/Switch.vue'
import CarriedLight from './token/CarriedLight.vue'
import { useLightTool } from './light-tool'
import { useMapSightStore } from '../../stores/map-sight'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, inject, onMounted, ref, watch } from 'vue'
import { levelsOf } from '../../core/map/data'
import { hpShares } from '../../core/map/token-hp'
import { useCampaignStore } from '../../stores/campaign'
import { useMapStore } from '../../stores/map'
import { useMapMovementStore } from '../../stores/map-movement'
import { leaderAmong } from '../../core/map/party-effective'
import { findPersonToken } from '../../core/map/token-data'
import { flash } from './token/labels'
import SelectField from '../kit/SelectField.vue'
import { useMapTokensStore } from '../../stores/map-tokens'
import { useRosterStore } from '../../stores/roster'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import { NOT_PLACED, NOT_PLACED_BLANK, NO_MAPS_WHERE, RO_CLEAR, RO_PLACE } from './texts'
import { armed, startDrag, type PlaceSource } from './token/placing'
import TokenFace from './token/TokenFace.vue'
import { useMapTools } from './tools'

const props = defineProps<{ mode: 'none' | 'blank' | 'base' }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const map = useMapStore(), tokens = useMapTokensStore(), roster = useRosterStore(), campaign = useCampaignStore(), toast = useToastStore(), tools = useMapTools()

onMounted(() => void roster.backToList())
watch(() => campaign.workspace?.data.kernel, () => void roster.backToList())

const movement = useMapMovementStore()
const count = computed(() => map.members.length)
const present = computed(() => team.value.ids.filter((id) => state.value.here.some((s) => tokens.personOf(s.token) === id)))
const leader = computed(() => leaderAmong(map.wholeMap, team.value, (id) => present.value.includes(id)) ?? '')
const open = computed(() => !map.local?.partyFolded)
const toggle = (): void => { if (map.local) map.local.partyFolded = open.value }
const style = computed(() => map.partyStyle)
const setStyle = (v: 'mark' | 'token'): void => { const id = map.current?._id; if (map.local && id) map.local.partyMode[id] = v }

const who = computed(() => (tokens.teams.some((t) => t.who === map.focused.who) ? map.focused.who : tokens.teams[0]!.who))
const team = computed(() => tokens.teams.find((t) => t.who === who.value)!)
const state = computed(() => tokens.stateOfTeam(who.value))
const lamp = useLightTool(), sightStore = useMapSightStore(), lightOpen = ref(false)
const darkvision = computed(() => state.value.marker?.vision?.darkvision ?? sightStore.explore?.partySenses.find((x) => x.id.endsWith('darkvision'))?.range ?? 0)
function setDarkvision(e: Event): void { const v = Number((e.target as HTMLInputElement).value); if (Number.isFinite(v) && v >= 0) void tokens.setPartyVision(who.value, { darkvision: v }) }
const lightName = computed(() => { const l = lamp.find(`party:${who.value}`); return l && lamp.lit(l) ? lamp.presets.find((p) => p.id === lamp.presetIdFor(l))?.label ?? '自定' : '无' })
const paused = computed(() => !!tools.active)
const writable = computed(() => props.mode === 'base' && !map.readOnly && !map.placeBlocker && !paused.value)
const blocked = computed(() => (map.readOnly ? RO_PLACE : map.placeBlocker ?? ''))

const sceneName = (scene: string): string => map.scenes.find((s) => s._id === scene)?.name ?? '别的图'
const levelName = (scene: string, level: unknown): string => { const s = map.scenes.find((x) => x._id === scene); return (s && levelsOf(s).find((l) => l._id === level)?.name) || '' }
const people = computed(() => team.value.ids.map((id) => {
  const member = map.members.find((m) => m.id === id), hp = roster.rows.find((r) => r.id === id)?.hp
  const here = state.value.here.find((s) => tokens.personOf(s.token) === id)
  const folded = state.value.folded.find((s) => tokens.personOf(s.token) === id)
  const away = state.value.away.find((s) => tokens.personOf(s.token) === id)
  const at = here ? '本层' : folded ? '收拢' : away ? (away.scene === map.current?._id ? levelName(away.scene, away.token.level) || '别层' : '别的图') : '未放'
  const bar = hp?.max ? hpShares({ value: hp.value ?? 0, max: hp.effectiveMax ?? hp.max, temp: hp.temp ?? 0 }) : null
  return { id, name: member?.name ?? id, img: member?.img ?? null, at, here: here ?? away, bar }
}))

const where = computed(() => {
  if (props.mode === 'none') return NO_MAPS_WHERE
  if (map.party?.point || map.dragPreview) { const c = map.liveChain; if (c.length) return [...c].reverse().join(' › ') }
  return props.mode === 'blank' ? NOT_PLACED_BLANK : NOT_PLACED
})
/** 这个编组整个在别的图：给「带到这里」「去那里」。一个人都没放过（只剩个坐标标记）按「还没放」算。 */
const elsewhere = computed(() => {
  const s = state.value, scene = map.current?._id
  if (!scene || s.here.length || (s.marker && s.marker.scene === scene)) return false
  if (style.value === 'token' && !s.folded.length && !s.away.length) return false
  return s.away.every((x) => x.scene !== scene) && (!!s.marker || s.away.length > 0)
})
const nobody = computed(() => state.value.none.length > 0 && !state.value.here.length && !state.value.folded.length && !state.value.away.length)
const markerElsewhere = computed(() => {
  const m = state.value.marker
  if (!m || state.value.markerHere) return ''
  return `标记在 ${sceneName(m.scene)} ${levelName(m.scene, m.level)}，可以先分出小队`
})

const arm = (label: string, run: PlaceSource['run']): void => { armed.value = { label, size: 1, run } }
const personSource = (p: { id: string; name: string }): PlaceSource => ({ label: p.name, size: 1, run: (at, snap) => tokens.placePerson(p.id, at, snap) })
function go(scene: string, level: unknown, point?: { x: number; y: number }): void {
  map.open(scene)
  if (typeof level === 'string') map.openLevel(level)
  if (point) map.focusOn(point)
}
/** 找自己的棋子：切到他在的图和层、移过去、选中、闪一下。图上没有他的棋子 = false。 */
function find(person: string): boolean {
  const spot = findPersonToken(map.wholeMap, person)
  if (!spot || spot.folded) return false
  go(spot.scene, spot.token.level, tokens.centreOf(spot.scene, spot.token))
  if (map.openSceneObject('tokens', spot.token._id, spot.scene)) flash(`tokens:${spot.token._id}`)
  else toast.info('这枚棋子现在看不到')
  return true
}
/** 点头像：图上有他的棋子 = 找过去；没放或收着 = 点地图放下。拖头像到图上 = 放下或搬过来。 */
function onFace(e: PointerEvent, p: (typeof people.value)[number]): void {
  const tap = (): void => {
    if (find(p.id)) return
    if (writable.value) armed.value = personSource(p)
  }
  if (!writable.value) { tap(); return }
  startDrag(e, personSource(p), tap)
}
function centre(): void {
  const s = state.value, first = s.here[0]
  if (s.markerHere && s.marker?.point) { map.focusOn(s.marker.point); return }
  if (first) map.focusOn(tokens.centreOf(first.scene, first.token))
}
function goThere(): void {
  const s = state.value, first = s.away[0]
  if (s.marker) go(s.marker.scene, s.marker.level, s.marker.point)
  else if (first) go(first.scene, first.token.level, tokens.centreOf(first.scene, first.token))
}
const bring = (): void => arm(team.value.name, (at) => tokens.bringTeam(who.value, at))
const placeAll = (): void => arm(team.value.name, (at) => tokens.placeTeamAt(who.value, at))
const placeMark = (): void => { if (writable.value) map.startPicking() }
function clear(): void { try { map.clearParty() } catch (e) { toast.info(e instanceof Error ? e.message : String(e)) } }
/** 本队有东西可撤：图上有人、标记里收着人，或放过标记。 */
const deployed = computed(() => !!state.value.marker || state.value.here.length > 0 || state.value.away.length > 0 || state.value.folded.length > 0)

// ───────── 编队 ─────────
const grouping = ref(false), splitting = ref(false), menuOf = ref<string | null>(null), renaming = ref<string | null>(null), draft = ref('')
const splitName = ref(''), picked = ref<string[]>([])
const nameOfMember = (id: string): string => map.members.find((m) => m.id === id)?.name ?? id
const leaderOptions = computed(() => present.value.map((id) => ({ value: id, label: nameOfMember(id) })))
function startSplit(): void { splitName.value = `小队${tokens.teams.length}`; picked.value = []; splitting.value = true }
async function doSplit(): Promise<void> {
  if (await tokens.splitParty(picked.value, splitName.value.trim() || `小队${tokens.teams.length}`)) splitting.value = false
}
const mainCount = computed(() => tokens.teams[0]!.ids.length)
function gather(): void {
  grouping.value = false
  if (tokens.hasMainMarker()) void tokens.gatherTeams()
  else arm('汇合处', (at) => tokens.gatherTeams(at))
}
function rename(groupWho: string, value: string): void { renaming.value = null; void tokens.renameGroup(groupWho.slice(6), value) }
</script>

<template>
  <section class="mn-party" data-testid="map-party">
    <div class="mn-party__body" :class="{ 'is-paused': paused }" :aria-disabled="paused">
      <div class="mn-right__head">
        <button class="mn-party__fold" type="button" :aria-expanded="open" data-testid="map-party-fold" @click="toggle"><Icon :name="open ? 'caret-down' : 'caret-right'" :size="14" />队伍（{{ count }}人）</button>
        <button v-if="!open" class="trpg-btn mn-small" type="button" :disabled="paused || (!state.markerHere && !state.here.length)" data-testid="map-party-center" @click="centre">居中</button>
      </div>
      <template v-if="open">
        <div class="mn-party__seg" role="group" aria-label="队伍画法">
          <button type="button" :class="{ 'is-on': style === 'mark' }" :aria-pressed="style === 'mark'" data-testid="map-party-mode-mark" @click="setStyle('mark')">坐标</button>
          <button type="button" :class="{ 'is-on': style === 'token' }" :aria-pressed="style === 'token'" data-testid="map-party-mode-token" @click="setStyle('token')">棋子</button>
        </div>
        <div v-if="mode === 'base'" class="mn-party__seg" role="group" aria-label="拖棋子的方式">
          <button type="button" :class="{ 'is-on': movement.style === 'free' }" :aria-pressed="movement.style === 'free'" title="随便放：不管墙" data-testid="map-move-free" @click="movement.setStyle('free')">自由拖动</button>
          <button type="button" :class="{ 'is-on': movement.style === 'tactical' }" :aria-pressed="movement.style === 'tactical'" title="墙和关着的门挡路，边拖边写步数" data-testid="map-move-tactical" @click="movement.setStyle('tactical')">战术移动</button>
        </div>
        <label v-if="mode === 'base' && movement.style === 'tactical'" class="mn-party__pick" data-testid="map-move-route"><input v-model="movement.autoRoute" type="checkbox">被墙挡住时自动绕路</label>
        <div v-if="tokens.teams.length > 1" class="mn-party__teams" role="tablist">
          <button v-for="t in tokens.teams" :key="t.who" type="button" role="tab" :aria-selected="t.who === who" :class="{ 'is-on': t.who === who }" data-testid="map-party-team" @click="map.choose(t.who)">{{ t.name }}（{{ t.ids.length }}）</button>
        </div>
        <p v-if="style === 'mark' || elsewhere" class="mn-right__where" :class="{ 'is-live': !!map.dragPreview?.at }" data-testid="map-where">在：{{ where !== NOT_PLACED ? where : state.away[0] ? sceneName(state.away[0].scene) : where }}</p>
        <ul v-if="style === 'token' && people.length" class="mn-party__faces">
          <li v-for="p in people" :key="p.id">
            <button type="button" class="mn-party__face" :title="p.name" :aria-label="`${p.name}，${p.at}`" data-testid="map-party-person" @pointerdown="onFace($event, p)" @keydown.enter="find(p.id) || (writable && (armed = personSource(p)))">
              <TokenFace :look="tokens.personLook(p.id)" />
              <span v-if="p.bar" class="mn-party__hp"><i :style="{ width: `${p.bar.value}%` }"></i><b :style="{ width: `${p.bar.temp}%` }"></b></span>
              <span class="mn-party__at"><Icon v-if="present.length >= 2 && p.id === leader" name="star-fill" :size="10" />{{ p.at }}</span>
            </button>
          </li>
        </ul>
        <div v-if="style === 'token' && state.here.length >= 2" class="mn-party__lead">
          <label class="mn-party__pick" data-testid="map-party-follow"><input v-model="movement.follow" type="checkbox">领队移动时自动跟随</label>
          <SelectField :model-value="leader" :options="leaderOptions" label="领队" prefix="领队：" :disabled="map.readOnly || paused" data-testid="map-party-leader" @update:model-value="(id?: string) => { if (id) void tokens.chooseLeader(who, id) }" />
        </div>
        <!-- 收拢着的队伍：一套默认视野，可以带一盏灯（6C-2 §7） -->
        <div v-if="state.markerHere && state.folded.length" class="mn-vision" data-testid="map-party-vision">
          <div class="mn-vision__row">
            <b>视野</b><span>普通 + 黑暗视觉</span>
            <label class="mn-gf"><input class="trpg-input mn-bench__num" type="number" min="0" :value="darkvision" :disabled="map.readOnly" aria-label="黑暗视觉尺数" data-testid="map-party-darkvision" @change="setDarkvision" @keydown.stop @keyup.stop><span>尺</span></label>
            <Switch :model-value="!state.marker?.vision?.off" :disabled="map.readOnly" label="队伍提供视野" data-testid="map-party-sight" @update:model-value="tokens.setPartyVision(who, { off: !$event })" />
          </div>
          <button class="mn-vision__row mn-vision__row--btn" type="button" :aria-expanded="lightOpen" data-testid="map-party-light" @click="lightOpen = !lightOpen"><b>随身光</b><span>{{ lightName }}</span><Icon :name="lightOpen ? 'caret-up' : 'caret-down'" :size="12" /></button>
          <CarriedLight v-if="lightOpen" :ids="[`party:${who}`]" />
        </div>
        <p v-if="!count" class="mn-tk-muted">名册的「队伍」分类里还没有人。</p>
        <div class="mn-right__acts">
          <template v-if="style === 'mark'">
            <button class="trpg-btn mn-small" type="button" :disabled="(!state.marker && !state.here.length) || mode !== 'base' || paused" data-testid="map-party-center" @click="map.locateParty()">居中</button>
            <button class="trpg-btn mn-small" :class="{ 'trpg-btn--primary': writable && !state.marker && !state.here.length }" type="button" :disabled="!writable" :title="blocked || '点地图放置队伍位置'" data-testid="map-party-place" @click="placeMark">放置</button>
            <button v-if="deployed" class="trpg-btn mn-small" type="button" :disabled="map.readOnly || paused" :title="map.readOnly ? RO_CLEAR : '撤下本队在图上的和收着的'" data-testid="map-party-clear" @click="clear">清除</button>
            <button v-if="elsewhere" class="trpg-btn mn-small" type="button" :disabled="paused" data-testid="map-party-go" @click="goThere">去那里</button>
          </template>
          <template v-else-if="elsewhere">
            <button class="trpg-btn mn-small trpg-btn--primary" type="button" :disabled="!writable" :title="blocked" data-testid="map-party-place-all" @click="placeAll">放到本图</button>
            <button class="trpg-btn mn-small" type="button" :disabled="!writable" :title="blocked" data-testid="map-party-bring" @click="bring">收拢带来</button>
            <button class="trpg-btn mn-small" type="button" :disabled="paused" data-testid="map-party-go" @click="goThere">去那里</button>
          </template>
          <template v-else>
            <template v-if="nobody">
              <button class="trpg-btn mn-small trpg-btn--primary" type="button" :disabled="!writable" :title="blocked" data-testid="map-party-place-all" @click="placeAll">放到本图</button>
              <button class="trpg-btn mn-small" type="button" :disabled="!writable" :title="blocked" data-testid="map-party-bring" @click="bring">收拢带来</button>
            </template>
            <button v-if="state.folded.length" class="trpg-btn mn-small trpg-btn--primary" type="button" :disabled="!writable" data-testid="map-party-expand" @click="tokens.unfoldTeam(who)">展开</button>
            <button v-if="state.markerHere || state.here.length" class="trpg-btn mn-small" type="button" :disabled="paused" data-testid="map-party-center" @click="centre">居中</button>
            <button v-if="state.here.length >= 2" class="trpg-btn mn-small" type="button" :disabled="!writable || !!markerElsewhere" data-testid="map-party-collapse" @click="tokens.foldTeam(who)">收拢本层</button>
          </template>
          <PopoverRoot v-if="count" v-model:open="grouping">
            <PopoverTrigger as-child>
              <button class="trpg-btn mn-small" type="button" :disabled="paused" data-testid="map-party-groups">编队<Icon :name="grouping ? 'caret-up' : 'caret-down'" :size="12" /></button>
            </PopoverTrigger>
            <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
              <!-- 正在改名或填分队表单时点外面不关，填的东西不丢 -->
              <PopoverContent class="mn-party__pop" side="bottom" align="end" :side-offset="6" :collision-padding="8" @interact-outside="(e: Event) => { if (splitting || renaming) e.preventDefault() }">
              <div class="mn-party__groups" data-testid="map-party-grouping">
                <template v-if="!splitting">
                  <div v-for="t in tokens.teams" :key="t.who" class="mn-party__group">
                    <input v-if="renaming === t.who" v-model="draft" class="trpg-input" type="text" aria-label="小队名字" data-testid="map-party-rename" @change="rename(t.who, draft)" @keydown.enter="rename(t.who, draft)" @keydown.esc.stop="renaming = null">
                    <b v-else>{{ t.name }}</b>
                    <span class="mn-party__names">{{ t.ids.map(nameOfMember).join('、') }}</span>
                    <button v-if="t.who !== 'party'" class="trpg-icon-btn" type="button" aria-label="小队操作" :aria-expanded="menuOf === t.who" data-testid="map-party-group-menu" @click="menuOf = menuOf === t.who ? null : t.who"><Icon name="dots-three" :size="16" /></button>
                    <div v-if="menuOf === t.who" class="mn-party__menu">
                      <button type="button" class="trpg-btn mn-small" data-testid="map-party-group-rename" @click="draft = t.name; renaming = t.who; menuOf = null">改名</button>
                      <button type="button" class="trpg-btn mn-small" :disabled="map.readOnly" data-testid="map-party-group-merge" @click="menuOf = null; tokens.mergeGroup(t.who.slice(6))">并回主队</button>
                    </div>
                  </div>
                  <div class="mn-right__acts">
                    <button class="trpg-btn mn-small" type="button" :disabled="map.readOnly || mainCount < 2" data-testid="map-party-split" @click="startSplit">分出小队</button>
                    <button v-if="style === 'token' && deployed" class="trpg-btn mn-small" type="button" :disabled="!writable" data-testid="map-party-withdraw" @click="grouping = false; clear()">撤下地图</button>
              <button v-if="tokens.teams.length > 1 || state.here.length || state.away.length" class="trpg-btn mn-small" type="button" :disabled="!writable" data-testid="map-party-gather" @click="gather">全部汇合</button>
                  </div>
                </template>
                <form v-else class="mn-party__split" @submit.prevent="doSplit">
                  <label class="mn-tk__row">名字<input v-model="splitName" class="trpg-input" type="text" data-testid="map-party-split-name"></label>
                  <label v-for="id in tokens.teams[0]!.ids" :key="id" class="mn-party__pick"><input v-model="picked" type="checkbox" :value="id">{{ nameOfMember(id) }}</label>
                  <div class="mn-right__acts">
                    <button class="trpg-btn mn-small" type="button" @click="splitting = false">取消</button>
                    <button class="trpg-btn mn-small trpg-btn--primary" type="submit" :disabled="!picked.length || picked.length >= mainCount" data-testid="map-party-split-go">分出</button>
                  </div>
                </form>
              </div>
              </PopoverContent>
            </PopoverPortal>
          </PopoverRoot>
        </div>
        <p v-if="style === 'token' && state.here.length >= 2 && markerElsewhere" class="mn-tk-muted" data-testid="map-party-marker-note">{{ markerElsewhere }}</p>
      </template>
    </div>
  </section>
</template>
