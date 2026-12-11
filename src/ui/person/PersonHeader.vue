<script setup lang="ts">
// 人物详情页头（线框 p6-6，照 Tidy5e 角色表；P6-R）。两行：
//   上：头像（下面放短休 / 长休）| 三个单元框（驾驶员 11-25：名字 / 职业与出身 / 特征，各自右上 ✎，点框 = 打开这个单元的编辑弹窗；框里的下划线术语点了看资料）
//       | 等级卡 ✎
//   下：生命卡 ✎ | 战斗卡（AC 先攻 专注）✎ | 属性卡 ✎（按页面宽度：三块并排 / 属性单独一排 / 竖排）。
// 每张卡右上角 ✎ 固定，打开这一块的调整值抽屉（通用编辑窗口，字段按官方定义生成）；数都取读数，界面不算数。
import { computed, markRaw, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useRosterStore } from '../../stores/roster'
import Icon from '../kit/Icon.vue'
import AiEye from '../ai/AiEye.vue'
import { systemSpec } from '../../rules/system-modules'
import Term from '../kit/Term.vue'
import { openEntry } from '../libview/open'
import { openCheckMenu, triggerCheck } from '../dice/entry'
import HpBlock from './HpBlock.vue'
import VitalDrawers from './VitalDrawers.vue'
import RestDrawer from './RestDrawer.vue'
import InspirationDrawer from './InspirationDrawer.vue'
import TempHpDialog from './TempHpDialog.vue'
import PortraitButton from './avatar/PortraitButton.vue'
import { openCombat, openFields, openPick } from './edit-open'
import { combatParts } from './combat-parts'
import { ALIGN_PATH, identityShown } from './identity'
import { openAbility, openAttributes, openAward, openExperience, openName, openOrigins } from './unit-open'
import { openChallenge, openLevelChange, openLevelDialog, openTotalLevel } from './level-open'
import type { ShownStatBreakdown } from '../../rules/kernel/person-views'
import HeaderTraits from './HeaderTraits.vue'
import PersonShellRows from './PersonShellRows.vue'
import { classBuilds } from './view-tabs'
import { useRaceFamily } from './race-family'
import { background, challengeOf, crText, deathShown, exhaustionPips, isNpc, noteLevelOf, rewardOf, legendary, levelStatus, named, signed, species } from './view'

const props = defineProps<{ party: boolean }>()
// NPC / 敌人：「职业与出身」默认折叠（可展开），特征挪到它下面；队伍保持原样。展开状态只在这一页，不进存档。
const fold = computed(() => !props.party)
const showOrigins = ref(false)
const person = usePersonStore()
const modal = useModalStore()
const roster = useRosterStore()
const s = computed(() => person.sheet!)
const g = computed(() => person.glossary)
const sys = computed(() => s.value.system)
/** 这个人的类型有没有挑战等级这一项（怪物类型有，玩家角色类型没有）。 */
const npc = computed(() => isNpc(s.value))
/**
 * 等级位有两张面板：等级 / 挑战等级，右上角两个按钮自己切；两张都能写（官方没有的那一半，值记在人物 flags 里，见 commands-sheet TRACKED）。
 * 没点过按钮时默认跟着栏走：队伍 = 等级，NPC / 敌人 = 挑战等级；怪物类型放进队伍默认看挑战等级。点过就按点的。
 */
const choice = ref<'level' | 'cr' | null>(null)
const levelView = computed<'level' | 'cr'>(() => choice.value ?? (props.party && !npc.value ? 'level' : 'cr'))
const crView = computed(() => levelView.value === 'cr')
const crValue = computed(() => challengeOf(s.value))
const rewardXp = computed(() => rewardOf(s.value))
/** 熟练加值是官方算出来的（后端 breakdown.proficiency 给依据）：玩家按总等级，怪物按挑战等级（或总等级）。 */
const profNote = computed(() => {
  const b = (s.value.breakdown?.proficiency ?? null) as { kind: 'level' | 'cr'; n: number } | null
  return b ? `熟练加值由${b.kind === 'cr' ? '挑战等级' : '总等级'} ${b.kind === 'cr' ? crText(b.n) : b.n} 得出` : ''
})
/** 击败经验能发给队伍：有经验值、战役按经验升级。 */
const canAward = computed(() => rewardXp.value !== null && s.value.levelingXp !== false)
const ro = computed(() => person.readOnly)
const english = computed(() => String(person.row?.adjustments.englishName ?? ''))
const identity = computed(() => identityShown(s.value))
const pinned = computed(() => !!person.row?.adjustments.pinned)

/** 职业与出身框：职业（等级）、施法 DC、种族、背景；名字和库条目都取人物页统一取好的。 */
const cls = computed(() => classBuilds(s.value))
const sp = computed(() => species(s.value))
const bg = computed(() => background(s.value))
/** 种族若选了亚种，基础种族单独一颗术语；读不到父条目时只显示选中的那一条。 */
const raceFamily = useRaceFamily(computed(() => sp.value?.ref ?? null))
const raceBase = computed(() => raceFamily.value?.base ?? null)
const castOf = (c: (typeof cls.value)[number]): string => c.spellcasting ? `${named(g.value, 'abilities', c.spellcasting.ability)} DC ${c.spellcasting.dc}` : ''
const hideImg = (e: Event): void => { (e.target as HTMLImageElement).style.display = 'none' }
const abilities = computed(() => Object.keys(g.value?.tables.abilities ?? {}).filter((k) => sys.value.abilities?.[k]).map((k) => {
  const a = sys.value.abilities[k]
  return { key: k, label: named(g.value, 'abilities', k), mod: a.mod, value: a.value, save: a.save?.value ?? a.save, proficient: !!a.proficient }
}))
/** 灵感只有玩家角色类型的数据里有；有就在头像下面显示，和切到哪张等级面板无关。 */
const hasInspiration = computed(() => typeof sys.value.attributes?.inspiration === 'boolean')
const hd = computed(() => sys.value.attributes.hd ?? null)
const death = computed(() => sys.value.attributes.death ?? { success: 0, failure: 0 })
// 0 血提醒只在设过最大生命时（空白人物最大生命还是 0，不算倒地）
const zero = computed(() => Number(sys.value.attributes.hp?.max) > 0 && Number(sys.value.attributes.hp?.value) === 0)
const leg = computed(() => legendary(s.value))
const level = computed(() => levelStatus(s.value))
const xp = computed(() => level.value.xp)
const remaining = computed(() => level.value.nextXp === null ? null : level.value.nextXp - Number(xp.value?.value ?? 0))
const canLevel = computed(() => level.value.ready && cls.value.some(c => c.ref && c.levelsMenu.some(o => o.delta === 1 && !o.disabled)))
function quickLevel(): void {
  if (!canLevel.value || ro.value) return
  if (cls.value.length === 1) openLevelChange(cls.value[0], 1)
  else openLevelDialog(s.value.name, true)
}

const VITAL_TITLES = { hitDice: '生命骰', exhaustion: '力竭', death: '死亡豁免' } as const
const openVital = (kind: keyof typeof VITAL_TITLES): void => modal.open({ key: `person-${kind}`, title: VITAL_TITLES[kind], component: markRaw(VitalDrawers), props: { kind }, variant: 'dialog', width: 480, height: kind === 'hitDice' ? 540 : 420 })
const openRest = (kind: 'short' | 'long'): void => modal.open({
  key: `person-rest-${kind}`, title: `${kind === 'short' ? '短休' : '长休'} · ${s.value.name}`,
  component: markRaw(RestDrawer), props: { kind }, variant: 'dialog', width: 680, height: 680,
})
const openTemp = (): void => modal.open({ key: 'person-temp-hp', title: '临时值', component: markRaw(TempHpDialog), variant: 'dialog', width: 540, height: 500 })
const openInspiration = (): void => modal.open({
  key: 'person-inspiration', title: `灵感 · ${s.value.name}`,
  component: markRaw(InspirationDrawer), variant: 'dialog', width: 460, height: 320,
})
const togglePin = () => person.row && roster.pin([person.row.id], !pinned.value)
// 力竭（Tidy5e ActorExhaustionBar：逐级点）与死亡豁免（DeathSavesOverlay：逐格点）直接在页头改
const exPips = computed(() => exhaustionPips(s.value))
const exMax = computed(() => exPips.value.length || 6)
const setExhaustion = (n: number): void => { const cur = Number(sys.value.attributes.exhaustion ?? 0); const v = cur === n ? n - 1 : n; void person.edit(`力竭设为 ${v} 级`, [{ kind: 'set', path: 'system.attributes.exhaustion', value: Math.max(0, v) }]) }
const setDeath = (which: 'success' | 'failure', n: number): void => { const cur = Number(death.value[which] ?? 0); const v = cur === n ? n - 1 : n; void person.edit(`死亡豁免${which === 'success' ? '成功' : '失败'}设为 ${v}`, [{ kind: 'set', path: `system.attributes.death.${which}`, value: v }]) }

const editHp = () => openFields('最大生命', { path: 'system.attributes.hp' }, { hint: '当前生命在卡上点数字直接改，临时生命、临时上限用卡上的「临时值」；这里管最大生命怎么来的。', total: { label: '最大生命', value: String(sys.value.attributes.hp?.max ?? '') }, addKey: 'system.attributes.hp.bonuses.overall', composition: 'hp', foldBase: '高级', omitPaths: ['system.attributes.hp.value', 'system.attributes.hp.temp', 'system.attributes.hp.tempmax'] })
/** 战斗格三项各自的小齿轮 = 只开这一项；右上小铅笔 = 三项一起改。参数共用 combat-parts。 */
const openPart = (key: 'ac' | 'init' | 'concentration'): void => { const p = combatParts(sys.value).find((x) => x.key === key); if (p) openFields(p.title, p.target, key === 'concentration' ? { ...p.opts, autoHeader: true } : p.opts) }
const editAc = () => openPart('ac')
const editInit = () => openPart('init')
const editConc = () => openPart('concentration')
/** 战斗格底下的一行小字（后端的组成读数）：AC 当前公式、先攻 / 专注用哪项属性。 */
const bk = computed(() => (s.value.breakdown ?? {}) as Record<'ac' | 'init' | 'concentration', ShownStatBreakdown | null | undefined>)
const acNote = computed(() => (bk.value.ac?.override ? '' : String(bk.value.ac?.formula ?? '')))
const ofNote = (k: 'init' | 'concentration'): string => String(bk.value[k]?.rows[0]?.of ?? '')
const editAbility = (k: string, label: string) => openAbility(k, label)
const editAbilities = () => openAttributes()
/** 折叠着点卡片 = 展开；展开后（或队伍里）点卡片 = 打开编辑。 */
const clickOrigins = (): void => { if (fold.value && !showOrigins.value) showOrigins.value = true; else if (!ro.value) openOrigins() }
/** 页头那颗眼睛管「页头」那几个 AI 分区（体系登记 at = 'head'，5e = 核心数值）。 */
const aiHead = computed(() => (person.id ? (systemSpec('dnd5e')?.ai?.people ?? []).filter((z) => z.at === 'head').map((z) => `actor/${person.id}/${z.id}`) : []))
const editLevel = () => (crView.value ? openChallenge(s.value.name) : npc.value ? openTotalLevel(s.value.name) : openLevelDialog(s.value.name))
</script>

<template>
  <section class="ps-head" :data-fold="fold || undefined" data-testid="ps-head">
   <div class="ps-top">
    <div class="ps-portrait-col">
      <PortraitButton />
      <!-- 短休 / 长休放在头像下面（驾驶员 12-02 定）：宽屏左右排，窄屏上下排 -->
      <span class="ps-rests">
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-short-rest" @click="openRest('short')"><Icon name="hourglass" :size="13" />短休</button>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-long-rest" @click="openRest('long')"><Icon name="moon" :size="13" />长休</button>
        <button v-if="hasInspiration" class="trpg-btn trpg-btn--small ps-insp-btn" type="button" :aria-pressed="!!sys.attributes.inspiration" :disabled="ro" data-testid="ps-insp" @click="openInspiration"><Icon :name="sys.attributes.inspiration ? 'star-fill' : 'star'" :size="13" />灵感</button>
        <button v-if="hd && hd.max" class="trpg-btn trpg-btn--small ps-hd-btn" type="button" data-testid="ps-hd" @click="openVital('hitDice')"><span>生命骰</span><b>{{ hd.value }}/{{ hd.max }}</b></button>
      <!-- AI 原位眼睛（P11-1 T6）：页头 = 核心数值；放头像这一栏，不压在各卡片右上角的 ✎ 上 -->
      <span v-if="aiHead.length" class="ps-head-ai" data-testid="ps-head-ai"><small>核心数值</small><AiEye :target="aiHead" :name="`${s.name}·核心数值`" /></span>
      </span>
    </div>

    <div class="ps-ident">
      <div class="ps-name-row">
        <div class="ps-card ps-unit ps-unit--name" data-testid="ps-unit-name" @click="!ro && openName()">
          <button class="ps-pen" type="button" aria-label="改名字" :disabled="ro" data-testid="ps-name-edit" @click.stop="openName()"><Icon name="pencil-simple" :size="14" /></button>
          <h2 class="ps-name" data-testid="ps-name">{{ s.name }}</h2>
          <small v-if="english" class="ps-english" data-testid="ps-english">{{ english }}</small>
          <button class="ps-pin" type="button" :aria-pressed="pinned" :aria-label="pinned ? '取消置顶' : '置顶'" :disabled="ro" @click.stop="togglePin"><Icon :name="pinned ? 'star-fill' : 'star'" :size="16" /></button>
          <ul v-if="identity.length" class="ps-identity" data-testid="ps-identity">
            <li v-for="i in identity" :key="i.key" :data-wide="i.key === ALIGN_PATH || undefined" data-testid="ps-identity-item"><small>{{ i.label }}</small><span>{{ i.text }}</span></li>
          </ul>
        </div>
      </div>
      <div class="ps-units">
        <div class="ps-card ps-unit ps-origin-card" data-testid="ps-unit-origins" @click="clickOrigins">
          <button class="ps-pen" type="button" aria-label="改职业与出身" :disabled="ro" data-testid="ps-origins-edit" @click.stop="openOrigins()"><Icon name="pencil-simple" :size="14" /></button>
          <small v-if="!fold" class="ps-card-label">职业与出身</small>
          <button v-else type="button" class="ps-unit-disclose" :aria-expanded="showOrigins" data-testid="ps-reveal-origins" @click.stop="showOrigins = !showOrigins">
            <Icon :name="showOrigins ? 'caret-down' : 'caret-right'" :size="13" />职业与出身
          </button>
          <div v-show="!fold || showOrigins">
          <template v-if="cls.length || sp || bg">
            <!-- 每行前面一个小标签说明身份：主职 / 兼职 / 种族 / 背景；子职业和种族变体缩进在父行下面（标签样式同职业与出身弹窗） -->
            <div v-if="!cls.length" class="ps-unit-row" data-testid="ps-unit-class-empty"><span class="ps-build-role ps-unit-tag">职业</span><span class="ps-unit-body ps-unit-empty ps-unit-placeholder"><span>职业未设置</span></span></div>
            <div v-if="cls.length" class="ps-unit-classes" data-testid="ps-unit-classes">
              <div v-for="c in cls" :key="c.id" class="ps-unit-classblock">
                <div class="ps-unit-row" data-testid="ps-unit-class-row">
                  <span class="ps-build-role ps-unit-tag" :data-original="c.original || undefined">{{ c.original ? '主职' : '兼职' }}</span>
                  <span class="ps-unit-body">
                    <span class="ps-unit-item">
                      <img v-if="c.img" :src="c.img" :alt="c.name" class="ps-unit-img" @error="hideImg" />
                      <Term v-if="c.ref" :label="`查看${c.name}`" @open="openEntry(c.ref as never, c.name)">{{ c.name }}</Term><b v-else>{{ c.name }}</b><span class="ps-unit-num">{{ c.levels }}</span>
                    </span>
                    <span v-if="castOf(c)" class="ps-unit-quiet ps-unit-cast">{{ castOf(c) }}</span>
                  </span>
                </div>
                <div v-if="c.subclass" class="ps-unit-row ps-unit-subrow" data-testid="ps-unit-subclass">
                  <span class="ps-unit-tag" aria-hidden="true" />
                  <span class="ps-unit-body ps-unit-subline">
                    <span class="ps-unit-quiet" aria-hidden="true">↳</span><span class="ps-unit-quiet">子职业</span>
                    <Term v-if="c.subclass.ref" :label="`查看${c.subclass.name}`" @open="openEntry(c.subclass.ref as never, c.subclass.name)">{{ c.subclass.name }}</Term><span v-else>{{ c.subclass.name }}</span>
                  </span>
                </div>
                <div v-else-if="c.needsSubclass" class="ps-unit-row ps-unit-subrow"><span class="ps-unit-tag" aria-hidden="true" /><span class="ps-unit-body ps-unit-subline ps-unit-warn">↳ ⚠ 选择{{ c.subclassTitle }}</span></div>
                <div v-else-if="c.subclassLevel" class="ps-unit-row ps-unit-subrow"><span class="ps-unit-tag" aria-hidden="true" /><span class="ps-unit-body ps-unit-subline ps-unit-quiet">↳ 到 {{ c.subclassLevel }} 级后可选{{ c.subclassTitle }}</span></div>
              </div>
            </div>
            <div v-if="!sp || !bg" class="ps-unit-origin-empty" data-testid="ps-unit-origin-empty">
              <div v-if="!sp" class="ps-unit-row"><span class="ps-build-role ps-unit-tag">种族</span><span class="ps-unit-body ps-unit-empty ps-unit-placeholder"><span>种族未设置</span></span></div>
              <div v-if="!bg" class="ps-unit-row"><span class="ps-build-role ps-unit-tag">背景</span><span class="ps-unit-body ps-unit-empty ps-unit-placeholder"><span>背景未设置</span></span></div>
            </div>
            <div v-if="sp || bg" class="ps-unit-origin" data-testid="ps-unit-origin">
              <div v-if="sp" class="ps-unit-race" data-testid="ps-unit-race">
                <div class="ps-unit-row">
                  <span class="ps-build-role ps-unit-tag">种族</span>
                  <span class="ps-unit-body ps-unit-racebase">
                    <Term v-if="raceBase" :label="`查看${raceBase.name}`" @open="openEntry(raceBase.ref as never, raceBase.name)">{{ raceBase.name }}</Term>
                    <Term v-else-if="sp.ref" :label="`查看${sp.name}`" @open="openEntry(sp.ref as never, sp.name)">{{ sp.name }}</Term>
                    <span v-else>{{ sp.name }}</span>
                  </span>
                </div>
                <div v-if="raceBase" class="ps-unit-row ps-unit-subrow" data-testid="ps-unit-race-sub">
                  <span class="ps-unit-tag" aria-hidden="true" />
                  <span class="ps-unit-body ps-unit-subline">
                    <span class="ps-unit-quiet" aria-hidden="true">↳</span><span class="ps-unit-quiet">变体</span>
                    <Term v-if="sp.ref" :label="`查看${sp.name}`" @open="openEntry(sp.ref as never, sp.name)">{{ sp.name }}</Term>
                    <span v-else>{{ sp.name }}</span>
                  </span>
                </div>
              </div>
              <div v-if="bg" class="ps-unit-row" data-testid="ps-unit-background">
                <span class="ps-build-role ps-unit-tag">背景</span>
                <span class="ps-unit-body"><span class="ps-unit-item"><Term v-if="bg.ref" :label="`查看${bg.name}`" @open="openEntry(bg.ref as never, bg.name)">{{ bg.name }}</Term><span v-else>{{ bg.name }}</span></span></span>
              </div>
            </div>
          </template>
          <div v-else class="ps-unit-empty ps-unit-placeholder" data-testid="ps-unit-origins-empty"><span>职业未设置</span><span>种族未设置</span><span>背景未设置</span></div>
          </div>
        </div>
        <HeaderTraits v-if="fold" />
      </div>
    </div>

    <!-- 右边一列：等级块 + 特征框（12-05 驾驶员定：特征在职业与出身右边、等级下面、生命上面；短休 / 长休在头像下面）。窄屏这一列整块排在等级位置 -->
    <div class="ps-levelcol">
    <div class="ps-card ps-level" data-testid="ps-level">
      <button class="ps-pen" type="button" :aria-label="crView ? '改挑战等级' : npc ? '改总等级' : '编辑等级与经验'" :disabled="ro" data-testid="ps-level-edit" @click="editLevel"><Icon name="pencil-simple" :size="14" /></button>
      <div class="ps-level-top">
        <span class="ps-level-switch" role="group" aria-label="显示哪张面板">
          <button type="button" :aria-pressed="!crView" data-testid="ps-view-level" @click="choice = 'level'">等级视图</button>
          <button type="button" :aria-pressed="crView" data-testid="ps-view-cr" @click="choice = 'cr'">挑战视图</button>
        </span>
      </div>
      <div class="ps-level-nums">
        <template v-if="crView">
          <div><small>挑战等级</small><b data-testid="ps-cr-value">{{ crText(crValue) }}</b></div>
          <div><small>熟练加值</small><b>{{ sys.attributes.prof == null ? '—' : signed(sys.attributes.prof) }}</b></div>
          <div><small>击败经验</small><b class="ps-num-md">{{ rewardXp === null ? '—' : rewardXp.toLocaleString('zh-CN') }}</b></div>
        </template>
        <template v-else-if="npc">
          <div><small>总等级</small><b data-testid="ps-note-level">{{ noteLevelOf(s) ?? '—' }}</b></div>
          <div><small>熟练加值</small><b>{{ sys.attributes.prof == null ? '—' : signed(sys.attributes.prof) }}</b></div>
        </template>
        <template v-else>
          <div><small>总等级</small><b>{{ level.level || '—' }}</b></div>
          <div><small>熟练加值</small><b>{{ signed(sys.attributes.prof) }}</b></div>
        </template>
      </div>
      <small v-if="profNote" class="ps-unit-quiet" data-testid="ps-prof-note">{{ profNote }}</small>
      <small v-if="crView && crValue === null" class="ps-unit-quiet" data-testid="ps-cr-unset">还没填挑战等级，点右上角铅笔填写</small>
      <small v-else-if="!crView && npc && noteLevelOf(s) === null" class="ps-unit-quiet" data-testid="ps-level-unset">还没填总等级，点右上角铅笔填写</small>
      <div v-if="crView && canAward" class="ps-xp-line">
        <small class="ps-unit-quiet">击败后发给队伍</small>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-award-xp" @click="openAward(s.name)"><Icon name="plus" :size="12" />获取经验</button>
      </div>
      <div v-if="!crView && !npc && level.showXp" class="ps-xp">
        <div class="ps-xp-line">
          <small>经验 <b>{{ Number(xp.value).toLocaleString('zh-CN') }}</b><template v-if="level.nextXp !== null"> / {{ level.nextXp.toLocaleString('zh-CN') }}</template> XP</small>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-add-xp" @click="openExperience(s.name, true)"><Icon name="plus" :size="12" />加经验</button>
        </div>
        <span v-if="level.nextXp !== null" class="ps-meter" aria-hidden="true"><i :style="{ width: `${xp.pct ?? 0}%` }" /></span>
      </div>
      <template v-if="!crView && !npc">
        <div v-if="!cls.length" class="ps-xp-line">
          <small>职业未设置</small>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" @click="openPick('classes', undefined, undefined, '选择起始职业')">选择起始职业</button>
        </div>
        <small v-else-if="level.capped" class="ps-unit-quiet">已满级</small>
        <small v-else-if="!level.showXp" class="ps-unit-quiet">里程碑升级</small>
        <div v-else-if="remaining !== null" class="ps-xp-line">
          <small class="ps-unit-quiet">{{ level.ready ? '已达到升级门槛' : `距 ${level.level + 1} 级还差 ${remaining.toLocaleString('zh-CN')} XP` }}</small>
          <button v-if="canLevel" class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="ro" @click="quickLevel()">升级</button>
        </div>
      </template>
    </div>
    <HeaderTraits v-if="!fold" />
    </div>
</div>

   <div class="ps-mid">
<div class="ps-card ps-vitals">
      <button class="ps-pen" type="button" aria-label="改最大生命" :disabled="ro" data-testid="ps-hp-edit" @click="editHp"><Icon name="pencil-simple" :size="14" /></button>
      <small class="ps-card-label">生命值</small>
      <HpBlock />
      <div class="ps-vital-rows">
        <button class="ps-vital-row ps-temp-btn" type="button" :disabled="ro" :data-set="Number(sys.attributes.hp?.temp ?? 0) || Number(sys.attributes.hp?.tempmax ?? 0) || undefined" data-testid="ps-temp-btn" @click="openTemp"><span>临时值</span><b v-if="Number(sys.attributes.hp?.temp ?? 0)">+{{ sys.attributes.hp.temp }}</b><b v-if="Number(sys.attributes.hp?.tempmax ?? 0)">上限 {{ signed(sys.attributes.hp.tempmax) }}</b></button>
        <div class="ps-vital-row ps-vital-row--pips" data-testid="ps-exh">
          <button class="ps-vital-name" type="button" title="力竭每一级的效果" @click="openVital('exhaustion')">力竭</button>
          <span class="ps-pips" role="group" aria-label="力竭等级"><button v-for="n in exMax" :key="n" type="button" class="ps-pip ps-pip--sq" :data-on="n <= Number(sys.attributes.exhaustion ?? 0) || undefined" :aria-label="`力竭 ${n} 级`" :disabled="ro" @click="setExhaustion(n)" /></span>
          <b>{{ sys.attributes.exhaustion ?? 0 }}</b>
        </div>
        <div v-if="deathShown(s)" class="ps-vital-row ps-vital-row--pips" :data-alert="zero || undefined" data-testid="ps-death">
          <button class="ps-vital-name" type="button" title="死亡豁免（重置等）" @click="openVital('death')">死亡豁免</button>
          <span v-for="which in (['success', 'failure'] as const)" :key="which" class="ps-pips" role="group" :aria-label="which === 'success' ? '死亡豁免成功' : '死亡豁免失败'">
            <small>{{ which === 'success' ? '成' : '败' }}</small>
            <button v-for="n in 3" :key="n" type="button" class="ps-pip" :data-kind="which" :data-on="n <= Number(death[which] ?? 0) || undefined" :aria-label="`${which === 'success' ? '成功' : '失败'} ${n}`" :disabled="ro" @click="setDeath(which, n)" />
          </span>
          <button
            class="trpg-icon-btn ps-death-roll" type="button" aria-label="掷死亡豁免" title="掷死亡豁免"
            data-testid="ps-death-roll"
            @click="triggerCheck({ actorId: person.id, kind: 'death' }, $event)"
            @contextmenu.prevent="openCheckMenu({ actorId: person.id, kind: 'death' }, $event)"
          >
<Icon name="dice-five" :size="14" />
</button>
        </div>
      </div>
    </div>

      <div class="ps-card ps-combat" data-testid="ps-combat">
        <button class="ps-pen" type="button" aria-label="一起改护甲等级、先攻、专注" :disabled="ro" data-testid="ps-combat-edit" @click="openCombat"><Icon name="pencil-simple" :size="14" /></button>
        <div class="ps-box" data-testid="ps-ac"><button class="ps-ability-gear" type="button" aria-label="编辑护甲等级" :disabled="ro" data-testid="ps-ac-gear" @click="editAc"><Icon name="gear" :size="14" /></button><small>AC</small><b>{{ sys.attributes.ac?.value }}</b><i v-if="acNote" class="ps-box-note" data-testid="ps-ac-note">{{ acNote }}</i></div>
        <div class="ps-box" data-testid="ps-init">
          <button class="ps-ability-gear" type="button" aria-label="编辑先攻" :disabled="ro" data-testid="ps-init-gear" @click="editInit"><Icon name="gear" :size="14" /></button>
          <button class="ps-roll-btn ps-box-roll" type="button" aria-label="掷先攻" data-testid="ps-init-roll" @click="triggerCheck({ actorId: person.id, kind: 'initiative' }, $event)" @contextmenu.prevent="openCheckMenu({ actorId: person.id, kind: 'initiative' }, $event)">
            <small>先攻</small><b>{{ signed(sys.attributes.init?.total) }}</b>
          </button>
          <i v-if="ofNote('init')" class="ps-box-note" data-testid="ps-init-note">{{ ofNote('init') }}</i>
        </div>
        <div v-if="sys.attributes.concentration" class="ps-box" data-testid="ps-conc">
          <button class="ps-ability-gear" type="button" aria-label="编辑专注" :disabled="ro" data-testid="ps-conc-gear" @click="editConc"><Icon name="gear" :size="14" /></button>
          <button class="ps-roll-btn ps-box-roll" type="button" aria-label="掷专注检定" data-testid="ps-conc-roll" @click="triggerCheck({ actorId: person.id, kind: 'concentration' }, $event)" @contextmenu.prevent="openCheckMenu({ actorId: person.id, kind: 'concentration' }, $event)">
            <small>专注</small><b>{{ signed(sys.attributes.concentration?.save) }}</b>
          </button>
          <i v-if="ofNote('concentration')" class="ps-box-note" data-testid="ps-conc-note">{{ ofNote('concentration') }}</i>
        </div>
        <div v-if="leg.act.length || leg.res.length" class="ps-leg">
          <span v-if="leg.act.length"><small>传奇动作</small><i v-for="p in leg.act" :key="p.n" class="ps-dot" :data-on="p.filled || undefined" :title="p.label" /></span>
          <span v-if="leg.res.length"><small>传奇抗性</small><i v-for="p in leg.res" :key="p.n" class="ps-dot" :data-on="p.filled || undefined" :title="p.label" /></span>
        </div>
      </div>
      <div class="ps-card ps-abilities" data-testid="ps-abilities">
        <button class="ps-pen" type="button" aria-label="改属性值" :disabled="ro" data-testid="ps-abilities-edit" @click="editAbilities"><Icon name="pencil-simple" :size="14" /></button>
        <div v-for="a in abilities" :key="a.key" class="ps-ability" :data-testid="`ps-ability-${a.key}`">
          <button class="ps-ability-gear" type="button" :aria-label="`编辑${a.label}`" :disabled="ro" :data-testid="`ps-ability-gear-${a.key}`" @click.stop="editAbility(a.key, a.label)"><Icon name="gear" :size="14" /></button>
          <button class="ps-roll-btn ps-ability-cfg" type="button" :aria-label="`${a.label}检定`" :data-testid="`ps-ability-check-${a.key}`" @click="triggerCheck({ actorId: person.id, kind: 'ability', key: a.key }, $event)" @contextmenu.prevent="openCheckMenu({ actorId: person.id, kind: 'ability', key: a.key }, $event)">
            <small>{{ a.label }}</small><b>{{ signed(a.mod) }}</b>
          </button>
          <span class="ps-ability-score" :aria-label="`${a.label}属性值`">{{ a.value }}</span>
          <button class="ps-roll-btn ps-ability-save" type="button" :data-prof="a.proficient || undefined" :aria-label="`${a.label}豁免`" :title="a.proficient ? '豁免熟练' : undefined" :data-testid="`ps-ability-save-${a.key}`" @click="triggerCheck({ actorId: person.id, kind: 'save', key: a.key }, $event)" @contextmenu.prevent="openCheckMenu({ actorId: person.id, kind: 'save', key: a.key }, $event)">豁免 {{ signed(a.save) }}</button>
        </div>
      </div>
   </div>
   <PersonShellRows />
  </section>
</template>
