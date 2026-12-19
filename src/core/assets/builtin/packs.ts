// 内置图标包登记（设计 §R8 / 驾驶员 12-19）：随插件预置的素材包都登记在这里，用同一套机制进入「我的素材 › 地图图标」。
//   加一个包 = 这里加一行（加载函数 + 名字顺序 + 许可），目录、分类落位、搜索、详情「关于」自动跟上；不为某个包另写管理页。
import { loadGameIcons, GAME_ICONS_PACK, gameIconLabel } from './game-icons'
import { loadPhosphor, PHOSPHOR_PACK } from './phosphor'

export interface BuiltinPackIcon { name: string; label: string; categories: readonly string[]; tags: readonly string[] }
export interface BuiltinAuthor { name: string; url?: string; license: string }
export interface BuiltinPackData {
  icons: BuiltinPackIcon[]
  svgOf: (name: string) => string | null
  /** 单图作者（资源包有现成信息才有）；整包署名见 packs 登记的 credit。 */
  authorOf?: (name: string) => BuiltinAuthor | null
}
export interface BuiltinPackDef {
  id: string
  label: string
  /** 名字里名词在前（Phosphor：tree-palm）= head；词序自由（Game-icons：stone-tower）= any。落位时用。 */
  naming: 'head' | 'any'
  license: string
  load: () => Promise<BuiltinPackData>
}

export const BUILTIN_PACKS: readonly BuiltinPackDef[] = [
  { id: PHOSPHOR_PACK, label: 'Phosphor', naming: 'head', license: 'MIT', load: async () => {
    const c = await loadPhosphor()
    return { icons: c.icons.map((i) => ({ name: i.name, label: i.name, categories: i.categories, tags: i.tags })), svgOf: (n) => c.svgOf(n) }
  } },
  { id: GAME_ICONS_PACK, label: 'Game-icons', naming: 'any', license: 'CC BY 3.0', load: async () => {
    const c = await loadGameIcons()
    return { icons: c.names.map((n) => ({ name: n, label: gameIconLabel(n), categories: [], tags: [] })), svgOf: (n) => c.svgOf(n), authorOf: (n) => c.authorOf(n) }
  } },
]
export const builtinPackLabel = (id: string): string => BUILTIN_PACKS.find((p) => p.id === id)?.label ?? id
