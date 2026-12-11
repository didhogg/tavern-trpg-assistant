import { defineStore } from 'pinia'
import { computed, watch } from 'vue'
import { liveActorIds, pruneAiSettings, readAiSettings, type AiSettings } from '../ai/settings'
import { hashValue } from '../core/hash'
import { systemSpec } from '../rules/system-modules'
import { personBlocks, rosterListText, type PersonBlock } from '../ai/people-text'
import { ROSTER_CATEGORIES } from '../rules/kernel/people-roster'
import { useRosterStore } from './roster'
import { createAiDelivery } from './ai-delivery'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { useToastStore } from './toast'

/**
 * AI 开关表的状态入口（P11-1 T1）。读：当前存档里的开关表（坏项已换回默认）。
 * 写只有一个入口 write：走当前数据的统一写入（先改内存、稍后写盘），顺手清掉主人已被彻底清除的设置。
 * 批量操作（切模式、套预设、一键导入、树上批量勾）用 batch：写完弹 6 秒「撤销」提示条，撤销 = 整张表回到操作前。
 */
export const useAiStore = defineStore('ai', () => {
  const campaign = useCampaignStore()
  const toast = useToastStore()
  const app = useAppStore()
  const roster = useRosterStore()

  const read = computed(() => {
    const out = readAiSettings(campaign.workspace?.data.ai)
    if (out.problems.length) console.warn('[trpg-assistant] AI 开关表有项目读不懂，已按默认处理：', out.problems.join('、'))
    return out
  })
  const settings = computed<AiSettings>(() => read.value.settings)
  const problems = computed(() => read.value.problems)

  /** 唯一写入口。 */
  function write(update: (current: AiSettings) => AiSettings): void {
    campaign.updateData((data) => {
      const current = readAiSettings(data.ai).settings
      const next = pruneAiSettings(update(current), liveActorIds(data))
      return { ...data, ai: next }
    })
  }

  /** 批量操作：写入后给一条可撤销的提示条。 */
  function batch(label: string, update: (current: AiSettings) => AiSettings): void {
    const before = campaign.workspace?.data.ai
    write(update)
    toast.push('undo', label, () => {
      campaign.updateData((data) => {
        const rest = { ...data }
        if (before === undefined) delete rest.ai
        else rest.ai = before
        return rest
      })
    })
  }

  /** 当前战役的体系（dnd5e……）；没有战役 = null。 */
  const family = (): string | null => (campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null)

  /**
   * 人物给 AI 的文字（P11-1 T2c，驾驶员 12-11）：作者整机 GG Sheet Export 导出、按体系登记分块（ai/people-text.ts）。
   * 存档里这个人没变就用上次的（一个人一份）；一个一个排队，不并发占小窗。
   */
  const personCache = new Map<string, { fp: string; blocks: PersonBlock[] }>()
  let personQueue: Promise<unknown> = Promise.resolve()
  function personText(actorId: string): Promise<PersonBlock[]> {
    const run = personQueue.then(async () => {
      const zones = systemSpec(family())?.ai?.people
      const ownerKey = campaign.owner?.ownerKey
      if (!zones?.length || !ownerKey) throw new Error('这个规则体系的人物还不能给 AI')
      const kernel = campaign.workspace?.data.kernel as { actors?: Array<{ id?: string; adjustments?: Record<string, unknown> }> } | undefined
      const actor = kernel?.actors?.find((a) => a.id === actorId)
      if (!actor) throw new Error(`存档里没有这个人物：${actorId}`)
      const fp = hashValue(actor)
      const hit = personCache.get(actorId)
      if (hit && hit.fp === fp) return hit.blocks
      const blocks = personBlocks(await app.svc().backend.ai.person(ownerKey, actorId, zones), zones, actor.adjustments)
      personCache.set(actorId, { fp, blocks })
      return blocks
    })
    personQueue = run.then(() => undefined, () => undefined)
    return run
  }

  /** 各分类的名单块（人物列表同一份行）。 */
  function rosterLists(): PersonBlock[] {
    return ROSTER_CATEGORIES.flatMap((cat) => rosterListText(cat, roster.rows) ?? [])
  }

  /**
   * 送达（P11-1 T3）：开关表、存档、人物名单一变就（防抖后）整份重算交给酒馆；总开关关 / 没有战役 = 清掉本插件的键。
   * 插件启动时挂上酒馆事件（App.vue 启动时就建这个状态入口）。
   */
  const delivery = createAiDelivery({
    settings: () => settings.value,
    spec: () => systemSpec(family()) ?? null,
    ownerKey: () => campaign.owner?.ownerKey ?? null,
    data: () => (campaign.workspace?.data as Record<string, unknown> | undefined) ?? null,
    backend: () => app.svc().backend,
    personText,
    rosterList: (cat) => ((ROSTER_CATEGORIES as readonly string[]).includes(cat) ? rosterListText(cat as (typeof ROSTER_CATEGORIES)[number], roster.rows) : null),
  })
  delivery.attach()
  watch(() => [settings.value, campaign.owner?.ownerKey, campaign.workspace?.data, roster.rows], () => delivery.schedule(), { immediate: true })

  return { settings, problems, write, batch, personText, rosterLists, delivery }
})
