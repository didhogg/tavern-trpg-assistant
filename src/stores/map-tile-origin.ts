// 图块的原件依据（P8-5D 返工 R3-2；纯计算在 core/map/tile-origin.ts）：本图自带（含现在一处都没用的贴图）、贴图起名、导入图块「恢复原样」。
//   依据 = 来源记录里的原件表 + 来源里作者原样的 Scene + 「这张图是这份来源放进来的」。读不到原件 / 来源重建中 / 对不上 = 如实说没有依据，不猜、不扫整库补。
import { computed, type Ref } from 'vue'
import type { MapContentService } from '../core/map/content/service'
import type { LoadedSource } from '../core/map/content/views'
import { assetHashOf } from '../core/files/asset-ref'
import { namesByHash, originalTile, ownTilesOf, type OwnTile } from '../core/map/tile-origin'
import type { SourceDoc } from '../core/map/sources/records'

type Doc = Record<string, unknown>
interface Deps { sources: Ref<SourceDoc[]>; loaded: () => ReadonlyMap<string, LoadedSource>; svc: () => MapContentService | undefined }
/** 一次查询的结果：list 是依据能证明的；why 非空 = 有来源但读不到（给界面写原因）。 */
export interface OriginAnswer<T> { list: T[]; why: string }

export function useMapTileOrigin(d: Deps) {
  /** 贴图的名字：本战役各来源原件表里按文件内容对（不按文件名猜）；对不上 = null。 */
  const names = computed(() => namesByHash(d.sources.value))
  const assetNameOf = (src: string): string | null => { const h = assetHashOf(src); return h ? names.value.get(h) ?? null : null }

  /**
   * 这张图是哪些 FVTT 来源放进来的，以及各自里面作者原样的这张场景。认的是来源用途里记着的原场景身份（use.part，导入时写下的作者场景编号）：
   *   · 写了 part：只取来源里编号 = part 的那一张（一份来源有几张场景、图块编号相同也不会串；放进地图库 / 导出地图包后场景编号换了照样对得上）；找不到 = 没有依据，不退回「取第一个」；
   *   · 没写 part（旧导入）：来源里有编号 = 这张图编号的场景才算；没有时只在来源里只有一张场景的情况下认它，两张以上分不清 = 不猜。
   */
  async function originalScenes(sceneId: string): Promise<{ list: Array<{ doc: SourceDoc; scene: Doc }>; why: string }> {
    const s0 = d.svc()
    const docs = d.sources.value.filter((x) => x.reader === 'fvtt' && !x.parent && x.uses.some((u) => u.scene === sceneId))
    if (!docs.length) return { list: [], why: '' }
    if (!s0) return { list: [], why: '来源读取还没准备好' }
    const list: Array<{ doc: SourceDoc; scene: Doc }> = []
    let why = ''
    for (const doc of docs) {
      try {
        const l0 = d.loaded().get(doc.id) ?? await s0.open(doc, d.sources.value)
        const l = await s0.withItem(l0, 'scenes')
        const all = (l.objects.get('scenes') ?? []).map((o) => o.value as Doc)
        const parts = [...new Set(doc.uses.filter((u) => u.scene === sceneId && u.as === 'data').map((u) => u.part).filter((x): x is string => !!x))]
        const hits = parts.length
          ? parts.map((p) => all.find((x) => x._id === p)).filter((x): x is Doc => !!x)
          : [all.find((x) => x._id === sceneId) ?? (all.length === 1 ? all[0] : undefined)].filter((x): x is Doc => !!x)
        for (const hit of hits) if (!list.some((x) => x.doc.id === doc.id && x.scene === hit)) list.push({ doc, scene: hit })
      } catch (e) { why = `来源「${doc.name}」读不出来：${e instanceof Error ? e.message : String(e)}` }
    }
    return { list, why }
  }

  /** 本图自带：作者原来摆在这张图里的贴图（含删光了的）；没有来源证据 = 空，不推断。 */
  async function ownTileResources(sceneId: string): Promise<OriginAnswer<OwnTile>> {
    const r = await originalScenes(sceneId)
    const seen = new Set<string>()
    const list = r.list.flatMap(({ doc, scene }) => ownTilesOf(doc, scene)).filter((x) => !seen.has(x.src) && !!seen.add(x.src))
    return { list, why: r.why }
  }

  /** 作者原来的这一件图块（贴图已换成导入后的本机地址）；对不上 = null（恢复原样的按钮不出现）。 */
  async function originalTileOf(sceneId: string, tileId: string): Promise<Doc | null> {
    const r = await originalScenes(sceneId)
    for (const { doc, scene } of r.list) { const t = originalTile(doc, scene, tileId); if (t) return t }
    return null
  }
  return { assetNameOf, ownTileResources, originalTileOf }
}
