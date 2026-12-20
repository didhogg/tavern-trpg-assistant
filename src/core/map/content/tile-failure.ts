// 在线瓦片读不到时，说清是哪一种（P8-5B1，执行规划 §4.2 在线瓦片反例）：限流、断网、连不上或跨站被拦、局部缺块（服务在这一片没有图）、别的错误。
//   原因文字来自 content/net.ts fetchBytes 的报错（限流 = HTTP 429、断网 = 浏览器自己说没联网、连不上 / 跨站 = fetch 本身抛错、HTTP 404 / 410 = 这一块不存在）；
//   连不上和跨站被拦浏览器给的是同一种错误，分不出来就如实写「连不上或被拦」，不猜。
export type TileFailure = 'limited' | 'offline' | 'blocked' | 'absent' | 'other'

export function classifyTileFailure(reason: string): TileFailure {
  if (/HTTP 429|限流/.test(reason)) return 'limited'
  if (/没联网/.test(reason)) return 'offline'
  if (/HTTP (404|410)\b|没有这一块/.test(reason)) return 'absent'
  if (/连不上|跨站/.test(reason)) return 'blocked'
  return 'other'
}

export type FailureCounts = Partial<Record<TileFailure, number>>

/**
 * 一句话提示（没有要说的 = null）。shown = 已画出的块数。
 *   absent（404）：服务在这一片本来就没有图，和别的原因分开说，不算故障；其余原因各自一句，读不到的块数不到 3 块不吵。
 */
export function tileFailureNote(c: FailureCounts, shown: number): string | null {
  const n = (k: TileFailure): number => c[k] ?? 0
  const parts: string[] = []
  if (n('limited') >= 1) parts.push(`对方在限流（${n('limited')} 块被拒，HTTP 429）：已画出的部分照常可用，过一会儿会自动重试`)
  if (n('offline') >= 1) parts.push(`这台设备现在没联网（${n('offline')} 块读不到）：已缓存的部分照常可用，联网后会自动重试`)
  if (n('blocked') >= 3) parts.push(shown > 0 ? `有 ${n('blocked')} 块连不上，或被对方的跨站限制拦住（浏览器没法区分）：其余照常显示` : `这个服务连不上，或不允许本插件跨站读取（浏览器没法区分）：地址、网络和服务的跨站设置都值得查一下`)
  if (n('absent') >= 3) parts.push(`服务在这一片没有图（${n('absent')} 块不存在）：不是故障，其余照常显示`)
  if (n('other') >= 3) parts.push(`有 ${n('other')} 块读不到，原因不明：已画出的部分照常可用`)
  return parts.length ? parts.join('；') + '。' : null
}
