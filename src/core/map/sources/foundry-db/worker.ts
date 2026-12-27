// 读新版 Foundry 合集（LevelDB）的后台线程（单元 3 · A）。只在遇到新库时起，读完就关。
//   数据库的解码全部交 @jsprismarine/leveldb（MIT）。它要的 fs、path、zlib 等由 ./node/ 里的替身给，只在这个线程自己的包里换（tools/foundry-db-bundle.mjs）。
//   文件先整份读进内存，替身的 fs 只有读，没有写：不碰用户的目录。
import { Database } from '@jsprismarine/leveldb'
import { mount } from './node/fs'

export type LevelReply = { ready: true } | { rows: Array<[string, string]> } | { warn: string } | { done: true } | { err: string }
const BATCH = 4_000_000
const post = (m: LevelReply): void => { (self as unknown as { postMessage: (m: LevelReply) => void }).postMessage(m) }
const text = new TextDecoder('utf-8', { fatal: true })

async function read(files: ReadonlyArray<readonly [string, Blob]>): Promise<void> {
  mount(new Map(await Promise.all(files.map(async ([n, b]) => [n, new Uint8Array(await b.arrayBuffer())] as const))))
  const db = await Database.open('/db', { readOnly: true, createIfMissing: false, onCorruption: (c) => post({ warn: `${c.file} 有 ${c.bytes} 字节读不出来：${c.reason}` }) })
  try {
    let rows: Array<[string, string]> = [], size = 0
    for (const [k, v] of db.entries()) {
      const row: [string, string] = [text.decode(k), text.decode(v)]
      rows.push(row); size += row[1].length
      if (size > BATCH) { post({ rows }); rows = []; size = 0 }
    }
    post({ rows })
  } finally { await db.close() }
  post({ done: true })
}
self.onmessage = (e: MessageEvent<{ files: Array<[string, Blob]> }>): void => { read(e.data.files).catch((x: unknown) => post({ err: x instanceof Error ? x.message : String(x) })) }
post({ ready: true })
