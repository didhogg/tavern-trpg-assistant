// 条目的图片说明（P8-ASSET-1，设计 §10.1 / §10.14）：一个条目有哪些作者图、各自「是什么角色」、地址从哪来。
//   条目页的「图片」页签和素材库（存到我的素材、选择器的资料库区）读同一份结果；界面不判来源、不靠路径 / 尺寸 / 名字猜角色。
//   角色只信作者声明的：棋子图 = 作者的 hasToken / getTokenUrl；地图类 = 图块自己的 imageType（map / mapPlayer）；
//   肖像 = 来源明确标注才有——5etools 当前没有肖像标记，所以 PORTRAIT 登记表是空的，哪个来源声明了再在这里加一行；其余都是插图。
//   棋子图有三种不同的情况，必须分开说清（用户才分得清是资料没有，还是插件读失败了）：
//     none   作者没有给这条棋子图（类别没有这条规则，或条目没声明）
//     failed 作者声明有棋子图，但地址没算出来（作者程序报错 / 没给地址）——带原因
//     ok     有地址（能不能读到是下一层的事：断网、对方不允许跨站，在取图时再报）
import { hrefKey } from '../core/assets/records'
import { imageUrls, type ImageHref } from './images'

type Block = Record<string, unknown>
const record = (value: unknown): value is Block => !!value && typeof value === 'object' && !Array.isArray(value)

export type TokenInfo = { state: 'none' } | { state: 'ok'; path: string } | { state: 'failed'; reason: string }
export type ImageRole = 'token' | 'portrait' | 'art' | 'map'
/** 显示顺序（设计 §10.9：棋子图 → 肖像 → 插图；地图类单独放最后，保持现有显示、不进素材）。 */
export const ROLE_ORDER: readonly ImageRole[] = ['token', 'portrait', 'art', 'map']
export const ROLE_LABEL: Record<ImageRole, string> = { token: '棋子图', portrait: '肖像', art: '插图', map: '地图' }

/** 作者图块上能认出角色的声明（登记式：加一行就多一种，不改调用方）。 */
const BLOCK_ROLES: ReadonlyArray<{ role: ImageRole; test: (block: Block) => boolean }> = [
  { role: 'map', test: (b) => b.imageType === 'map' || b.imageType === 'mapPlayer' },
]

/** 作者有没有声明「肖像」：登记表里没有一行肖像规则 = 资料里没有任何图能确定是肖像（5etools 现在就是这样）。 */
export const portraitDeclared = (): boolean => BLOCK_ROLES.some((r) => r.role === 'portrait')

/** 条目里作者的全部图块（{type:'image'}），不论放在哪个字段：正文、背景、表格里，或条目自己的字段（卡牌的 face / back 等）；按地址、标题、署名去重。 */
export function imageBlocksOf(content: unknown): Block[] {
  const images = new Map<string, Block>()
  function visit(value: unknown): void {
    if (Array.isArray(value)) { value.forEach(visit); return }
    if (!record(value)) return
    if (value.type === 'image' && record(value.href)) {
      const key = JSON.stringify([value.href, value.title, value.credit])
      if (!images.has(key)) images.set(key, value)
      return
    }
    for (const v of Object.values(value)) visit(v)
  }
  visit(content)
  return [...images.values()]
}

export interface EntryImage {
  /** 稳定编号：角色 + 来源身份 + 作者写法，同一条条目里不重复（界面 v-for 的 key，也是「已存」判断的依据）。 */
  key: string
  role: ImageRole
  /** 作者给的写法原样（internal 相对路径 / external 网址）。 */
  href: ImageHref
  title: string
  credit: string
  /** 候选地址（按图片根的先后；外链只有它自己）。 */
  urls: string[]
}
export interface EntryImageList {
  token: TokenInfo
  images: EntryImage[]
  groups: Array<{ role: ImageRole; items: EntryImage[] }>
}

const strOf = (v: unknown): string => (typeof v === 'string' ? v : '')

/**
 * 把一个条目的图整理成「角色分组」。纯函数：token 由调用方先问作者程序（tokenInfo），本函数不碰作者程序。
 * set = 这个条目所在的数据源（取图片根用）；entry = 条目编号（hash）。
 */
export function describeEntryImages(input: { set: string; prop: string; entry: string; item: unknown; fluff?: { entries?: unknown; images?: unknown } | null; token: TokenInfo }): EntryImageList {
  const { set, prop, entry, token } = input
  const make = (role: ImageRole, href: ImageHref, title: string, credit: string): EntryImage => ({ key: `${role}|${set}|${prop}|${entry}|${hrefKey(href as never)}|${title}|${credit}`, role, href, title, credit, urls: imageUrls(set, href) })
  const images: EntryImage[] = []
  if (token.state === 'ok') {
    const href: ImageHref = /^https?:/.test(token.path) ? { type: 'external', url: token.path } : { type: 'internal', path: token.path }
    images.push(make('token', href, '', ''))
  }
  for (const block of imageBlocksOf([input.fluff?.images, input.fluff?.entries, input.item])) {
    const role = BLOCK_ROLES.find((r) => r.test(block))?.role ?? 'art'
    images.push(make(role, block.href as ImageHref, strOf(block.title), strOf(block.credit)))
  }
  const groups = ROLE_ORDER.map((role) => ({ role, items: images.filter((i) => i.role === role) })).filter((g) => g.items.length)
  return { token, images, groups }
}
