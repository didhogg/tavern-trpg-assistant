// 行动向导 × 地图 四类挑选协调器（P8-7A 第一批）：
//   target（直点多选目标棋子）/ template（复用 useTemplateTool + measureTemplate）/
//   teleport（落点距离 + 软警告/硬阻塞 + 纯传送直确认）/ summon（批量落位 + findPlacementCells 自动排布）。
//   严格复用限知可见棋子集合（tpl.visibleTokens），选前/取消/切图/切层零写入，退出时安全恢复原 tools.active。
import { defineStore } from 'pinia'
import { computed, ref, shallowRef, watch } from 'vue'
import { templateShapeFromOfficial } from '../core/action-map/template-map'
import type { ActionTarget, MapPickMode, SummonPlacementDraft, TeleportDraft, TemplatePlacementDraft } from '../core/action-map/types'
import { docId } from '../core/map/ids'
import { gridOf, type Pt } from '../core/map/grid'
import { findPlacementCells, staticBlockingWalls } from '../core/map/space-place'
import { sceneRectOf } from '../core/map/scene-frame'
import { findPersonToken, tokenAt, tokenFlags } from '../core/map/token-data'
import type { ActionSummonData, ActionTeleportData, ActionTemplateData } from '../rules/kernel/workflow-types'
import { useActionWorkflowStore } from './action-workflow'
import { useCampaignStore } from './campaign'
import { useMapStore } from './map'
import { useModalStore } from './modal'
import { useToastStore } from './toast'
import { useUiStore } from './ui'
import { useTemplateTool } from '../ui/map-next/template-tool'
import { useMapTools } from '../ui/map-next/tools'
import type { ToolId } from '../ui/map-next/tool-sets'

export const useActionMapPickStore = defineStore('action-map-pick', () => {
  const wf = useActionWorkflowStore()
  const campaign = useCampaignStore()
  const map = useMapStore()
  const modal = useModalStore()
  const ui = useUiStore()
  const tpl = useTemplateTool()
  const tools = useMapTools()
  const toast = useToastStore()

  const active = ref<MapPickMode | null>(null)
  const prevTool = ref<ToolId | null>(null)
  const pickedTokenKeys = ref<string[]>([])
  const keepTemplateOnMap = ref(false)
  const summonPositions = shallowRef<Pt[]>([])
  const teleportPoint = shallowRef<Pt | null>(null)
  const teleportWarnings = ref<string[]>([])
  const summonCount = ref(1)
  const lockedCtx = shallowRef<{ ownerKey: string; contextVersion: number; casterId: string; sceneId: string; levelId: string | null; profileId: string | null } | null>(null)

  const on = computed(() => active.value !== null)
  const visibleTokenKeys = computed(() => new Set(tpl.visibleTokens.map((t) => t.key)))

  /** 纯传送（无伤害/豁免/攻击/附带效果）允许浮条直确认。 */
  const isPureTeleport = computed(() => {
    const v = wf.prep
    if (!v || active.value !== 'teleport') return false
    return !v.selected.hasAttack && !v.selected.hasSave && !v.selected.hasDamage && !v.selected.hasCheck && !v.effects.length && !v.enchant && !v.form
  })

  const teleportCostLabel = computed(() => {
    const v = wf.prep
    if (!v) return ''
    if (v.usage.consumeSpellSlot && v.usage.spellSlot) {
      const slot = v.slotOptions.find((o) => o.value === v.usage.spellSlot)
      if (slot) return `${slot.level} 环法术位 ${slot.available}/${slot.max} → ${Math.max(0, slot.available - 1)}/${slot.max}`
    }
    return '无资源消耗'
  })

  function templateActionData(): ActionTemplateData | null {
    const hit = wf.prep?.mapActions.find((m) => m.action === 'placeTemplate')
    return hit ? (hit.data as unknown as ActionTemplateData) : null
  }
  function teleportActionData(): ActionTeleportData | null {
    const hit = wf.prep?.mapActions.find((m) => m.action === 'planTeleport')
    return hit ? (hit.data as unknown as ActionTeleportData) : null
  }
  function summonActionData(): ActionSummonData | null {
    const hit = wf.prep?.mapActions.find((m) => m.action === 'placeSummons')
    return hit ? (hit.data as unknown as ActionSummonData) : null
  }

  function start(mode: MapPickMode): boolean {
    if (!map.current) {
      toast.info('当前没有打开地图，可在行动向导里直接选择人物或手填目标')
      return false
    }
    if (!active.value) prevTool.value = tools.active
    active.value = mode
    wf.pickingOnMap = mode
    const sd = summonActionData()
    lockedCtx.value = {
      ownerKey: campaign.owner?.ownerKey ?? '',
      contextVersion: campaign.contextVersion,
      casterId: wf.casterId,
      sceneId: map.current._id,
      levelId: map.level?._id ?? null,
      profileId: wf.recipe?.usage.profile ?? sd?.profile ?? null,
    }

    if (mode === 'target') {
      pickedTokenKeys.value = wf.actionTargets
        .filter((t): t is Extract<ActionTarget, { kind: 'token' }> => t.kind === 'token' && t.sceneId === map.current?._id)
        .map((t) => `tokens:${t.tokenId}`)
      if (tools.active) tools.exit()
    } else if (mode === 'template') {
      const td = templateActionData()
      // 仅专注或非瞬时持续模板默认留图；瞬时（如火球术）默认不留图
      keepTemplateOnMap.value = !!td && (td.concentration || !td.isInstantaneous)
      tools.select('measure')
      const kind = td?.type === 'cone' ? 'cone' : td?.type === 'line' || td?.type === 'wall' ? 'line' : td?.type === 'cube' || td?.type === 'square' ? 'rectangle' : 'circle'
      tpl.setMode(kind)
      if (td) {
        const w = map.current.width ?? 1000
        const h = map.current.height ?? 1000
        const shape = templateShapeFromOfficial(td, { x: w / 2, y: h / 2 }, tpl.scale, w)
        tpl.flushDraft(shape)
      }
    } else if (mode === 'teleport') {
      if (tools.active) tools.exit()
      teleportPoint.value = wf.mapDraft.teleport?.to ?? null
      teleportWarnings.value = wf.mapDraft.teleport?.softWarnings ?? []
    } else if (mode === 'summon') {
      if (tools.active) tools.exit()
      summonCount.value = Math.max(1, sd?.count ?? 1)
      summonPositions.value = wf.mapDraft.summon?.positions ?? []
    }
    return true
  }

  function restoreTool(): void {
    const prev = prevTool.value
    prevTool.value = null
    if (tools.active && tools.active !== prev) tools.exit()
    if (prev && tools.availability(prev).ok) tools.select(prev)
  }

  function cancel(): void {
    if (!active.value) return
    if (active.value === 'template') tpl.clearDraft()
    active.value = null
    lockedCtx.value = null
    wf.pickingOnMap = null
    restoreTool()
  }

  // 切离地图页（如手机返回）或切图/切层/切战役时自动退出挑选，绝不丢失向导草稿或混用旧场景坐标
  watch(() => [campaign.owner?.ownerKey, campaign.contextVersion, map.current?._id, map.level?._id, ui.page] as const, ([owner, ver, sc, lv, page]) => {
    if (!active.value || !lockedCtx.value) return
    if (page !== 'map') {
      cancel()
      if (modal.layers.length >= 2) modal.unshelve(false)
      return
    }
    if (owner !== lockedCtx.value.ownerKey || ver !== lockedCtx.value.contextVersion || sc !== lockedCtx.value.sceneId || (lv ?? null) !== lockedCtx.value.levelId) {
      cancel()
      wf.invalidation = { reason: '选位期间地图、楼层或战役已切换，请回地图重选或改用纯文字继续' }
      if (modal.layers.length >= 2) modal.unshelve(true)
    }
  })

  /** 在画布上点击一枚棋子（target 模式严格过滤限知不可见棋子）。 */
  function toggleTokenKey(key: string): void {
    if (active.value !== 'target') return
    if (!visibleTokenKeys.value.has(key)) return
    pickedTokenKeys.value = pickedTokenKeys.value.includes(key)
      ? pickedTokenKeys.value.filter((k) => k !== key)
      : [...pickedTokenKeys.value, key]
  }

  /** 在画布上点击落点（teleport 或 summon）。 */
  function pickPoint(at: Pt): void {
    if (!map.current) return
    if (active.value === 'teleport') {
      teleportPoint.value = { x: Math.round(at.x), y: Math.round(at.y) }
      const warnings: string[] = []
      const tpData = teleportActionData()
      const spot = findPersonToken(map.wholeMap, wf.casterId)
      if (spot && !spot.folded && tpl.scale && tpData?.distance) {
        const dx = at.x - Number(spot.token.x ?? 0)
        const dy = at.y - Number(spot.token.y ?? 0)
        const distUnits = Math.hypot(dx, dy) * tpl.scale.unitsPerPx
        if (distUnits > tpData.distance + 0.5) {
          warnings.push(`超出射程：约 ${Math.round(distUnits)} ${tpl.unitLabel}（法术 ${tpData.distance} ${tpl.unitLabel}）`)
        }
      }
      teleportWarnings.value = warnings
    } else if (active.value === 'summon') {
      if (summonPositions.value.length >= summonCount.value) {
        summonPositions.value = [...summonPositions.value.slice(0, summonCount.value - 1), { x: Math.round(at.x), y: Math.round(at.y) }]
      } else {
        summonPositions.value = [...summonPositions.value, { x: Math.round(at.x), y: Math.round(at.y) }]
      }
    }
  }

  /** 召唤自动排布（复用 space-place.ts 的 findPlacementCells，不重叠不压墙）。 */
  function autoPlaceSummons(): void {
    if (!map.current) return
    const origin = summonPositions.value[0] ?? (() => {
      const spot = findPersonToken(map.wholeMap, wf.casterId)
      return spot && !spot.folded ? { x: Number(spot.token.x ?? 200), y: Number(spot.token.y ?? 200) } : { x: (map.current.width ?? 800) / 2, y: (map.current.height ?? 600) / 2 }
    })()
    const g = gridOf(map.current)
    const frame = sceneRectOf(map.asWritten(map.current as never) as never)
    const walls = staticBlockingWalls(map.current, map.level?._id ?? null, frame)
    const taken = (map.current.tokens as Array<{ x: number; y: number; width?: number; height?: number }> | undefined) ?? []
    const cells = findPlacementCells(
      origin,
      summonCount.value,
      Array.from({ length: summonCount.value }, () => ({ width: 1, height: 1 })),
      walls,
      g,
      { width: frame.width || map.current.width || 1000, height: frame.height || map.current.height || 1000 },
      taken.map((t) => ({ x: Number(t.x) - frame.x, y: Number(t.y) - frame.y, width: Number(t.width ?? 1), height: Number(t.height ?? 1) })),
    )
    summonPositions.value = cells.map((c) => ({ x: Math.round(c.x + frame.x), y: Math.round(c.y + frame.y) }))
  }

  /** 把当前挑选结果写回向导草稿并关闭地图挑选（零写入存档）。 */
  async function confirmToDraft(): Promise<boolean> {
    if (!map.current || !active.value) return false
    const sceneId = map.current._id
    const levelId = map.level?._id ?? null
    const mode = active.value

    if (mode === 'target') {
      const out: ActionTarget[] = []
      for (const key of pickedTokenKeys.value) {
        if (!visibleTokenKeys.value.has(key)) continue
        const tid = key.slice(7)
        const doc = tokenAt(map.wholeMap, sceneId, tid)
        if (!doc) continue
        const flags = tokenFlags(doc)
        if (flags.personId) {
          out.push({ id: `p:${flags.personId}`, kind: 'person', actorId: flags.personId, sceneId, tokenId: tid, name: String(doc.name ?? flags.personId) })
        } else {
          const rt = flags.runtime ?? {}
          out.push({
            id: `t:${sceneId}:${tid}`, kind: 'token', sceneId, tokenId: tid, name: String(doc.name ?? '棋子'),
            entryRef: flags.entryRef, ac: typeof rt.ac === 'number' ? rt.ac : null,
            hp: rt.hp ? { value: rt.hp.value, max: rt.hp.max, temp: rt.hp.temp ?? 0 } : null,
            saveMods: {}, runtime: rt,
          })
        }
      }
      await wf.setTargetsFromMap(out)
    } else if (mode === 'template') {
      const shape = tpl.draft
      const measured = tpl.draftMeasured
      if (!shape || !measured) { toast.info('请先在画布上拖出范围模板'); return false }
      const td = templateActionData()
      const tplDraft: TemplatePlacementDraft = {
        sceneId, levelId, regionId: wf.mapDraft.template?.regionId ?? docId(),
        shape, color: tpl.color, clipWalls: tpl.clipWalls,
        keepOnMap: keepTemplateOnMap.value,
        isEmanation: !!td?.isEmanation,
        durationLabel: td?.durationLabel ?? '',
        concentration: !!td?.concentration,
        name: wf.prep?.itemName ?? '范围模板',
      }
      wf.updateMapDraft({ template: tplDraft })
      // 严格按限知可见集合回填盖住的目标
      const covered: ActionTarget[] = []
      for (const key of measured.covered) {
        if (!visibleTokenKeys.value.has(key)) continue
        const tid = key.slice(7)
        const doc = tokenAt(map.wholeMap, sceneId, tid)
        if (!doc) continue
        const flags = tokenFlags(doc)
        if (flags.personId) {
          covered.push({ id: `p:${flags.personId}`, kind: 'person', actorId: flags.personId, sceneId, tokenId: tid, name: String(doc.name ?? flags.personId) })
        } else {
          const rt = flags.runtime ?? {}
          covered.push({
            id: `t:${sceneId}:${tid}`, kind: 'token', sceneId, tokenId: tid, name: String(doc.name ?? '棋子'),
            entryRef: flags.entryRef, ac: typeof rt.ac === 'number' ? rt.ac : null,
            hp: rt.hp ? { value: rt.hp.value, max: rt.hp.max, temp: rt.hp.temp ?? 0 } : null,
            saveMods: {}, runtime: rt,
          })
        }
      }
      await wf.setTargetsFromMap(covered)
      tpl.clearDraft()
    } else if (mode === 'teleport') {
      if (!teleportPoint.value) { toast.info('请先在画布上点一个传送落点'); return false }
      const spot = findPersonToken(map.wholeMap, wf.casterId)
      if (!spot || spot.folded || spot.scene !== sceneId) { toast.info('施法者不在当前地图上，无法直接传送'); return false }
      const from = { x: Number(spot.token.x ?? 0), y: Number(spot.token.y ?? 0) }
      const distUnits = tpl.scale ? Math.hypot(teleportPoint.value.x - from.x, teleportPoint.value.y - from.y) * tpl.scale.unitsPerPx : null
      const tpDraft: TeleportDraft = {
        sceneId, levelId, tokenId: spot.token._id, from, to: teleportPoint.value,
        distanceUnits: distUnits, unitsLabel: tpl.unitLabel, softWarnings: [...teleportWarnings.value],
      }
      wf.updateMapDraft({ teleport: tpDraft })
    } else if (mode === 'summon') {
      if (summonPositions.value.length < summonCount.value) {
        toast.info(`还需要选择 ${summonCount.value - summonPositions.value.length} 个落点（或点「自动排布」）`)
        return false
      }
      const sd = summonActionData()
      const smDraft: SummonPlacementDraft = {
        sceneId, levelId, summonCastId: wf.mapDraft.summon?.summonCastId ?? docId(),
        profileId: wf.recipe?.usage.profile ?? sd?.profile ?? null,
        profileName: sd?.name ?? '召唤物',
        actorUuid: sd?.actorUuid ?? null,
        positions: summonPositions.value.slice(0, summonCount.value),
        tokenSize: { width: 1, height: 1 },
        tokenBaseName: sd?.name || wf.prep?.itemName || '召唤物',
        disposition: 1,
        concentration: !!sd?.concentration,
      }
      wf.updateMapDraft({ summon: smDraft })
    }

    wf.setDraftContext({
      ownerKey: lockedCtx.value?.ownerKey ?? campaign.owner?.ownerKey ?? '',
      contextVersion: lockedCtx.value?.contextVersion ?? campaign.contextVersion,
      sceneId,
      levelId,
      profileId: wf.recipe?.usage.profile ?? summonActionData()?.profile ?? null,
      scaling: wf.prep?.usage.scaling ?? 0,
      expectedSummonCount: mode === 'summon' ? summonCount.value : null,
    })
    active.value = null
    lockedCtx.value = null
    wf.pickingOnMap = null
    restoreTool()
    return true
  }

  /** 纯传送地图浮条直确认（失败时保留挑选条与向导草稿，绝不双关）。 */
  async function confirmPureTeleport(): Promise<boolean> {
    if (!map.current || active.value !== 'teleport' || !teleportPoint.value) {
      toast.info('请先在画布上点一个传送落点')
      return false
    }
    const sceneId = map.current._id
    const levelId = map.level?._id ?? null
    const spot = findPersonToken(map.wholeMap, wf.casterId)
    if (!spot || spot.folded || spot.scene !== sceneId) {
      toast.info('施法者不在当前地图上，无法直接传送')
      return false
    }
    const from = { x: Number(spot.token.x ?? 0), y: Number(spot.token.y ?? 0) }
    const distUnits = tpl.scale ? Math.hypot(teleportPoint.value.x - from.x, teleportPoint.value.y - from.y) * tpl.scale.unitsPerPx : null
    wf.updateMapDraft({
      teleport: {
        sceneId, levelId, tokenId: spot.token._id, from, to: teleportPoint.value,
        distanceUnits: distUnits, unitsLabel: tpl.unitLabel, softWarnings: [...teleportWarnings.value],
      },
    })
    wf.setDraftContext({
      ownerKey: lockedCtx.value?.ownerKey ?? campaign.owner?.ownerKey ?? '',
      contextVersion: lockedCtx.value?.contextVersion ?? campaign.contextVersion,
      sceneId, levelId, profileId: null, scaling: wf.prep?.usage.scaling ?? 0, expectedSummonCount: null,
    })
    const ok = await wf.confirmCommit(false)
    if (!ok) {
      toast.error(wf.error || '传送确认失败，请重试或进向导调整')
      return false
    }
    active.value = null
    lockedCtx.value = null
    wf.pickingOnMap = null
    restoreTool()
    return true
  }

  return {
    active, on, pickedTokenKeys, keepTemplateOnMap, summonPositions, teleportPoint, teleportWarnings, summonCount,
    isPureTeleport, teleportCostLabel, visibleTokenKeys,
    start, cancel, toggleTokenKey, pickPoint, autoPlaceSummons, confirmToDraft, confirmPureTeleport,
  }
})
