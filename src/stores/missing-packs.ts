// 存档页「⚠ 缺 N 个包」的状态（P7-7 ⑤）：存档行出现时排队，界面空闲时一份一份查（结果由 core/saves/missing-packs.ts 按版本记住）。
// 存档页每次打开重来一遍：记住的直接读（很快），库或存档变过的才现查。
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useAppStore } from './app'

type SaveRef = { id: string; updatedAt: number }
const keyOf = (s: SaveRef): string => `${s.id}@${s.updatedAt}`

export const useMissingPacksStore = defineStore('missingPacks', () => {
  const app = useAppStore()
  /** 每份存档缺几个包（还没查完的没有这一项）。 */
  const counts = ref<Record<string, number>>({})
  let queue: SaveRef[] = []
  let running = false
  let gen = 0

  const idle = (): Promise<void> => new Promise((resolve) => {
    const ric = (globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback
    if (ric) ric(() => resolve(), { timeout: 800 }); else setTimeout(resolve, 30)
  })

  async function pump(): Promise<void> {
    if (running) return
    running = true
    const my = gen
    try {
      while (queue.length && my === gen) {
        const save = queue.shift()!
        await idle()
        try {
          const r = await app.svc().missingPacks.get(save)
          if (my === gen) counts.value = { ...counts.value, [keyOf(save)]: r.download.length }
        } catch (e) { console.warn('[trpg-assistant] 查存档缺包没成功（不影响读档，读档时会再查）', e) }
      }
    } finally { running = false }
    if (queue.length) void pump()
  }

  /** 存档行出现时调：排队查这一份。 */
  function want(save: SaveRef): void {
    if (keyOf(save) in counts.value || queue.some((q) => keyOf(q) === keyOf(save))) return
    queue.push({ id: save.id, updatedAt: save.updatedAt })
    void pump()
  }
  /** 存档页打开时调：重新查一遍（记住的直接读）。 */
  function reset(): void { gen++; queue = []; counts.value = {} }
  const countOf = (save: SaveRef): number | null => counts.value[keyOf(save)] ?? null

  return { counts, want, reset, countOf }
})
