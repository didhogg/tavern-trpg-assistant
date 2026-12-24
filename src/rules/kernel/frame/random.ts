// 小窗里的编号随机源按种子确定：官方 randomID 用 crypto.getRandomValues 生成新编号（例如迁移旧格式效果时），
// 换成确定序列后同一份输入每次得到同样的编号，变更计划才稳定（蓝图 §3.2 同输入同结果）。只在隔离小窗与对照环境里安装。
// 掷骰不走这里：骰点由插件喂入。
// 只有换算资料、按存档重建人要“每次一样”。用户动手的改动（加动作、加物品、升级……）要“每次都不一样”（freely）：
// 确定序列每次开门都从同一个起点开始，重开后再加东西会拿到上次加的那个号，把它盖掉（稿 §9.2 第 39 条）。

let nativeFill: ((array: ArrayBufferView) => ArrayBufferView) | null = null
let withSeedImpl: (<R>(seed: string, fn: () => Promise<R>) => Promise<R>) | null = null
/** true = 现在用浏览器原来的随机源，不走确定序列。 */
let free = false

/** 跑一段用户动手的改动：编号用浏览器原来的随机源，不会和存档里的重。半路按种子重设（换算、建新人物）的照那个种子走。 */
export async function freely<R>(fn: () => Promise<R>): Promise<R> {
  free = true
  try { return await fn() } finally { free = false }
}

/** 半路换算资料用：里面按种子重设，出来以后回到进来时的那一种。 */
export async function keepMode<R>(fn: () => Promise<R>): Promise<R> {
  const was = free
  try { return await fn() } finally { free = was }
}

/** 在按 seed 定的另一条确定序列上跑一段异步代码，跑完恢复主序列（结算命令按顺序执行，中间不插别的命令）。没装确定随机源时原样跑。 */
export function withSeed<R>(seed: string, fn: () => Promise<R>): Promise<R> {
  return withSeedImpl ? withSeedImpl(seed, fn) : fn()
}

function hash(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return h >>> 0
}

/** 安装确定随机源；返回重设种子的函数（每次启动世界前按输入重设）。 */
export function installSeededCrypto(target: { crypto: Crypto }): (seed: string) => void {
  nativeFill = target.crypto.getRandomValues.bind(target.crypto) as (array: ArrayBufferView) => ArrayBufferView
  let state = 0
  const next = (): number => {
    // mulberry32
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return (t ^ (t >>> 14)) >>> 0
  }
  const fill = <T extends ArrayBufferView | null>(array: T): T => {
    if (!array) return array
    if (free && nativeFill) return nativeFill(array) as T
    const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength)
    for (let i = 0; i < bytes.length; i += 4) {
      const value = next()
      for (let j = 0; j < 4 && i + j < bytes.length; j++) bytes[i + j] = (value >>> (8 * j)) & 0xff
    }
    return array
  }
  Object.defineProperty(target.crypto, 'getRandomValues', { value: fill, configurable: true, writable: true })
  withSeedImpl = async (seed, fn) => {
    const main = state, was = free
    state = hash(seed); free = false
    try {
      return await fn()
    } finally {
      state = main; free = was
    }
  }
  return seed => { state = hash(seed); free = false }
}

/** 新人物种子：用未替换的原生随机源生成一次；它本身不参与“同输入同结果”的确定序列。 */
export function freshSeed(): string {
  const a = new Uint32Array(4)
  if (nativeFill) nativeFill(a)
  else crypto.getRandomValues(a)
  return Array.from(a, (n) => n.toString(16).padStart(8, '0')).join('')
}
