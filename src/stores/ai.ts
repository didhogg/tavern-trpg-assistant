import { defineStore, getActivePinia } from 'pinia'
import { computed } from 'vue'
import { liveActorIds, pruneAiSettings, readAiSettings, type AiSettings } from '../ai/settings'
import { hashValue } from '../core/hash'
import { systemSpec } from '../rules/system-modules'
import type { PersonZoneText } from '../ui/person/person-ai-text'
import { getSystemPanel } from '../ui/shell/system-panels'
import { offscreenHost } from '../ui/shell/mount'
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
  const pinia = getActivePinia()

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

  /** 人物给 AI 的文字（P11-1 T2c）：体系的人物模块自己出；人物数据没变就用上次读的（一个人一份）。读的时候一个一个排队，不并发开页。 */
  const personCache = new Map<string, { fp: string; out: { name: string; zones: PersonZoneText[] } }>()
  let personQueue: Promise<unknown> = Promise.resolve()
  function personText(actorId: string): Promise<{ name: string; zones: PersonZoneText[] }> {
    const run = personQueue.then(async () => {
      const fam = family()
      const reader = getSystemPanel(fam, 'peopleText')
      const people = systemSpec(fam)?.people
      const host = offscreenHost()
      if (!reader || !people || !host || !pinia) throw new Error('这个规则体系的人物还不能给 AI')
      const kernel = campaign.workspace?.data.kernel as { actors?: Array<{ id?: string }> } | undefined
      const actor = kernel?.actors?.find((a) => a.id === actorId)
      if (!actor) throw new Error(`存档里没有这个人物：${actorId}`)
      const fp = hashValue(actor)
      const hit = personCache.get(actorId)
      if (hit && hit.fp === fp) return hit.out
      const out = await reader(pinia, host, actorId, people)
      personCache.set(actorId, { fp, out })
      return out
    })
    personQueue = run.then(() => undefined, () => undefined)
    return run
  }

  return { settings, problems, write, batch, personText }
})
