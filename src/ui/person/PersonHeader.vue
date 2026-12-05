<script setup lang="ts">
// 人物详情页头（线框 p6-6，照 Tidy5e 角色表；P6-R）。两行：
//   上：头像（下面放短休 / 长休）| 三个单元框（驾驶员 11-25：名字 / 职业与出身 / 特征，各自右上 ✎，点框 = 打开这个单元的编辑弹窗；框里的下划线术语点了看资料）
//       | 等级卡 ✎
//   下：生命卡 ✎ | 战斗卡（AC 先攻 专注）✎ | 属性卡 ✎（按页面宽度：三块并排 / 属性单独一排 / 竖排）。
// 每张卡右上角 ✎ 固定，打开这一块的来源条目抽屉（通用编辑窗口，字段按官方定义生成）；数都取读数，界面不算数。
import { computed, markRaw } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useRosterStore } from '../../stores/roster'
import Icon from '../kit/Icon.vue'
import Term from '../kit/Term.vue'
import { openEntry } from '../libview/open'
import HpBlock from './HpBlock.vue'
import VitalDrawers from './VitalDrawers.vue'
import PortraitButton from './avatar/PortraitButton.vue'
import { openFields, openPick } from './edit-open'
import { openAbility, openAttributes, openExperience, openName, openOrigins, openTraits } from './unit-open'
import { openChallenge, openLevelChange, openLevelDialog } from './level-open'
import { useTraitOptions } from './trait-options'
import type { SheetTraits } from '../../rules/kernel/frame/sheet-traits'
import { classBuilds } from './view-tabs'
import { useRaceFamily } from './race-family'
import { alignment, background, creatureType, crText, deathShown, exhaustionPips, isNpc, legendary, levelStatus, named, senses, signed, size, species, speeds } from './view'

const person = usePersonStore()
const modal = useModalStore()
const roster = useRosterStore()
const s = computed(() => person.sheet!)
const g = computed(() => person.glossary)
const sys = computed(() => s.value.system)
const npc = computed(() => isNpc(s.value))
const ro = computed(() => person.readOnly)
const english = computed(() => String(person.row?.adjustments.englishName ?? ''))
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
/** 特征框：体型、生物类型、速度、感官、阵营（编辑在特征单元）。 */
const traitLine = computed(() => [size(s.value, g.value), creatureType(s.value, g.value)].filter(Boolean))
// 速度 / 感官：和特征单元同一份（后端特征读数的全部种类 + 库里的速度种类 / 感官条目名）；官方角色表侧栏只给最快的一种速度，不够用。
// 库选项还没读到时先用官方显示数据（一会儿就换）
const { options: topts } = useTraitOptions()
const traits = computed(() => s.value.traits as SheetTraits | undefined)
const unitOf = (u: string | undefined): string => (u && named(g.value, 'movementUnits', u)) || '尺'
const speedParts = computed(() => {
  const tr = traits.value; const o = topts.value
  if (!tr || !o) return speeds(s.value).filter((x) => x.value).map((x) => `${x.label} ${x.value} 尺`)
  return tr.movement.rows.filter((r) => r.value).flatMap((r) => { const c = o.speeds.find((x) => x.value === r.key); return c ? [`${c.label} ${r.value} ${unitOf(tr.movement.units)}`] : [] })
})
/** 感官：库里有这条感官的名字画下划线（点了看资料），后面是距离。 */
const senseParts = computed<Array<{ text: string; name?: string; ref?: unknown }>>(() => {
  const tr = traits.value; const o = topts.value
  const shown = senses(s.value)
  if (!tr || !o) return shown.filter((x) => x.value !== null && x.value !== undefined && x.value !== '').map((x) => ({ text: `${x.label} ${x.value}${typeof x.value === 'number' && x.key !== 'passivePerception' ? ' 尺' : ''}` }))
  return [
    ...tr.senses.rows.filter((r) => r.value).map((r) => {
      const lib = o.senses.find((x) => x.english.toLowerCase() === r.key)
      const name = lib?.name ?? shown.find((x) => x.key === r.key)?.label ?? r.key
      return { name, ref: lib?.ref, text: `${r.value} ${unitOf(tr.senses.units)}` }
    }),
    ...(tr.senses.special ? [{ text: tr.senses.special }] : []),
  ]
})
const align = computed(() => alignment(s.value))
const abilities = computed(() => Object.keys(g.value?.tables.abilities ?? {}).filter((k) => sys.value.abilities?.[k]).map((k) => {
  const a = sys.value.abilities[k]
  return { key: k, label: named(g.value, 'abilities', k), mod: a.mod, value: a.value, save: a.save?.value ?? a.save, proficient: !!a.proficient }
}))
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
const openVital = (kind: keyof typeof VITAL_TITLES): void => modal.open({ key: `person-${kind}`, title: VITAL_TITLES[kind], component: markRaw(VitalDrawers), props: { kind }, variant: 'dialog', width: 480, height: 420 })
const toggleInspiration = () => person.edit(sys.value.attributes.inspiration ? '取消灵感' : '获得灵感', [{ kind: 'set', path: 'system.attributes.inspiration', value: !sys.value.attributes.inspiration }])
const togglePin = () => person.row && roster.pin([person.row.id], !pinned.value)
// 力竭（Tidy5e ActorExhaustionBar：逐级点）与死亡豁免（DeathSavesOverlay：逐格点）直接在页头改
const exPips = computed(() => exhaustionPips(s.value))
const exMax = computed(() => exPips.value.length || 6)
const setExhaustion = (n: number): void => { const cur = Number(sys.value.attributes.exhaustion ?? 0); const v = cur === n ? n - 1 : n; void person.edit(`力竭设为 ${v} 级`, [{ kind: 'set', path: 'system.attributes.exhaustion', value: Math.max(0, v) }]) }
const setDeath = (which: 'success' | 'failure', n: number): void => { const cur = Number(death.value[which] ?? 0); const v = cur === n ? n - 1 : n; void person.edit(`死亡豁免${which === 'success' ? '成功' : '失败'}设为 ${v}`, [{ kind: 'set', path: `system.attributes.death.${which}`, value: v }]) }

const editHp = () => openFields('最大生命', { path: 'system.attributes.hp' }, { hint: '当前生命、临时生命在卡上点数字直接改；这里管最大生命怎么来的。', total: { label: '最大生命', value: String(sys.value.attributes.hp?.max ?? '') }, addKey: 'system.attributes.hp.bonuses.overall' })
const editAc = () => openFields('护甲等级', { path: 'system.attributes.ac' }, { total: { label: 'AC', value: String(sys.value.attributes.ac?.value ?? '') }, addKey: 'system.attributes.ac.bonus' })
const editInit = () => openFields('先攻', { path: 'system.attributes.init' }, { total: { label: '先攻', value: signed(sys.value.attributes.init?.total) }, addKey: 'system.attributes.init.bonus' })
const editConc = () => openFields('专注', { path: 'system.attributes.concentration' }, { total: { label: '专注豁免', value: signed(sys.value.attributes.concentration?.save) }, addKey: 'system.attributes.concentration.bonuses.save' })
const editAbility = (k: string, label: string) => openAbility(k, label)
const editAbilities = () => openAttributes()
const editLevel = () => (npc.value
  ? openChallenge(s.value.name)
  : openLevelDialog(s.value.name))
</script>

<template>
  <section class="ps-head" data-testid="ps-head">
   <div class="ps-top">
    <div class="ps-portrait-col">
      <PortraitButton />
      <!-- 短休 / 长休放在头像下面（驾驶员 12-02 定）：宽屏左右排，窄屏上下排 -->
      <span class="ps-rests">
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-short-rest" @click="person.rest('short')"><Icon name="hourglass" :size="13" />短休</button>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-long-rest" @click="person.rest('long')"><Icon name="moon" :size="13" />长休</button>
      </span>
    </div>

    <div class="ps-ident">
      <div class="ps-name-row">
        <div class="ps-card ps-unit ps-unit--name" data-testid="ps-unit-name" @click="!ro && openName()">
          <button class="ps-pen" type="button" aria-label="改名字" :disabled="ro" data-testid="ps-name-edit" @click.stop="openName()"><Icon name="pencil-simple" :size="14" /></button>
          <h2 class="ps-name" data-testid="ps-name">{{ s.name }}</h2>
          <small v-if="english" class="ps-english" data-testid="ps-english">{{ english }}</small>
          <button class="ps-pin" type="button" :aria-pressed="pinned" :aria-label="pinned ? '取消置顶' : '置顶'" :disabled="ro" @click.stop="togglePin"><Icon :name="pinned ? 'star-fill' : 'star'" :size="16" /></button>
        </div>
      </div>
      <div class="ps-units">
        <div class="ps-card ps-unit" data-testid="ps-unit-origins" @click="!ro && openOrigins()">
          <button class="ps-pen" type="button" aria-label="改职业与出身" :disabled="ro" data-testid="ps-origins-edit" @click.stop="openOrigins()"><Icon name="pencil-simple" :size="14" /></button>
          <small class="ps-card-label">职业与出身</small>
          <template v-if="cls.length || sp || bg">
            <p v-if="!cls.length" class="ps-unit-empty ps-unit-placeholder" data-testid="ps-unit-class-empty">职业未设置</p>
            <p v-if="cls.length" class="ps-unit-classes" data-testid="ps-unit-classes">
              <span v-for="c in cls" :key="c.id" class="ps-unit-classblock">
                <span class="ps-unit-item">
                  <img v-if="c.img" :src="c.img" :alt="c.name" class="ps-unit-img" @error="hideImg" />
                  <Term v-if="c.ref" :label="`查看${c.name}`" @open="openEntry(c.ref as never, c.name)">{{ c.name }}</Term><b v-else>{{ c.name }}</b><span class="ps-unit-num">{{ c.levels }}</span>
                  <span v-if="castOf(c)" class="ps-unit-quiet">{{ castOf(c) }}</span>
                </span>
                <span v-if="c.subclass" class="ps-unit-subline">
                  <span class="ps-unit-quiet">↳</span>
                  <Term v-if="c.subclass.ref" :label="`查看${c.subclass.name}`" @open="openEntry(c.subclass.ref as never, c.subclass.name)">{{ c.subclass.name }}</Term><span v-else>{{ c.subclass.name }}</span>
                </span>
                <span v-else-if="c.needsSubclass" class="ps-unit-subline ps-unit-warn">↳ ⚠ 选择{{ c.subclassTitle }}</span>
                <span v-else-if="c.subclassLevel" class="ps-unit-subline ps-unit-quiet">↳ 到 {{ c.subclassLevel }} 级后可选{{ c.subclassTitle }}</span>
              </span>
            </p>
            <p v-if="!sp || !bg" class="ps-unit-empty ps-unit-placeholder" data-testid="ps-unit-origin-empty"><span v-if="!sp">种族未设置</span><span v-if="!bg">背景未设置</span></p>
            <div v-if="sp || bg" class="ps-unit-origin" data-testid="ps-unit-origin">
              <p v-if="sp" class="ps-unit-line ps-unit-race" data-testid="ps-unit-race">
                <span class="ps-unit-racebase">
                  <Term v-if="raceBase" :label="`查看${raceBase.name}`" @open="openEntry(raceBase.ref as never, raceBase.name)">{{ raceBase.name }}</Term>
                  <Term v-else-if="sp.ref" :label="`查看${sp.name}`" @open="openEntry(sp.ref as never, sp.name)">{{ sp.name }}</Term>
                  <span v-else>{{ sp.name }}</span>
                </span>
                <span v-if="raceBase" class="ps-unit-subline ps-unit-race-sub" data-testid="ps-unit-race-sub">
                  <span class="ps-unit-quiet" aria-hidden="true">↳</span>
                  <Term v-if="sp.ref" :label="`查看${sp.name}`" @open="openEntry(sp.ref as never, sp.name)">{{ sp.name }}</Term>
                  <span v-else>{{ sp.name }}</span>
                </span>
              </p>
              <p v-if="bg" class="ps-unit-line" data-testid="ps-unit-background">
                <span class="ps-unit-item"><Term v-if="bg.ref" :label="`查看${bg.name}`" @open="openEntry(bg.ref as never, bg.name)">{{ bg.name }}</Term><span v-else>{{ bg.name }}</span></span>
              </p>
            </div>
          </template>
          <div v-else class="ps-unit-empty ps-unit-placeholder" data-testid="ps-unit-origins-empty"><span>职业未设置</span><span>种族未设置</span><span>背景未设置</span></div>
        </div>
        <div class="ps-card ps-unit" data-testid="ps-unit-traits" @click="!ro && openTraits()">
          <button class="ps-pen" type="button" aria-label="改特征" :disabled="ro" data-testid="ps-traits-edit" @click.stop="openTraits()"><Icon name="pencil-simple" :size="14" /></button>
          <small class="ps-card-label">特征</small>
          <p v-if="traitLine.length" class="ps-unit-line"><span v-for="t in traitLine" :key="t" class="ps-unit-item">{{ t }}</span></p>
          <p v-if="speedParts.length" class="ps-unit-line"><span v-for="t in speedParts" :key="t" class="ps-unit-item">{{ t }}</span></p>
          <p v-if="senseParts.length" class="ps-unit-line" data-testid="ps-unit-senses"><span v-for="t in senseParts" :key="(t.name ?? '') + t.text" class="ps-unit-item"><Term v-if="t.ref" :label="`查看${t.name}`" @open="openEntry(t.ref as never, t.name!)">{{ t.name }}</Term><template v-else-if="t.name">{{ t.name }}</template>{{ t.text }}</span></p>
          <p v-if="align" class="ps-unit-line"><span class="ps-unit-item">{{ align }}</span></p>
        </div>
      </div>
    </div>

    <!-- 右上：等级块（短休 / 长休已移到头像下面，驾驶员 12-02 定；窄屏这一列整块排在等级位置） -->
    <div class="ps-levelcol">
    <div class="ps-card ps-level" data-testid="ps-level">
      <button class="ps-pen" type="button" :aria-label="npc ? '改挑战等级' : '编辑等级与经验'" @click="editLevel"><Icon name="pencil-simple" :size="14" /></button>
      <div class="ps-level-nums">
        <template v-if="npc">
          <div><small>挑战等级</small><b>{{ crText(sys.details.cr) }}</b></div>
          <div><small>熟练加值</small><b>{{ sys.attributes.prof == null ? '—' : signed(sys.attributes.prof) }}</b></div>
          <div><small>击败经验</small><b class="ps-num-md">{{ xp?.value == null ? '—' : Number(xp.value).toLocaleString('zh-CN') }}</b></div>
        </template>
        <template v-else>
          <div><small>总等级</small><b>{{ level.level || '—' }}</b></div>
          <div><small>熟练加值</small><b>{{ signed(sys.attributes.prof) }}</b></div>
          <button class="ps-insp" type="button" :aria-pressed="!!sys.attributes.inspiration" :disabled="ro" data-testid="ps-insp" @click="toggleInspiration"><Icon :name="sys.attributes.inspiration ? 'star-fill' : 'star'" :size="14" />灵感</button>
        </template>
      </div>
      <div v-if="level.showXp" class="ps-xp">
        <div class="ps-xp-line">
          <small>经验 <b>{{ Number(xp.value).toLocaleString('zh-CN') }}</b><template v-if="level.nextXp !== null"> / {{ level.nextXp.toLocaleString('zh-CN') }}</template> XP</small>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-add-xp" @click="openExperience(s.name, true)"><Icon name="plus" :size="12" />加经验</button>
        </div>
        <span v-if="level.nextXp !== null" class="ps-meter" aria-hidden="true"><i :style="{ width: `${xp.pct ?? 0}%` }" /></span>
      </div>
      <template v-if="!npc">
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
    </div>
</div>

   <div class="ps-mid">
<div class="ps-card ps-vitals">
      <button class="ps-pen" type="button" aria-label="改最大生命" :disabled="ro" data-testid="ps-hp-edit" @click="editHp"><Icon name="pencil-simple" :size="14" /></button>
      <small class="ps-card-label">生命值</small>
      <HpBlock />
      <div class="ps-vital-rows">
        <button v-if="hd && hd.max" class="ps-vital-row" type="button" data-testid="ps-hd" @click="openVital('hitDice')"><span>生命骰</span><b>{{ hd.value }}/{{ hd.max }}</b></button>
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
        </div>
      </div>
    </div>

      <div class="ps-card ps-combat" data-testid="ps-combat">
        <button class="ps-pen" type="button" aria-label="改护甲等级" :disabled="ro" @click="editAc"><Icon name="pencil-simple" :size="14" /></button>
        <button class="ps-box" type="button" data-testid="ps-ac" @click="editAc"><small>AC</small><b>{{ sys.attributes.ac?.value }}</b></button>
        <button class="ps-box" type="button" data-testid="ps-init" @click="editInit"><small>先攻</small><b>{{ signed(sys.attributes.init?.total) }}</b></button>
        <button v-if="sys.attributes.spellcasting" class="ps-box" type="button" data-testid="ps-conc" @click="editConc"><small>专注</small><b>{{ signed(sys.attributes.concentration?.save) }}</b></button>
        <div v-if="leg.act.length || leg.res.length" class="ps-leg">
          <span v-if="leg.act.length"><small>传奇动作</small><i v-for="p in leg.act" :key="p.n" class="ps-dot" :data-on="p.filled || undefined" :title="p.label" /></span>
          <span v-if="leg.res.length"><small>传奇抗性</small><i v-for="p in leg.res" :key="p.n" class="ps-dot" :data-on="p.filled || undefined" :title="p.label" /></span>
        </div>
      </div>
      <div class="ps-card ps-abilities" data-testid="ps-abilities">
        <button class="ps-pen" type="button" aria-label="改属性值" :disabled="ro" data-testid="ps-abilities-edit" @click="editAbilities"><Icon name="pencil-simple" :size="14" /></button>
        <div v-for="a in abilities" :key="a.key" class="ps-ability" :data-testid="`ps-ability-${a.key}`">
          <button class="ps-ability-gear" type="button" :aria-label="`编辑${a.label}`" :disabled="ro" :data-testid="`ps-ability-gear-${a.key}`" @click.stop="editAbility(a.key, a.label)"><Icon name="gear" :size="14" /></button>
          <div class="ps-ability-cfg"><small>{{ a.label }}</small><b>{{ signed(a.mod) }}</b></div>
          <span class="ps-ability-score" :aria-label="`${a.label}属性值`">{{ a.value }}</span>
          <em :data-prof="a.proficient || undefined" :title="a.proficient ? '豁免熟练' : undefined">豁免 {{ signed(a.save) }}</em>
        </div>
      </div>
   </div>
  </section>
</template>
