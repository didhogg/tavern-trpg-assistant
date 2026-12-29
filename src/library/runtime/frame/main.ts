// 小窗里在作者脚本之后运行：① 向插件报告作者程序是否就绪；② 接插件的指令，转调作者函数（commands.ts）。
import { CHANNEL, FRAME_PARAM, type FrameCall, type FrameReady, type FrameResult } from '../protocol'
import { COMMANDS } from './commands'

const AUTHOR_GLOBALS = ['DataLoader', 'DataUtil', 'BrewUtil2', 'PrereleaseUtil', 'ExcludeUtil', 'StorageUtil', 'Renderer', 'Omnidexer', 'UrlUtil', 'Hist', 'Parser', 'SourceUtil']

const g = globalThis as Record<string, unknown>
const frameToken = new URLSearchParams(location.search).get(FRAME_PARAM) ?? ''

/** 第一处传不过去的东西在哪。 */
function uncloneable(v: unknown, path = '', seen = new Set<unknown>()): string | null {
  if (typeof v === 'function' || typeof v === 'symbol') return `${path} 是 ${typeof v}`
  if (!v || typeof v !== 'object' || seen.has(v)) return null
  seen.add(v)
  for (const [k, x] of v instanceof Map || v instanceof Set ? [...v.entries()] as Array<[unknown, unknown]> : Object.entries(v)) { const hit = uncloneable(x, `${path}.${String(k)}`, seen); if (hit) return hit }
  try { structuredClone(v) } catch { return `${path} 是 ${Object.prototype.toString.call(v)}` }
  return null
}

addEventListener('message', (event) => {
  const d = event.data as FrameCall | null
  if (event.source !== parent || !d || d.channel !== CHANNEL || d.type !== 'call') return
  const send = (body: Omit<FrameResult, 'channel' | 'type' | 'id' | 'frame'>): void => parent.postMessage({ channel: CHANNEL, type: 'result', frame: frameToken, id: d.id, ...body } satisfies FrameResult, location.origin)
  // 结果里有传不过去的东西：如实回一个错，不然那一头永远等不到
  const reply = (body: Parameters<typeof send>[0]): void => { try { send(body) } catch (e) { send({ ok: false, error: `${d.fn} 的结果传不回来（${uncloneable(body) ?? String(e)}）` }) } }
  const fn = (COMMANDS as Record<string, (...args: unknown[]) => Promise<unknown>>)[d.fn]
  if (!fn) {
    reply({ ok: false, error: `小窗没有这个指令：${d.fn}` })
    return
  }
  fn(...d.args).then(
    (value) => reply({ ok: true, value }),
    (error: unknown) => reply({ ok: false, error: error instanceof Error ? error.stack ?? error.message : String(error) }),
  )
})

const codeSet = new URL('.', location.href).pathname.split('/').filter(Boolean).at(-1) ?? ''
const message: FrameReady = {
  channel: CHANNEL,
  type: 'ready',
  frame: frameToken,
  codeSet,
  authorVersion: typeof g.VERSION_NUMBER === 'string' ? g.VERSION_NUMBER : null,
  present: Object.fromEntries(AUTHOR_GLOBALS.map((name) => [name, typeof g[name] !== 'undefined'])),
  errors: [...((g.__trpgFrameErrors as string[] | undefined) ?? [])],
}
parent.postMessage(message, location.origin)
