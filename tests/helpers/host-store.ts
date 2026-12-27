import { mkdtemp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { HostBlobStore } from '../../src/host/types'

/** 测试用的宿主专用存储：真写目录，每次读写真等几毫秒（立刻返回时，事务里等宿主接口的错不会暴露）。 */
export async function hostStore(): Promise<HostBlobStore & { keys(): Promise<string[]>; fail: { set?: boolean; delete?: boolean }; drop(): Promise<void> }> {
  const root = await mkdtemp(join(tmpdir(), 'trpg-host-'))
  const wait = (): Promise<void> => new Promise((r) => setTimeout(r, 3))
  const dir = async (o: { namespace: string; table: string }): Promise<string> => { const d = join(root, o.namespace, o.table); await mkdir(d, { recursive: true }); return d }
  const fail: { set?: boolean; delete?: boolean } = {}
  return {
    fail,
    async setBlob(o) {
      if (!o.data.size) throw new Error('空内容不收')
      await wait()
      await writeFile(join(await dir(o), o.key), new Uint8Array(await o.data.arrayBuffer()))
      if (fail.set) throw new Error('写到一半断了')
    },
    async getBlob(o) { await wait(); return new Blob([new Uint8Array(await readFile(join(await dir(o), o.key)))]) },
    async deleteBlob(o) { await wait(); if (fail.delete) throw new Error('删不掉'); await rm(join(await dir(o), o.key), { force: true }) },
    async listBlobKeys(o) { await wait(); return readdir(await dir(o)) },
    keys: async () => readdir(await dir({ namespace: 'tavern-trpg-assistant', table: 'files' })),
    drop: () => rm(root, { recursive: true, force: true }),
  }
}
