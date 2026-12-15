// 库里一张地图的身份（P8-2 首验退回问题二）：目录、作者导入的筛选、落地场景记的身份、用途反查都只用这一个函数算，不各算各的。
//   作者给了编号（id）= 编号；没给（例：玩家版常没有）= 「href:图片路径」（作者数据里这张图稳定的那个引用），
//   不拿数组顺序、标题或样本名冒充编号，几张没编号的图也不会都成了 null 互相串。作者原来的编号另外照原样保留（可能是 null）。
//   纯函数，库一侧和结算小窗（作者 Plutonium）一侧共用。

/** 作者图片引用里的路径（internal 的 path / external 的 url；直接给字符串的原样）。 */
export function hrefPathOf(h: unknown): string | null {
  if (typeof h === 'string') return h || null
  if (!h || typeof h !== 'object') return null
  const o = h as { path?: unknown; url?: unknown }
  return typeof o.path === 'string' && o.path ? o.path : typeof o.url === 'string' && o.url ? o.url : null
}

/** 一张作者地图（目录里的图片条目 / 作者导入时的地图条目 / mapParent 指向）在插件里的身份；什么都没有 = null（认不出，不猜）。 */
export function authorMapKey(img: { id?: unknown; href?: unknown } | null | undefined): string | null {
  if (!img) return null
  if (typeof img.id === 'string' && img.id) return img.id
  const p = hrefPathOf(img.href)
  return p ? `href:${p}` : null
}

/** 一张场景记着的库地图标记（flags['trpg-assistant'].libraryMap）是不是这张图：主图看 map，并进来的玩家版看 players（同一身份，资料和本子也要对上）。 */
export function libraryFlagHas(flag: unknown, ref: { set: string; prop: string; corpus: string; map: string }, opts: { players?: boolean } = {}): 'map' | 'player' | null {
  if (!flag || typeof flag !== 'object') return null
  const m = flag as { set?: unknown; prop?: unknown; corpus?: unknown; map?: unknown; players?: unknown }
  if (m.set !== ref.set || m.prop !== ref.prop || String(m.corpus ?? '').toLowerCase() !== ref.corpus.toLowerCase()) return null
  if (m.map === ref.map) return 'map'
  if (opts.players !== false && Array.isArray(m.players) && m.players.some((p) => !!p && typeof p === 'object' && (p as { map?: unknown }).map === ref.map)) return 'player'
  return null
}
