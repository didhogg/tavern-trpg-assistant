// 数据库包直接用的 Buffer 和 process：打包时按名字接到这里（esbuild inject），不挂到全局上。
//   项目里的 buffer 5.7.1 没有 64 位整数的读写，补在这个线程自己打进来的那一份上。
import { Buffer } from 'buffer/'
const at = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength)
Object.assign(Buffer.prototype, {
  readBigUInt64LE(this: Uint8Array, offset = 0) { return at(this).getBigUint64(offset, true) },
  writeBigUInt64LE(this: Uint8Array, value: bigint, offset = 0) { at(this).setBigUint64(offset, value, true); return offset + 8 },
})
export { Buffer }
export const process = { platform: 'browser', pid: 0, execArgv: [] as string[], execPath: '' }
