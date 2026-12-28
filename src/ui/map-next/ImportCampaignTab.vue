<script setup lang="ts">
// D09 页签⑤「从其他战役复制」（设计 P8-4 C）：从别的战役（或本战役别的存档）的某一次保存里挑地图，一次复制进当前战役。
//   复制过来是独立的一份，以后各改各的，不会同步，不覆盖已有地图。态 A 选哪一次保存 → 态 B 选图 + 落点 + 检查结果 → 结果视图。
//   只读：不走读档（不写自动存档、不换当前数据）；取消 0 写入；失败整批退回、原地红字、再点 = 重试（只产生一份）；成功 6 秒提示条带 [撤销]（整批一步）。
//   窄屏（容器宽 < 520）：检查结果折成一行，按钮吸底；点存档整页换到态 B（本来就是一窗下钻）。
import { againView, type Again, type AgainView } from '../../core/map/content/again'
import ImportAgainPage from './ImportAgainPage.vue'
import { computed, onBeforeUnmount, onMounted, ref, watch, shallowRef } from 'vue'
import { atlasesOf, atlasOfScene, scenesIn } from '../../core/map/atlas'
import { readMap, type SceneData } from '../../core/map/data'
import { hasAnyPick, type CopyCheck, type PickCampaign, type PickGroups, type PickSave, type SourceMaps } from '../../core/map/library/campaign-copy'
import { sourceKeyOf } from '../../core/map/library/save'
import type { MapRef } from '../../core/map/overlay'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useUiStore } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import MapManageTree from './MapManageTree.vue'
import type { MapSpace } from './manage-space'
import { toggleScene } from './manage-rows'
import { NAME_MAX } from './new-blank'
import { LOOSE_ID } from './tree-model'

const map = useMapStore()
const modal = useModalStore()
const ui = useUiStore()
const NEW = '__new__'
const TOP = '__top__'

// ───────── 宽窄 ─────────
const root = ref<HTMLElement | null>(null)
const narrow = ref(false)
let obs: ResizeObserver | undefined
onMounted(() => { if (root.value && typeof ResizeObserver !== 'undefined') { obs = new ResizeObserver(([e]) => { narrow.value = (e?.contentRect.width ?? 999) < 520 }); obs.observe(root.value) } })
onBeforeUnmount(() => obs?.disconnect())

// ───────── 态 A：选来源 ─────────
const view = ref<'pick' | 'source' | 'done'>('pick')
const groups = ref<PickGroups | null>(null)
const listFailure = ref('')
const q = ref('')
const open = ref<Set<string>>(new Set())
async function loadList(): Promise<void> {
  listFailure.value = ''
  try { groups.value = await map.crossList() } catch (e) { listFailure.value = e instanceof Error ? e.message : String(e) }
}
onMounted(() => { void loadList() })
const fmt = (ts: number): string => { const d = new Date(ts); const p = (n: number): string => String(n).padStart(2, '0'); return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}` }
const hit = (...s: string[]): boolean => !q.value.trim() || s.some((x) => x.toLowerCase().includes(q.value.trim().toLowerCase()))
const campaignShown = (c: PickCampaign): boolean => hit(c.name, c.ownerLabel, ...c.saves.map((s) => s.name))
const toggle = (id: string): void => { const n = new Set(open.value); if (n.has(id)) n.delete(id); else n.add(id); open.value = n }
const isOpen = (id: string): boolean => open.value.has(id) || !!q.value.trim()
/** 存档行缩进：沿 parentId 数到根的层数（环或找不到就停）。 */
function depthOf(c: PickCampaign, s: PickSave): number { let d = 0; let p = s.parentId; const seen = new Set<string>([s.id]); while (p && !seen.has(p) && d < 6) { seen.add(p); d++; p = c.saves.find((x) => x.id === p)?.parentId ?? null } return d }
const campaignLine = (c: PickCampaign): string => [fmt(c.at), map.crossRuleName(c.ruleId), c.sameCard ? '' : c.ownerLabel, `${c.saves.length} 个存档`].filter(Boolean).join(' · ')

// ───────── 态 B：选图 ─────────
interface Chosen { save: PickSave; campaign: PickCampaign; auto: boolean }
const chosen = ref<Chosen | null>(null)
const read = ref<'reading' | 'ok' | 'empty' | 'deleted' | 'failed'>('reading')
const why = ref('')
const source = ref<SourceMaps | null>(null)
let seq = 0
async function pick(campaign: PickCampaign, save: PickSave, auto: boolean): Promise<void> {
  const n = ++seq
  chosen.value = { save, campaign, auto }
  view.value = 'source'; read.value = 'reading'; source.value = null; selected.value = new Set(); failure.value = ''; check.value = null; touchedTarget.value = false
  const r = await map.crossRead(save.id, campaign.name)
  if (n !== seq) return
  if (r.state === 'ok') { source.value = r.source; read.value = 'ok' } else { read.value = r.state; why.value = r.state === 'failed' ? r.why : '' }
}
const retry = (): void => { if (chosen.value) void pick(chosen.value.campaign, chosen.value.save, chosen.value.auto) }
function back(): void { seq++; view.value = 'pick'; source.value = null }
const sourceLabel = computed(() => (chosen.value ? `${chosen.value.campaign.name} · ${chosen.value.save.name}（${fmt(chosen.value.save.at)} 保存）` : ''))
const sourceShort = computed(() => (chosen.value ? `${chosen.value.campaign.name} · ${chosen.value.save.name}` : ''))

const search = ref('')
const selected = ref<Set<string>>(new Set())
const scenes = computed(() => (source.value ? source.value.items.map((i) => i.docs.scene as unknown as SceneData) : []))
const fromView = computed(() => readMap(source.value?.block).view)
const folders = computed(() => atlasesOf(fromView.value))
const space = computed<MapSpace>(() => {
  const by = new Map<string, SceneData[]>()
  for (const f of folders.value) by.set(f._id, [])
  by.set(LOOSE_ID, [])
  for (const s of scenes.value) (by.get(atlasOfScene(fromView.value, s) ?? '') ?? by.get(LOOSE_ID)!).push(s)
  const sv = source.value
  return { kind: 'package', atlases: folders.value.map((f) => ({ id: f._id, name: f.name })), scenes: by, all: scenes.value, folders: fromView.value.folders, order: 'name', catalogOf: (id) => { const it = sv?.items.find((x) => x.id === id); return it && sv ? map.docsContent(`xc:${sv.saveId}:${id}`, it.docs) : null } }
})
const count = computed(() => selected.value.size)
/** 战役里已经有其中的图时换成问话页。 */
const asking = shallowRef<AgainView | null>(null)
const tagOf = (s: { flags?: unknown }): string => { const k = sourceKeyOf(s as Record<string, unknown>); return k && map.scenes.some((x) => sourceKeyOf(x as unknown as Record<string, unknown>) === k) ? '本战役已有' : '' }

// 落点（和页签③同一套）
const atlasChoice = ref<string>(NEW)
const newAtlasName = ref('')
const parentChoice = ref(TOP)
const touchedTarget = ref(false)
const sourceAtlas = computed(() => { const names = new Set(scenes.value.filter((s) => selected.value.has(s._id)).map((s) => folders.value.find((f) => f._id === atlasOfScene(fromView.value, s))?.name ?? '')); return names.size === 1 ? [...names][0]! : '' })
const defaultName = computed(() => (sourceAtlas.value || chosen.value?.campaign.name || '其他战役的地图').slice(0, NAME_MAX))
const sameNamed = computed(() => atlasesOf(map.mapView).find((a) => a.name === defaultName.value)?._id ?? null)
const chosenAtlas = computed(() => touchedTarget.value ? atlasChoice.value : count.value > 1 ? sameNamed.value ?? NEW : map.atlasId ?? sameNamed.value ?? NEW)
const atlasOptions = computed(() => [{ value: NEW, label: `新建地图集「${newAtlasName.value || defaultName.value}」` }, ...atlasesOf(map.mapView).map((a) => ({ value: a._id, label: a.name }))])
const inAtlas = computed(() => (chosenAtlas.value === NEW ? [] : scenesIn(map.mapView, chosenAtlas.value)))
const parentOptions = computed(() => [{ value: TOP, label: '放在集顶层（无上级）' }, ...inAtlas.value.map((s) => ({ value: s._id, label: s.name }))])
const parentOk = computed(() => parentChoice.value === TOP || inAtlas.value.some((s) => s._id === parentChoice.value))
const labelOf = (v: string, o: Array<{ value: string; label: string }>): string => o.find((x) => x.value === v)?.label ?? ''
function setAtlas(v: string): void { atlasChoice.value = v; touchedTarget.value = true; parentChoice.value = TOP }
const nameErr = computed(() => (chosenAtlas.value === NEW && !(newAtlasName.value || defaultName.value).trim() ? '请填写地图集名称' : ''))

// ───────── 检查结果（只算不写） ─────────
const check = ref<CopyCheck | null>(null)
const expanded = ref(false)
let checkSeq = 0
watch([selected, source], () => {
  const n = ++checkSeq
  const src = source.value
  if (!src || !selected.value.size) { check.value = null; return }
  void map.crossCheck(src, [...selected.value]).then((c) => { if (n === checkSeq) check.value = c }).catch((e: unknown) => console.warn('[trpg-assistant] 复制检查没算出来', e))
})
const takes = computed(() => {
  const c = check.value
  if (!c) return ''
  const bits = [`${c.maps} 张地图`, c.levels ? `${c.levels} 层` : '', c.versions ? `${c.versions} 个版本` : '', c.players ? '玩家版' : '', c.data ? `地图数据 ${c.data} 份` : '', c.edited ? '你在那边改过的内容' : '', c.notes ? `地图笔记 ${c.notes} 条` : '']
  return bits.filter(Boolean).join(' · ')
})
const warnCount = computed(() => { const c = check.value; return c ? c.dangling.length + (c.people.notes ? 1 : 0) + c.missingFiles.length : 0 })
const noteCount = computed(() => { const c = check.value; return c ? warnCount.value + (c.books.length ? 1 : 0) + (c.otherRule ? 1 : 0) + 1 : 0 })
const showDetails = computed(() => !narrow.value || expanded.value)
function alsoPick(ids: string[]): void { let s = selected.value; for (const id of ids) s = toggleScene(s, id, scenes.value, true); selected.value = s }

// ───────── 复制 ─────────
const busy = ref(false)
const failure = ref('')
const placed = ref<MapRef[]>([])
const doneAtlas = ref('')
const blocker = computed(() => (map.readOnly ? '插件在另一个窗口里已打开，这个窗口只能查看，不能复制地图' : ''))
const canGo = computed(() => !blocker.value && !busy.value && read.value === 'ok' && count.value > 0 && !nameErr.value)
async function go(again?: Again): Promise<void> {
  const src = source.value
  if (!canGo.value || !src) return
  busy.value = true; failure.value = ''
  try {
    const atlas = chosenAtlas.value
    const target = { auto: !touchedTarget.value, atlas: atlas === NEW ? 'new' : atlas, newName: (newAtlasName.value || defaultName.value).trim(), parent: parentOk.value && parentChoice.value !== TOP ? parentChoice.value : null }
    if (!again) {
      const hits = map.crossAgain(src, [...selected.value], target)
      if (hits.length) { asking.value = againView(map.wholeMap, hits, selected.value.size, atlas === NEW ? { name: target.newName || src.campaignName } : { id: atlas, auto: target.auto }); return }
    }
    asking.value = null
    const refs = await map.crossCopy(src, [...selected.value], { ...target, ...(again ? { again } : {}) })
    placed.value = refs
    doneAtlas.value = atlas === NEW ? (newAtlasName.value || defaultName.value).trim() : atlasOptions.value.find((o) => o.value === atlas)?.label ?? ''
    view.value = 'done'
  } catch (e) {
    console.error('[trpg-assistant] 从其他战役复制没成功', e)
    failure.value = e instanceof Error ? e.message : String(e)
  } finally { busy.value = false }
}
function openMap(id: string): void { modal.close(true); ui.go('map'); void map.open(id) }
function again(): void { view.value = 'source'; selected.value = new Set(); touchedTarget.value = false; placed.value = [] }
const cancel = (): void => { if (modal.depth > 1) modal.pop(); else modal.close(true) }
</script>

<template>
  <div ref="root" class="mn-cross" :class="{ 'is-narrow': narrow }" data-testid="map-add-campaign">
    <ImportAgainPage v-if="asking" :view="asking" :busy="busy" @go="go" @back="asking = null" />
    <div v-show="!asking" class="mn-again-rest">
    <!-- 态 A：选来源 -->
    <template v-if="view === 'pick'">
      <p class="mn-cross__lead" data-testid="cross-lead">从哪一次保存里复制地图？复制过来是独立的一份，以后各改各的，不会同步。</p>
      <input v-model="q" class="trpg-input" type="search" placeholder="搜战役或存档名…" aria-label="搜战役或存档名" autocomplete="off" data-testid="cross-search" />
      <div v-if="listFailure" class="lib-state" data-testid="cross-list-failed"><h3>没能读出存档列表</h3><p>{{ listFailure }}</p><button class="trpg-btn" type="button" @click="loadList">重试</button></div>
      <div v-else-if="!groups" class="lib-skel" aria-busy="true" data-testid="cross-list-loading"><i /><i style="width:80%" /><i style="width:60%" /></div>
      <div v-else-if="!hasAnyPick(groups)" class="lib-state" data-testid="cross-empty"><h3>还没有其他存档可以复制地图</h3><p class="lib-muted">保存过存档后，这里能看到。</p></div>
      <div v-else class="mn-cross__list" data-testid="cross-list">
        <section v-if="groups.self && campaignShown(groups.self)" class="mn-cross__group" data-testid="cross-group-self">
          <h4>本战役的其他存档</h4>
          <button v-for="s in groups.self.saves.filter((x) => hit(x.name))" :key="s.id" type="button" class="mn-cross__save" :style="{ paddingLeft: `${12 + depthOf(groups.self, s) * 14}px` }" :data-testid="`cross-save-${s.id}`" @click="pick(groups.self!, s, false)">
            <b>{{ s.name }}</b><span v-if="s.current" class="mn-cross__tag">当前</span><em>{{ fmt(s.at) }} 保存{{ s.current ? ' · 只含上次保存时的样子' : '' }}</em>
          </button>
          <template v-if="groups.self.autos.length">
            <button type="button" class="mn-cross__fold" :aria-expanded="isOpen('auto:' + groups.self.id)" @click="toggle('auto:' + groups.self.id)"><Icon :name="isOpen('auto:' + groups.self.id) ? 'caret-down' : 'caret-right'" :size="12" />自动存档 {{ groups.self.autos.length }}</button>
            <template v-if="isOpen('auto:' + groups.self.id)"><button v-for="s in groups.self.autos" :key="s.id" type="button" class="mn-cross__save" style="padding-left: 26px" :data-testid="`cross-save-${s.id}`" @click="pick(groups.self!, s, true)"><b>{{ s.auto ?? s.name }}</b><em>{{ fmt(s.at) }} 保存</em></button></template>
          </template>
        </section>
        <template v-for="grp in ([{ key: 'card', title: '本角色卡的其他战役', list: groups.card }, { key: 'others', title: '其他角色卡', list: groups.others }] as const)" :key="grp.key">
          <section v-if="grp.list.some(campaignShown)" class="mn-cross__group" :data-testid="`cross-group-${grp.key}`">
            <h4>{{ grp.title }}</h4>
            <template v-for="c in grp.list.filter(campaignShown)" :key="c.id">
              <button type="button" class="mn-cross__camp" :aria-expanded="isOpen(c.id)" :data-testid="`cross-camp-${c.id}`" @click="toggle(c.id)"><Icon :name="isOpen(c.id) ? 'caret-down' : 'caret-right'" :size="12" /><b>{{ c.sameCard ? '' : `${c.ownerLabel} · ` }}{{ c.name }}</b><em>{{ campaignLine(c) }}</em></button>
              <template v-if="isOpen(c.id)">
                <button v-for="s in c.saves.filter((x) => hit(c.name, x.name))" :key="s.id" type="button" class="mn-cross__save" :style="{ paddingLeft: `${26 + depthOf(c, s) * 14}px` }" :data-testid="`cross-save-${s.id}`" @click="pick(c, s, false)"><b>{{ s.name }}</b><em>{{ fmt(s.at) }} 保存</em></button>
                <template v-if="c.autos.length">
                  <button type="button" class="mn-cross__fold" style="padding-left: 26px" :aria-expanded="isOpen('auto:' + c.id)" @click="toggle('auto:' + c.id)"><Icon :name="isOpen('auto:' + c.id) ? 'caret-down' : 'caret-right'" :size="12" />自动存档 {{ c.autos.length }}</button>
                  <template v-if="isOpen('auto:' + c.id)"><button v-for="s in c.autos" :key="s.id" type="button" class="mn-cross__save" style="padding-left: 40px" :data-testid="`cross-save-${s.id}`" @click="pick(c, s, true)"><b>{{ s.auto ?? s.name }}</b><em>{{ fmt(s.at) }} 保存</em></button></template>
                </template>
              </template>
            </template>
          </section>
        </template>
        <section v-for="r in groups.rules.filter((x) => x.campaigns.some(campaignShown))" :key="r.ruleId" class="mn-cross__group" :data-testid="`cross-group-rule-${r.ruleId}`">
          <button type="button" class="mn-cross__fold" :aria-expanded="isOpen('rule:' + r.ruleId)" @click="toggle('rule:' + r.ruleId)"><Icon :name="isOpen('rule:' + r.ruleId) ? 'caret-down' : 'caret-right'" :size="12" />其他规则 · {{ map.crossRuleName(r.ruleId) }}</button>
          <template v-if="isOpen('rule:' + r.ruleId)">
            <template v-for="c in r.campaigns.filter(campaignShown)" :key="c.id">
              <button type="button" class="mn-cross__camp" :aria-expanded="isOpen(c.id)" :data-testid="`cross-camp-${c.id}`" @click="toggle(c.id)"><Icon :name="isOpen(c.id) ? 'caret-down' : 'caret-right'" :size="12" /><b>{{ c.name }}</b><em>{{ campaignLine(c) }}</em></button>
              <template v-if="isOpen(c.id)"><button v-for="s in c.saves" :key="s.id" type="button" class="mn-cross__save" :style="{ paddingLeft: `${26 + depthOf(c, s) * 14}px` }" :data-testid="`cross-save-${s.id}`" @click="pick(c, s, false)"><b>{{ s.name }}</b><em>{{ fmt(s.at) }} 保存</em></button></template>
            </template>
          </template>
        </section>
      </div>
      <div class="mn-importlib__foot"><button class="trpg-btn" type="button" data-testid="cross-cancel" @click="cancel">取消</button></div>
    </template>

    <!-- 态 B：选图 -->
    <template v-else-if="view === 'source'">
      <div class="mn-cross__src" data-testid="cross-source">
        <span class="mn-cross__srctext" :title="sourceLabel"><template v-if="narrow">{{ sourceShort }}</template><template v-else>来源：{{ sourceLabel }}{{ chosen?.save.current ? ' · 上次保存时的样子' : '' }} · 只读</template></span>
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="cross-change" @click="back">更换</button>
      </div>
      <div v-if="read === 'reading'" data-testid="cross-reading"><div class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div><p class="lib-muted">正在读取「{{ chosen?.save.name }}」…</p><button class="trpg-btn" type="button" data-testid="cross-read-cancel" @click="back">取消</button></div>
      <div v-else-if="read === 'empty'" class="lib-state" data-testid="cross-none"><h3>这一次保存里没有地图</h3><button class="trpg-btn" type="button" @click="back">换一个存档</button></div>
      <div v-else-if="read === 'deleted'" class="lib-state" data-testid="cross-deleted"><h3>这个存档已经被删除了</h3><button class="trpg-btn" type="button" @click="back">换一个存档</button></div>
      <div v-else-if="read === 'failed'" class="lib-state" data-testid="cross-failed"><h3>这个存档读不出来</h3><p>{{ why }}</p><div class="mn-form__actions"><button class="trpg-btn" type="button" @click="retry">重试</button><button class="trpg-btn" type="button" @click="back">换一个存档</button></div></div>
      <template v-else>
        <div v-if="blocker" class="lib-banner" data-testid="cross-blocked"><Icon name="info" :size="16" /><span>{{ blocker }}</span></div>
        <input v-model="search" class="trpg-input" type="search" placeholder="搜地图…" aria-label="搜地图" autocomplete="off" data-testid="cross-map-search" />
        <MapManageTree class="mn-shelfpick__tree" :space="space" mode="select" v-model:query="search" :selected="selected" :tag-of="tagOf" @update:selected="selected = $event" />
        <p class="lib-muted" data-testid="cross-count">已选 {{ count }} 张（父子关系一起保留）</p>
        <div class="mn-importlib__target">
          <SelectField :model-value="chosenAtlas" label="放到地图集" :options="atlasOptions" :selected-label="labelOf(chosenAtlas, atlasOptions)" :disabled="!!blocker" data-testid="cross-atlas" @update:model-value="setAtlas($event ?? NEW)" />
          <input v-if="chosenAtlas === NEW" v-model="newAtlasName" class="trpg-input" type="text" :maxlength="NAME_MAX" :placeholder="defaultName" aria-label="新地图集的名称" :disabled="!!blocker" data-testid="cross-atlas-name" />
          <span v-if="nameErr" class="trpg-field__err"><Icon name="warning" :size="14" />{{ nameErr }}</span>
          <SelectField v-model="parentChoice" label="上级地图" :options="parentOptions" :selected-label="labelOf(parentChoice, parentOptions) || '放在集顶层（无上级）'" :disabled="chosenAtlas === NEW || !inAtlas.length || !!blocker" data-testid="cross-parent" />
        </div>
        <section v-if="check" class="mn-cross__check" data-testid="cross-check">
          <h4>检查结果</h4>
          <p v-if="narrow && !expanded" data-testid="cross-check-line">带走 {{ check.maps }} 张{{ noteCount > 1 ? ` · ${noteCount - 1 + 1} 条提醒` : '' }} <button type="button" class="mn-link" data-testid="cross-check-more" @click="expanded = true">展开</button></p>
          <template v-if="showDetails">
            <p data-testid="cross-takes"><b>带走</b> {{ takes }}</p>
            <p class="mn-cross__note" data-testid="cross-notcopied"><Icon name="info" :size="14" />队伍位置、人物、聊天、跑团记录不会复制。</p>
            <p v-for="d in check.dangling" :key="d.scene" class="mn-cross__note is-warn" :data-testid="`cross-dangling-${d.scene}`"><Icon name="warning" :size="14" />「{{ d.name }}」里有 {{ d.count }} 个链接指向没选的「{{ d.missing.map((m) => m.name).join('」「') }}」，复制后这 {{ d.count }} 个链接会失效。<button type="button" class="trpg-btn trpg-btn--small" @click="alsoPick(d.missing.map((m) => m.id))">把「{{ d.missing.map((m) => m.name).join('」「') }}」也勾上</button></p>
            <p v-if="check.people.notes" class="mn-cross__note is-warn" data-testid="cross-people"><Icon name="warning" :size="14" />{{ check.people.notes }} 条笔记提到了那边战役的人物（{{ check.people.names.join('、') }}），复制后只显示名字，不能点开。</p>
            <p v-if="check.books.length" class="mn-cross__note" data-testid="cross-books"><Icon name="info" :size="14" />图钉要用《{{ check.books.join('》《') }}》回到正文，本战役没装：图钉照常显示，点开时会提示去下载。</p>
            <p v-for="m in check.missingFiles" :key="m.scene" class="mn-cross__note is-warn" :data-testid="`cross-missing-${m.scene}`"><Icon name="warning" :size="14" />「{{ m.name }}」有 {{ m.count }} 个图片文件在那次保存里就缺了，复制过来也会显示 [!] 底图丢失，之后可以换图。</p>
            <p v-if="check.otherRule" class="mn-cross__note" data-testid="cross-rule"><Icon name="info" :size="14" />来源战役用的是「{{ map.crossRuleName(check.otherRule) }}」规则：地图、楼层、数据都能用，只有要靠那套规则资料的功能（比如图钉回正文）会提示资料没装。</p>
          </template>
        </section>
        <p class="trpg-field__hint mn-form__hint"><Icon name="info" :size="14" />复制过来是独立的一份，以后各改各的，不会同步。</p>
        <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="cross-failure"><Icon name="warning" :size="14" />没有复制成功：{{ failure }}</p>
        <div class="mn-importlib__foot">
          <button class="trpg-btn" type="button" data-testid="cross-cancel" @click="cancel">取消</button>
          <button class="trpg-btn trpg-btn--primary" type="button" data-testid="cross-go" :disabled="!canGo" :title="blocker || undefined" @click="go()">{{ busy ? '正在复制…' : count ? `复制进本战役（${count} 张）` : '复制进本战役' }}</button>
        </div>
      </template>
    </template>

    <!-- 结果 -->
    <template v-else>
      <div class="lib-banner" data-testid="cross-done"><Icon name="check-circle" :size="16" /><span>已从「{{ sourceShort }}」复制 {{ placed.length }} 张地图到「{{ doneAtlas }}」</span></div>
      <ul class="mn-cross__done">
        <li v-for="p in placed" :key="p.map" :data-testid="`cross-done-${p.map}`"><span>{{ p.name }}</span><button class="trpg-btn trpg-btn--small" type="button" @click="openMap(p.map)">打开</button></li>
      </ul>
      <div class="mn-importlib__foot">
        <button class="trpg-btn" type="button" data-testid="cross-again" @click="again">继续复制</button>
        <button class="trpg-btn trpg-btn--primary" type="button" data-testid="cross-view" @click="placed[0] && openMap(placed[0].map)">查看地图</button>
      </div>
    </template>
    </div>
  </div>
</template>
