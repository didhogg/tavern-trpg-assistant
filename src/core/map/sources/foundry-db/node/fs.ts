// 只读的内存文件系统：只有 @jsprismarine/leveldb 读库时用到的几样。写文件的一概没有，真走到就报错。
import { Buffer } from './globals'
let files: ReadonlyMap<string, Uint8Array> = new Map()
const open = new Map<number, Uint8Array>()
let next = 3
export const mount = (f: ReadonlyMap<string, Uint8Array>): void => { files = f; open.clear() }
const nameOf = (p: string): string => p.slice(p.lastIndexOf('/') + 1)
const need = (p: string): Uint8Array => { const b = files.get(nameOf(p)); if (!b) throw Object.assign(new Error(`数据库缺文件 ${nameOf(p)}`), { code: 'ENOENT' }); return b }
const held = (fd: number): Uint8Array => { const b = open.get(fd); if (!b) throw new Error('文件已经关了'); return b }
const view = (b: Uint8Array): Buffer => Buffer.from(b.buffer as ArrayBuffer, b.byteOffset, b.byteLength)
const stat = (b: Uint8Array): object => ({ size: b.byteLength, isFile: () => true, isSymbolicLink: () => false })
export default {
  constants: {},
  existsSync: (p: string) => files.has(nameOf(p)),
  readdirSync: () => [...files.keys()],
  readFileSync: (p: string, encoding?: string) => (encoding ? new TextDecoder(encoding).decode(need(p)) : view(need(p))),
  openSync: (p: string) => { open.set(++next, need(p)); return next },
  closeSync: (fd: number) => { open.delete(fd) },
  fstatSync: (fd: number) => stat(held(fd)),
  lstatSync: (p: string) => stat(need(p)),
  readSync: (fd: number, into: Uint8Array, offset: number, length: number, at: number) => { const s = held(fd).subarray(at, at + length); into.set(s, offset); return s.byteLength },
}
