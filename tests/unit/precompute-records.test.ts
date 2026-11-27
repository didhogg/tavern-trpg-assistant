import { describe, expect, it } from 'vitest'
import { LibraryDatabase } from '../../src/library/db'
import { receiveRecords, sendRecords } from '../../src/rules/kernel/precompute-records'

describe('本机结算助手传递现有库记录', () => {
  it('跨多批保留复合键、原始文本和压缩字节，不传临时操作', async () => {
    const source = new LibraryDatabase('companion-records-source')
    const target = new LibraryDatabase('companion-records-target')
    try {
      const records = Array.from({ length: 17 }, (_, i) => ({
        source: 'en-official', path: `data/sample-${i}.json`,
        commit: 'test', text: '{"name":"观察者"}', gitSha: String(i), size: 15, savedAt: i,
      }))
      const cache = { key: 'kc:example', fingerprint: 'example', value: { z: Uint8Array.of(0, 255, 10), scope: { official: 'test' } }, savedAt: 1 }
      await source.files.bulkPut(records)
      await source.derived.put(cache)
      let parts: Blob[] = []
      await sendRecords(source, async (part) => { parts.push(part) }, () => true)
      const stream = new Blob(parts).stream()
      await receiveRecords(target, new Response(stream))
      expect(await target.files.count()).toBe(records.length)
      expect(await target.files.get([records[3].source, records[3].path])).toEqual(records[3])
      expect(await target.derived.get(cache.key)).toEqual(cache)
      parts = []
      await sendRecords(source, async (part) => { parts.push(part) }, () => true, true)
      const tables: string[] = []
      await receiveRecords(target, new Response(new Blob(parts).stream()), table => { tables.push(table) })
      expect(tables).toEqual(['derived'])
    } finally { await Promise.all([source.delete(), target.delete()]) }
  })
})
