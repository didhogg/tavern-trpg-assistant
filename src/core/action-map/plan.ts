// 行动向导 × 地图 唯一纯计划入口（P8-7A 第一批）：
//   1. 严格分离目标（仅 person 进内核，tokenId 绝不泄漏进 recipe.targets / actor(id)）；
//   2. 多发/飞弹按目标真实分配伤害；
//   3. 独立棋子复用 token-hp.ts (takeDamage/takeHeal) 与 token-status.ts (applyRuntimeEdits)；
//   4. 传送 / 召唤（带唯一 summonCastId）/ 持续或专注模板（绑定正式 concentrationEffectId）统一生成最小 KernelMapOp[]；
//   5. 预览零写入；零 UI 规则计算。
import { newToken, tokenFlags, withTokenFlags, type TokenDoc, type TokenRuntime } from '../map/token-data'
import { takeDamage, takeHeal } from '../map/token-hp'
import { applyRuntimeEdits } from '../map/token-status'
import type { StatusMeta } from '../status'
import type { ActionCardInfo, ActionReport, WorkflowOnSave } from '../../rules/kernel/workflow-types'
import { buildActionTemplateRegion } from './template-map'
import type {
  ActionMapDraft,
  ActionPlan,
  ActionTarget,
  ActionTokenTarget,
  KernelMapOp,
  TokenTargetOutcome,
} from './types'

const ON_SAVE_MULT: Record<WorkflowOnSave, number> = { half: 0.5, none: 0, full: 1 }

/** 判断伤害类型对某独立棋子的抗性/免疫/易伤系数（读不到 traits = 1）。 */
function traitMultiplier(traits: ActionTokenTarget['traits'], damageType: string): { mult: number; note: string | null } {
  const t = damageType.trim().toLowerCase()
  if (!traits || !t) return { mult: 1, note: null }
  const norm = (arr?: string[]) => (arr ?? []).map((x) => x.trim().toLowerCase())
  if (norm(traits.di).includes(t)) return { mult: 0, note: `免疫 ${damageType}` }
  const hasR = norm(traits.dr).includes(t)
  const hasV = norm(traits.dv).includes(t)
  if (hasR && hasV) return { mult: 1, note: `抗性与易伤抵消` }
  if (hasR) return { mult: 0.5, note: `抗性 ${damageType} 减半` }
  if (hasV) return { mult: 2, note: `易伤 ${damageType} 加倍` }
  return { mult: 1, note: null }
}

/** 独立棋子按本发伤害分项计算（抗性/免疫/易伤 + 豁免通过系数 + 多发倍数）。 */
function computeTokenDamageParts(
  target: ActionTokenTarget,
  parts: Array<{ total: number; type: string }>,
  saveMult: number,
  missiles: number,
): { raw: number; applied: number; notes: string[] } {
  if (!parts.length || missiles <= 0) return { raw: 0, applied: 0, notes: [] }
  const notes: string[] = []
  let raw = 0
  let total = 0
  for (let m = 0; m < missiles; m++) {
    for (const part of parts) {
      const partVal = Math.max(0, Math.round(part.total))
      raw += partVal
      const { mult, note } = traitMultiplier(target.traits, part.type)
      if (m === 0 && note) notes.push(note)
      total += Math.floor(partVal * mult * saveMult)
    }
  }
  if (saveMult === 0.5) notes.unshift('豁免通过减半')
  else if (saveMult === 0) notes.unshift('豁免通过免伤')
  if (missiles > 1) notes.unshift(`${missiles} 发命中`)
  return { raw, applied: total, notes }
}

export interface PlanActionInput {
  casterId: string
  casterName: string
  itemId: string
  itemName: string
  activityId: string
  activityName: string
  card: ActionCardInfo | null
  report: ActionReport | null
  targets: readonly ActionTarget[]
  apply: boolean
  mapDraft: ActionMapDraft
  /** 正式提交后由内核回报的专注效果 ID（预览阶段传 null）。 */
  concentrationEffectId?: string | null
  /** 当前地图场景里已存在的棋子原件，键 = `${sceneId}:${tokenId}`。 */
  tokenDocs: Record<string, TokenDoc | null | undefined>
  /** 当前施法者的地图棋子（用于传送）。 */
  casterToken?: { sceneId: string; tokenId: string; token: TokenDoc } | null
  /** 攻击类逐发命中映射到独立目标：attackIndex -> ActionTarget.id（确保 tokenId 不泄漏进内核 attacks[i].targetId）。 */
  attackTargetMap?: Record<number, string>
  /** 各发手判命中覆写（含未掷命中直接改判命中的情形）。 */
  manualAttackHits?: Record<number, boolean | null>
  /** 状态目录（给独立棋子应用状态记号用）。 */
  statuses?: readonly StatusMeta[]
  /** 稳定 ID 生成器（纯函数可注入，方便单测断言幂等与编号）。 */
  makeId?: () => string
}

let seq = 0
const defaultId = () => `act-${Date.now().toString(36)}-${(++seq).toString(36)}`

export function createEmptyMapDraft(): ActionMapDraft {
  return {
    teleport: null,
    summon: null,
    template: null,
    tokenSaves: {},
    tokenEffects: {},
    missileCounts: {},
  }
}

/** 只有同步人物（kind === 'person'）允许进内核 recipe.targets。 */
export function personTargetIdsOf(targets: readonly ActionTarget[]): string[] {
  return [...new Set(targets.filter((t): t is Extract<ActionTarget, { kind: 'person' }> => t.kind === 'person').map((t) => t.actorId))]
}

export function missileCountFor(draft: ActionMapDraft, targetId: string): number {
  const raw = draft.missileCounts[targetId]
  return typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 ? Math.trunc(raw) : 1
}

export function planActionChanges(input: PlanActionInput): ActionPlan {
  const makeId = input.makeId ?? defaultId
  const personTargetIds = personTargetIdsOf(input.targets)
  const mapOps: KernelMapOp[] = []
  const tokenOutcomes: TokenTargetOutcome[] = []
  const manualOutcomes: ActionPlan['manualOutcomes'] = []
  const reportLines: string[] = []

  const isHeal = !!input.card?.isHeal
  const isAttack = !!input.card?.hasAttack
  const dist = input.card?.damageDistribution ?? null
  const sharedDamage = input.report?.damages.damage ?? null
  const sharedParts = sharedDamage?.parts?.length
    ? sharedDamage.parts.map((p) => ({ total: p.total, type: p.type }))
    : sharedDamage
      ? [{ total: sharedDamage.total, type: '' }]
      : []

  // 1. 独立棋子与手填目标计算（仅在显式 damageDistribution 下允许按发数倍乘，严防把多目标上限误作倍乘）
  for (const target of input.targets) {
    const missiles = dist ? missileCountFor(input.mapDraft, target.id) : 1
    if (target.kind === 'manual') {
      const note = dist && missiles > 1 ? `手动记录 ${missiles} 发` : '手动记录'
      manualOutcomes.push({ targetId: target.id, name: target.name, missiles, note })
      reportLines.push(`${target.name}（手填）${dist && missiles > 1 ? ` ×${missiles} 发` : ''}：仅记战报，不自动改档`)
      continue
    }
    if (target.kind !== 'token') continue

    const tokenKey = `${target.sceneId}:${target.tokenId}`
    const beforeDoc = input.tokenDocs[tokenKey] ?? null
    const runtimeBase: TokenRuntime = beforeDoc ? (tokenFlags(beforeDoc).runtime ?? target.runtime ?? {}) : (target.runtime ?? {})
    const hpNow = runtimeBase.hp ?? target.hp ?? null
    const hpBefore = hpNow?.value ?? 0
    const tempBefore = hpNow?.temp ?? 0
    const max = hpNow?.max ?? 0

    // 豁免系数（来自向导草稿 tokenSaves）；待判定时绝不默认失败扣血
    const saveDraft = input.mapDraft.tokenSaves[target.id] ?? null
    const savePassed = saveDraft ? (saveDraft.manualPassed ?? saveDraft.passed ?? null) : null
    const undecidedSave = !!input.card?.hasSave && !isHeal && !isAttack && savePassed === null
    const saveMult = savePassed === true && input.card?.saveSpec ? ON_SAVE_MULT[input.card.saveSpec.onSave] : 1

    let targetParts = sharedParts
    let targetMissiles = missiles
    if (undecidedSave) {
      targetMissiles = 0
    } else if (isAttack && input.report) {
      const atkParts: Array<{ total: number; type: string }> = []
      let hitCount = 0
      for (const [idxStr, tid] of Object.entries(input.attackTargetMap ?? {})) {
        if (tid !== target.id) continue
        const idx = Number(idxStr)
        const atk = input.report.attacks.find((a) => a.index === idx)
        const manual = input.manualAttackHits?.[idx]
        const hit = manual !== undefined && manual !== null ? manual : !!atk?.effectiveHit
        if (!hit) continue
        const d = input.report.damages[`damage:${idx}`]
        if (!d) continue
        hitCount++
        if (d.parts?.length) atkParts.push(...d.parts.map((p) => ({ total: p.total, type: p.type })))
        else atkParts.push({ total: d.total, type: '' })
      }
      targetParts = atkParts
      targetMissiles = hitCount > 0 ? 1 : 0
    }

    const dmg = computeTokenDamageParts(target, targetParts, isHeal || isAttack ? 1 : saveMult, targetMissiles)
    if (undecidedSave) dmg.notes.push('待手动判定豁免')
    let hpAfter = hpBefore
    let tempAfter = tempBefore
    let nextRuntime: TokenRuntime = { ...runtimeBase }
    let dirty = false

    if (input.apply && hpNow && dmg.applied > 0) {
      if (isHeal) {
        if (sharedDamage?.isTempHp) {
          tempAfter = Math.max(tempBefore, dmg.applied)
          dmg.notes.push(`获得临时生命 ${tempAfter}`)
        } else {
          hpAfter = takeHeal({ value: hpBefore, max, temp: tempBefore }, dmg.applied)
        }
      } else {
        const res = takeDamage({ value: hpBefore, max, temp: tempBefore }, dmg.applied)
        hpAfter = res.value
        tempAfter = res.temp
        if (res.absorbed > 0) dmg.notes.push(`临时生命吸收 ${res.absorbed}`)
      }
      nextRuntime = { ...nextRuntime, hp: { value: hpAfter, max, ...(tempAfter > 0 ? { temp: tempAfter } : {}) } }
      dirty = hpAfter !== hpBefore || tempAfter !== tempBefore
    }

    const edits = input.mapDraft.tokenEffects[target.id] ?? []
    const effectsAdded: string[] = []
    if (input.apply && edits.length) {
      nextRuntime = applyRuntimeEdits(nextRuntime, edits, input.statuses ?? [], makeId)
      for (const e of edits) {
        if (e.kind === 'status' && e.active) effectsAdded.push(e.statusId)
        else if (e.kind === 'effectCreate') effectsAdded.push(String((e.data as { name?: string })?.name ?? '效果'))
      }
      dirty = true
    }

    if (dirty && beforeDoc) {
      const afterDoc = withTokenFlags(beforeDoc, { runtime: nextRuntime })
      mapOps.push({
        scene: target.sceneId,
        field: 'tokens',
        id: target.tokenId,
        before: structuredClone(beforeDoc),
        after: structuredClone(afterDoc),
      })
    }

    tokenOutcomes.push({
      targetId: target.id,
      sceneId: target.sceneId,
      tokenId: target.tokenId,
      name: target.name,
      hpBefore,
      hpAfter,
      tempBefore,
      tempAfter,
      max,
      multiplier: saveMult,
      missiles,
      rawDamage: dmg.raw,
      appliedDamage: dmg.applied,
      notes: dmg.notes,
      savePassed,
      effectsAdded,
    })

    const segs: string[] = []
    if (savePassed !== null) segs.push(`豁免${savePassed ? '通过' : '失败'}`)
    if (hpAfter !== hpBefore || tempAfter !== tempBefore) {
      segs.push(`HP ${hpBefore}→${hpAfter}${tempAfter !== tempBefore ? `（临时 ${tempBefore}→${tempAfter}）` : ''}`)
    } else if (dmg.applied > 0 && !hpNow) {
      segs.push(`未设生命上限，仅记伤害 ${dmg.applied}`)
    }
    if (dmg.notes.length) segs.push(dmg.notes.join('·'))
    if (effectsAdded.length) segs.push(`效果+${effectsAdded.join('/')}`)
    if (segs.length) reportLines.push(`${target.name}（棋子）：${segs.join(' · ')}`)
  }

  // 2. 传送：移动施法者棋子（保持原样/高度/关联，仅改坐标与可选楼层）
  const tp = input.mapDraft.teleport
  if (tp && input.apply) {
    const beforeDoc = input.casterToken?.token ?? input.tokenDocs[`${tp.sceneId}:${tp.tokenId}`] ?? null
    if (beforeDoc) {
      const afterDoc: TokenDoc = {
        ...structuredClone(beforeDoc),
        x: Math.round(tp.to.x),
        y: Math.round(tp.to.y),
        ...(tp.levelId ? { level: tp.levelId } : {}),
      }
      mapOps.push({
        scene: tp.sceneId,
        field: 'tokens',
        id: tp.tokenId,
        before: structuredClone(beforeDoc),
        after: afterDoc,
      })
    }
    const dist = tp.distanceUnits !== null ? `（${Math.round(tp.distanceUnits * 10) / 10} ${tp.unitsLabel}）` : ''
    reportLines.push(`传送：${input.casterName} 已移至 (${Math.round(tp.to.x)}, ${Math.round(tp.to.y)})${dist}`)
  }

  // 3. 召唤：按 summonCastId 成批放独立棋子（绝不碰同模板野生棋子）
  const sm = input.mapDraft.summon
  if (sm && sm.positions.length && input.apply) {
    const spawned: string[] = []
    sm.positions.forEach((pos, idx) => {
      const tid = makeId()
      const name = sm.positions.length > 1 ? `${sm.tokenBaseName} ${idx + 1}` : sm.tokenBaseName
      spawned.push(name)
      const doc = newToken({
        id: tid,
        name,
        x: pos.x,
        y: pos.y,
        width: sm.tokenSize.width,
        height: sm.tokenSize.height,
        level: sm.levelId ?? undefined,
        src: sm.tokenSrc,
        disposition: sm.disposition ?? 1,
        flags: {
          ...(sm.entryRef ? { entryRef: sm.entryRef } : {}),
          ...(sm.runtime ? { runtime: sm.runtime } : {}),
        },
      })
      const withMeta = {
        ...doc,
        flags: {
          ...(doc.flags as Record<string, unknown>),
          'trpg-assistant': {
            ...((doc.flags as Record<string, unknown>)['trpg-assistant'] as Record<string, unknown>),
            summonCastId: sm.summonCastId,
            summonCasterId: input.casterId,
            summonActionName: input.itemName,
            ...(input.concentrationEffectId ? { concentrationEffectId: input.concentrationEffectId } : {}),
          },
        },
      }
      mapOps.push({
        scene: sm.sceneId,
        field: 'tokens',
        id: tid,
        before: null,
        after: withMeta,
      })
    })
    reportLines.push(`召唤（${sm.profileName || '默认方案'}）：已投放 ${spawned.join('、')}`)
  }

  // 4. 留图模板：绑定正式 concentrationEffectId（仅当用户勾选保留到图上）
  const tpl = input.mapDraft.template
  if (tpl && tpl.keepOnMap && input.apply) {
    const region = buildActionTemplateRegion(
      tpl.regionId,
      tpl.name || input.itemName,
      tpl.shape,
      {
        actionName: input.itemName,
        casterId: input.casterId,
        itemId: input.itemId,
        activityId: input.activityId,
        concentrationEffectId: input.concentrationEffectId ?? null,
        durationLabel: tpl.durationLabel,
        isEmanation: tpl.isEmanation,
      },
      {
        color: tpl.color,
        clipWalls: tpl.clipWalls,
        ...(tpl.levelId ? { levels: [tpl.levelId] } : {}),
      },
    )
    mapOps.push({
      scene: tpl.sceneId,
      field: 'regions',
      id: tpl.regionId,
      before: null,
      after: region,
    })
    reportLines.push(`留图范围：「${tpl.name || input.itemName}」${tpl.durationLabel ? `（${tpl.durationLabel}）` : ''}`)
  }

  return {
    personTargetIds,
    mapOps,
    tokenOutcomes,
    manualOutcomes,
    reportLines,
    hasMapChanges: mapOps.length > 0,
  }
}
