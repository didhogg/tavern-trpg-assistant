/**
 * 交给小窗（postMessage）的数据必须是普通数据：Vue 响应式代理（reactive 数组 / 对象）克隆不了，会报 DataCloneError。
 * 小窗调用的唯一出口（library/runtime/host.ts call）统一过这里，调用方不用各自记得转（之前逐处补过 records、依赖列表、怪物块）。
 * 只把数组和普通对象逐层复制（穿过代理读值）；数字、字符串、undefined、非有限数都原样保留；Date / Map / Set / 类型数组等原样交给结构化克隆。
 */
export function plainData<T>(value: T): T {
  if (Array.isArray(value)) return value.map((x) => plainData(x)) as T
  if (value !== null && typeof value === 'object') {
    const proto = Object.getPrototypeOf(value)
    if (proto === Object.prototype || proto === null) {
      return Object.fromEntries(Object.keys(value).map((k) => [k, plainData((value as Record<string, unknown>)[k])])) as T
    }
  }
  return value
}
