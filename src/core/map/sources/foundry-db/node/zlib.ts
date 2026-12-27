// 压缩过的数据块：Snappy 由数据库包自己解；另两种（带头的 zlib、不带头的 deflate）用项目里已有的 fflate 解。解不开会抛错，整个合集报读不了。只解不压。
import { inflateSync as inflateRaw, unzlibSync } from 'fflate'
import { Buffer } from './globals'
const whole = (b: Uint8Array): Buffer => Buffer.from(b.buffer as ArrayBuffer, b.byteOffset, b.byteLength)
export default { constants: { Z_DEFAULT_COMPRESSION: -1 }, inflateSync: (b: Uint8Array) => whole(unzlibSync(b)), inflateRawSync: (b: Uint8Array) => whole(inflateRaw(b)) }
