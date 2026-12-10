// 存档缺包（P7-7 ⑤，驾驶员 12-10）：存档页每份存档旁的「⚠ 缺 N 个包」。
// 结果就是读档前那份检查（kernel.ts checkSave 的 plan.download），不另算一套；
// 读一份存档要整份读出来（真机大存档十几 MB），所以按「这份存档的版本 + 当前库版本」记在本机 meta 里，两边都没变就直接用。
// 本机缓存，不进存档、不进导出。
import type { TrpgDatabase } from '../db'
import type { KernelLoadPlan } from './kernel'

export interface SaveMissing {
  /** 建议下载的包（和读档确认页同一份）。 */
  download: KernelLoadPlan['download']
}
interface Entry extends SaveMissing { version: string; library: string }

const KEY = (saveId: string) => `missing-packs:${saveId}`

export class SaveMissingPacks {
  private readonly running = new Map<string, Promise<SaveMissing>>()
  constructor(private readonly deps: {
    db: TrpgDatabase
    /** 读档前检查（只读，不动当前战役）。 */
    checkSave: (saveId: string) => Promise<{ plan: KernelLoadPlan }>
    /** 当前库版本（下载 / 卸载 / 自制改动后都会变）。 */
    libraryVersion: () => Promise<string>
  }) {}

  /** 记下的结果（存档和库都没变时）；没有 = null，要 check。 */
  async peek(save: { id: string; updatedAt: number }): Promise<SaveMissing | null> {
    const [hit, library] = await Promise.all([this.deps.db.getMeta<Entry>(KEY(save.id)), this.deps.libraryVersion()])
    return hit && hit.version === String(save.updatedAt) && hit.library === library ? { download: hit.download } : null
  }

  /** 现查一份（同一份同时只查一次），查完记下。 */
  check(save: { id: string; updatedAt: number }): Promise<SaveMissing> {
    const key = `${save.id}@${save.updatedAt}`
    let p = this.running.get(key)
    if (!p) {
      p = (async () => {
        const library = await this.deps.libraryVersion()
        const { plan } = await this.deps.checkSave(save.id)
        const download = JSON.parse(JSON.stringify(plan.download)) as KernelLoadPlan['download']
        await this.deps.db.setMeta(KEY(save.id), { version: String(save.updatedAt), library, download } satisfies Entry)
        return { download }
      })().finally(() => this.running.delete(key))
      this.running.set(key, p)
    }
    return p
  }

  /** 先看记下的，没有再查。 */
  async get(save: { id: string; updatedAt: number }): Promise<SaveMissing> {
    return (await this.peek(save)) ?? this.check(save)
  }
}
