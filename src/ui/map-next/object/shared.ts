// 六种东西的说明里一样的几行：一次改动怎么说、所在、秘密。
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import type { MenuItem } from '../../kit/MoreMenu.vue'
import { openPlace, type From } from '../notes/open-target'
import { RO_EDIT } from '../texts'
import { useMapTools } from '../tools'
import type { DetailRow } from './object-model'

export const why = (e: unknown): string => (e instanceof Error ? e.message : String(e))
export function useShared(from: () => From) {
  const map = useMapStore(), tools = useMapTools(), toast = useToastStore()
  /** 画图时工具条上有 ↶，不弹提示条。 */
  const said = (text: string, mark: ReturnType<typeof map.undoMark>): void => { if (tools.active !== 'draw') map.undoToast(text, mark) }
  /** 一次改动：成了给撤销，没成交回一句话。 */
  async function change(text: string, run: () => unknown): Promise<string | undefined> {
    try { const mark = map.undoMark(); await run(); said(text, mark); return undefined } catch (e) { return `没存上：${why(e)}` }
  }
  const tell = (p: Promise<string | undefined>): void => { void p.then((bad) => { if (bad) toast.push('error', bad) }) }
  /** 所在：地图 › 大的区域 › 小的区域，每个名字能点。 */
  function where(scene: string, areas: ReadonlyArray<{ key: string; name: string }>): DetailRow {
    const s = map.scenes.find((x) => x._id === scene)
    return { key: 'where', label: '所在', value: '', sep: ' › ', parts: [...(s ? [{ text: s.name, go: () => openPlace({ kind: 'scene', scene }, from()) }] : []), ...areas.map((a) => ({ text: a.name, go: () => openPlace({ kind: 'feature', layer: a.key.slice(0, a.key.indexOf('/')), feature: a.key.slice(a.key.indexOf('/') + 1) }, from()) }))] }
  }
  /** 只读窗口：改动的项灰着写原因。 */
  const off = (): Partial<MenuItem> => (map.readOnly ? { disabled: true, reason: RO_EDIT } : {})
  return { map, tools, toast, said, change, tell, where, off }
}
