import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js'

/** 键排序的稳定序列化：相同内容必得到相同文本；忽略值为 undefined 的键。 */
export function stableStringify(value: unknown): string {
  // 存档里的人物和撤销记录会反复出现同一批字段名，只需给每个键做一次 JSON 转义。
  const encodedKeys = new Map<string, string>()
  const encode = (node: unknown): string => {
    if (node === null || typeof node !== 'object') return JSON.stringify(node) ?? 'null'
    if (Array.isArray(node)) return `[${node.map(encode).join(',')}]`
    const object = node as Record<string, unknown>
    let result = '{'
    let separator = ''
    for (const key of Object.keys(object).sort()) {
      const item = object[key]
      if (item === undefined) continue
      let quoted = encodedKeys.get(key)
      if (quoted === undefined) {
        quoted = JSON.stringify(key)
        encodedKeys.set(key, quoted)
      }
      result += separator + quoted + ':' + encode(item)
      separator = ','
    }
    return result + '}'
  }
  return encode(value)
}

export function sha256Hex(input: Uint8Array | string): string {
  return bytesToHex(sha256(typeof input === 'string' ? utf8ToBytes(input) : input))
}

export function hashValue(value: unknown): string {
  return sha256Hex(stableStringify(value))
}
