// P7-9 ①：只重解析改到的类——依赖不手写，让作者自己告诉我们。
// 作者解析一类时要别的类（职业展开职业特性、怪物套模板 / 传奇动作组、配图描述读 xxxFluff……）都经它的取数工具 DataLoader。
// 这里给 DataLoader 上所有「取」的静态方法（名字带 Cache / Get，按名字规律自动套，不列清单）套一层记账：
// 记账开着时，每次取数把第一个参数（类别或页面名）记下来，换算成作者的类别名交回。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者程序是没有类型的 JS，这里只做转调 */
import { A, init } from './author'

let recording: Set<string> | null = null
let wrapped = false

/** 作者取数方法的名字规律（缓存取数 / 按页取数）。 */
const READER = /cache|get/i

function wrapDataLoader(): void {
  if (wrapped) return
  wrapped = true
  const DL = A.DataLoader
  for (const name of Object.getOwnPropertyNames(DL)) {
    if (!READER.test(name)) continue
    const original = DL[name]
    if (typeof original !== 'function' || /^class\s/.test(Function.prototype.toString.call(original))) continue
    DL[name] = function (this: unknown, ...args: any[]) {
      if (recording && typeof args[0] === 'string') recording.add(args[0])
      return original.apply(this, args)
    }
  }
}

/**
 * 读到的名字换成作者登记的类别，并带上它所在页面登记的整家子（作者 UrlUtil.PAGE_TO_PROPS）：
 * 作者合并一页时会把同页的几类原文直接并进来，不经取数工具（例：物品页把基础物品、魔法物品变体、物品组并进物品），
 * 记账看不到，所以按作者的页面登记补全。raw_xxx 与 xxx 是同一份原文。
 */
function propsOf(name: string): string[] {
  const pages: Record<string, string[] | undefined> = A.UrlUtil.PAGE_TO_PROPS ?? {}
  const direct = pages[name] ?? [name]
  const family = direct.flatMap((p) => pages[A.DataLoader.getPropPage?.(p)] ?? [])
  return [...new Set([...direct, ...family].map((p) => p.replace(/^raw_/, '')))]
}

/** 开始记账（清掉上一次的）。 */
export async function traceStart(): Promise<void> {
  await init()
  wrapDataLoader()
  recording = new Set()
}

/** 停止记账，交回这段时间作者读过的类别名。 */
export async function traceTake(): Promise<string[]> {
  const got = recording ?? new Set<string>()
  recording = null
  return [...new Set([...got].flatMap(propsOf))].sort()
}

/** 只判断「变没变」用的快速指纹（两路 32 位 FNV + 长度）；真机 11MB 原文约 25 毫秒，sha256 要 700 毫秒。 */
function quickPrint(text: string): string {
  let a = 0x811c9dc5 | 0
  let b = 0x9747b28c | 0
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    a = Math.imul(a ^ c, 16777619)
    b = Math.imul(b ^ c, 2246822519)
  }
  return `${(a >>> 0).toString(16)}${(b >>> 0).toString(16)}:${text.length}`
}

/** 作者合并后的自制里，每一类原文的指纹（类别 → 指纹）。 */
export async function brewPropPrints(): Promise<Record<string, string>> {
  await init()
  const merged: Record<string, unknown> = (await A.BrewUtil2.pGetBrewProcessed()) ?? {}
  const out: Record<string, string> = {}
  for (const [prop, value] of Object.entries(merged)) {
    if (Array.isArray(value) && value.length) out[prop] = quickPrint(JSON.stringify(value))
  }
  return out
}
