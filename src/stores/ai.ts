import { defineStore } from 'pinia'
import { computed } from 'vue'
import { liveActorIds, pruneAiSettings, readAiSettings, type AiSettings } from '../ai/settings'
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

  return { settings, problems, write, batch }
})
