// 地图内容「待读取 / 读取中 / 读取失败 / 缺原件」（设计 §13B）：原件在、读出来的内容（解析缓存）还没有 = 待读取，内容没有丢、不用重新导入。
//   五种状态只在这里判断，画布轻条（MapNotices）、左栏 [!]（MapFeatureList）、文件与数据「需要处理」共用同一份，文案不混用。
//   读取一律由用户主动点（绝不自动重建）；只读窗口不能读取（按钮灰禁，状态照常显示）。
import { computed, reactive } from 'vue'
import { useMapStore } from '../../stores/map'

const run = reactive({ busy: false, done: 0, total: 0, failed: '' })
/** 缺原件：读取器报「原件不在这个存档里」一类（不是缓存没有）。 */
const isMissing = (message: string): boolean => /原件|找不到.*文件|缺.*文件|不在这个存档/.test(message)

export function useRebuild() {
  const map = useMapStore()
  /** 这张图用到的、读取出了问题的来源（编号 + 原因 + 是不是只是缓存不在）。 */
  const entries = computed(() => {
    const sc = map.current?._id
    if (!sc) return [] as Array<{ id: string; message: string; needsBuild: boolean }>
    return [...map.sourceErrors.entries()].filter(([id]) => map.mapSources.some((s) => s.id === id && s.uses.some((u) => u.scene === sc))).map(([id, e]) => ({ id, ...e }))
  })
  const pending = computed(() => entries.value.filter((e) => e.needsBuild))
  const missing = computed(() => entries.value.filter((e) => !e.needsBuild && isMissing(e.message)))
  const errored = computed(() => entries.value.filter((e) => !e.needsBuild && !isMissing(e.message)))
  const readOnlyWhy = '只读窗口不能读取数据，请在主窗口操作'
  /** 读取这几份（顺序读，进度 done / total）；失败的原因留在 failed，成功的从列表里消失。 */
  async function go(ids: readonly string[]): Promise<void> {
    if (run.busy || map.readOnly || !ids.length) return
    run.busy = true; run.failed = ''; run.done = 0; run.total = ids.length
    try { for (const id of ids) { await map.rebuildSource(id); run.done += 1 } } catch (e) { run.failed = e instanceof Error ? e.message : String(e) } finally { run.busy = false }
  }
  return { run, pending, missing, errored, go, readOnlyWhy, isMissing }
}
