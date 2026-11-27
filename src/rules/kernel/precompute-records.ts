// 同一份 Dexie 记录按小批搬运。MessagePack 只用于传输，库表和作者 JSON 不改。
import { encode, decodeMultiStream } from '@msgpack/msgpack'
import Dexie, { type Table } from 'dexie'
import type { LibraryDatabase } from '../../library/db'

const privateTables = ['ops', 'locks']
type RowBatch = [string, Record<string, unknown>[]]

function keyOf(table: Table, row: object): string | string[] {
  return Dexie.getByKeyPath(row, table.schema.primKey.keyPath!) as string | string[]
}

export async function sendRecords(db: LibraryDatabase, send: (chunk: Blob) => Promise<unknown>, shouldCopy: (table: string, row: Record<string, unknown>) => boolean, resultsOnly = false): Promise<void> {
  const tables = resultsOnly ? [db.derived] : db.tables.filter(table => !privateTables.includes(table.name))
  const bytes: BlobPart[] = []
  let size = 0
  const flush = async (): Promise<void> => {
    if (!size) return
    await send(new Blob(bytes, { type: 'application/octet-stream' }))
    bytes.length = 0
    size = 0
  }
  for (const table of tables) {
    let end: string | string[] | undefined
    for (;;) {
      const rows = await (end ? table.where(':id').above(end) : table.orderBy(':id')).limit(8).toArray() as RowBatch[1]
      if (!rows.length) break
      end = keyOf(table, rows.at(-1)!)
      const selected = rows.filter(row => shouldCopy(table.name, row))
      if (!selected.length) continue
      const payload = encode([table.name, selected] satisfies RowBatch, { ignoreUndefined: true })
      bytes.push(payload as unknown as BlobPart)
      size += payload.byteLength
      if (size >= 2 * 1024 * 1024) await flush()
    }
  }
  await flush()
}

export async function receiveRecords(db: LibraryDatabase, response: Response, accept?: (table: string, row: Record<string, unknown>) => void): Promise<void> {
  if (!response.body) throw new Error('结算任务没有交回资料流')
  const names = new Set(db.tables.map(table => table.name).filter(name => !privateTables.includes(name)))
  for await (const raw of decodeMultiStream<undefined>(response.body, { maxStrLength: 96 * 1024 * 1024, maxBinLength: 96 * 1024 * 1024 })) {
    if (!Array.isArray(raw) || typeof raw[0] !== 'string' || !Array.isArray(raw[1]) || !names.has(raw[0])) throw new Error('本机助手传来的库记录无效')
    const [name, rows] = raw as RowBatch
    for (const row of rows) accept?.(name, row)
    await db.table(name).bulkPut(rows)
  }
}
