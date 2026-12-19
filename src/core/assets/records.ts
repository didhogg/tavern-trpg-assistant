// 我的素材（P8-ASSET-1）：一张素材卡 = 一个来源 + 一份格式 + 若干用途（每个用途各有分类与设置）。
//   文件本身不在卡里：卡只写文件的图片表地址（trpg-asset/<哈希>.<扩展名>，asset-ref.ts），字节在 db.blobs 里按内容存一份；
//   引用收集（files/assets.ts collectAssetHashes）整行遍历认这种地址，所以 file / copy 一律写成 { src: 'trpg-asset/…' }，
//   不要写成裸哈希字段——那样引用保护认不出，文件会被当成没人用。
/** 文件引用：src 是图片表地址（trpg-asset/<哈希>.<扩展名>）；mime、size 只给界面显示用。 */
export interface AssetFileRef { src: string; mime: string; size: number }

/** 来源登记里的种类（设计 §9.3.1）。「本战役在用」不是来源，是查看范围。 */
export type AssetSourceKind = 'local' | 'online' | 'library' | 'builtin'

/** 作者图片的写法原样（entry.json 的 mediaHref）：internal 相对路径或 external 网址。 */
export type AuthorHref = string | { type?: string; path?: string; url?: string }

export type AssetSource =
  | { kind: 'local'; fileName?: string }
  | { kind: 'online'; url: string; credit?: string }
  /** 【库】作者图：只存作者给的写法 + 来源身份 + 保存当时的公开候选地址（不是唯一身份，只用来在来源失效后找回；不含凭据）。 */
  | { kind: 'library'; set: string; prop: string; entry: string; href: AuthorHref; role: string; candidates: string[]; title?: string; credit?: string; pack?: string }
  | { kind: 'builtin'; pack: string; id: string }

/** 一个用途的挂法：分类（null = 未分类）+ 这个用途的设置（取用时复制到使用处）。 */
export interface AssetUse { use: string; category: string | null; settings: Record<string, unknown> }

export interface AssetCard {
  id: string
  name: string
  source: AssetSource
  /** 格式登记里的格式名（图片、动图、视频、音频、文档、3D……）；认不出 = 'unknown'。 */
  format: string
  /** 本机原件（本地卡一定有；在线 / 资料库卡「保存为本地」后才有）。 */
  file?: AssetFileRef
  /** 在线 / 资料库图的离线副本（可清、可再取）。 */
  copy?: AssetFileRef
  uses: AssetUse[]
  /** 从 uses 派生的多值索引（按用途翻页用）；只由 AssetStore 写入时生成，界面不碰。 */
  useKeys: string[]
  createdAt: number
  updatedAt: number
  /** 在线 / 资料库图最近一次取的结果（A09）：没取过 = 没有。界面「读不到的在线素材」按它列。 */
  health?: { at: number; ok: boolean; why?: string }
  /** 最近用过（直接使用资料库 / 内置素材时不建卡，最近用过另记在 meta，见 recent.ts）。 */
  usedAt?: number
}

/** 分类：每个用途各一棵，最多两层（parent 为空 = 主分类）。 */
export interface AssetCategory {
  id: string
  use: string
  parent: string | null
  name: string
  order: number
  hidden?: boolean
  /** 体系专属分类（如 dnd5e 的生物类型）：切规则体系后不串号、不删卡。 */
  ruleId?: string
}

export const useKeysOf = (uses: readonly AssetUse[]): string[] => [...new Set(uses.map((u) => u.use))]

/** 写入前统一整理：派生索引只在这里生成，调用方传进来的 useKeys 一律作废。 */
export function normalizeCard(card: Omit<AssetCard, 'useKeys'> & { useKeys?: string[] }): AssetCard {
  return { ...card, useKeys: useKeysOf(card.uses) }
}

// ───────── 「同一张」怎么判（设计 §10.14 缺口 6） ─────────
/** 网址规范化：去首尾空白，协议和域名小写；路径、查询原样（网址不同即不同）。 */
export function normalizeUrl(url: string): string {
  const s = url.trim()
  const m = /^([a-z][a-z0-9+.-]*:\/\/)([^/?#]*)(.*)$/i.exec(s)
  return m ? `${m[1]!.toLowerCase()}${m[2]!.toLowerCase()}${m[3]}` : s
}

/** 作者 href 的稳定写法（只认路径或网址，不管字段顺序）。 */
export function hrefKey(href: AuthorHref): string {
  if (typeof href === 'string') return href.replace(/^\/+/, '')
  return href.type === 'external' || (href.url && !href.path) ? `url:${normalizeUrl(href.url ?? '')}` : (href.path ?? '').replace(/^\/+/, '')
}

/**
 * 同一张图的身份：本地 = 文件内容（哈希）；资料库 = 来源身份 + 条目编号 + 作者给的图片路径；在线 = 规范化后的网址。
 * 三类来源互不相同：资料库图和网址图即使网址碰巧一样也算不同来源。内置 = 包 + 图标编号。
 * 本地要哈希，所以调用方传 fileHash（卡里 file.src 解出来的）。
 */
export function sourceKey(source: AssetSource, fileHash?: string | null): string | null {
  switch (source.kind) {
    case 'local': return fileHash ? `local:${fileHash}` : null
    case 'online': return `online:${normalizeUrl(source.url)}`
    case 'library': return `library:${source.set}|${source.prop}|${source.entry}|${hrefKey(source.href)}`
    case 'builtin': return `builtin:${source.pack}|${source.id}`
  }
}
