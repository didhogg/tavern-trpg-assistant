/**
 * 给 AI 的文字跨刷新留着（P11-1 统一优化，驾驶员 12-11 批）：存进【库】数据库已有的派生结果表（derived，键 + 指纹 + 值），
 * 不另建表。键一律 ai: 开头；指纹 = 插件版本 + 调用方给的指纹（资料 = 库版本戳，人物 = 存档里这个人 + 库版本戳）。
 * 指纹对不上当没有；读写失败只记一条警告、当没有，照常现算（缓存坏了不能让 AI 什么都看不到）。
 */
export interface AiPersistRow { key: string; fingerprint: string; value: unknown; savedAt: number }
export interface AiPersistTable {
  bulkGet: (keys: string[]) => Promise<Array<AiPersistRow | undefined>>
  bulkPut: (rows: AiPersistRow[]) => Promise<unknown>
}

export const AI_PERSIST_PREFIX = 'ai:'

export class AiPersist {
  constructor(private readonly table: AiPersistTable, private readonly version: string, private readonly now: () => number = Date.now) {}

  private fp(fingerprint: string): string { return JSON.stringify([this.version, fingerprint]) }

  /** 指纹对得上的那些（键 → 值）。 */
  async getMany(keys: string[], fingerprint: string): Promise<Map<string, unknown>> {
    const out = new Map<string, unknown>()
    if (!keys.length) return out
    try {
      const want = this.fp(fingerprint)
      const rows = await this.table.bulkGet(keys)
      rows.forEach((row, i) => { if (row && row.fingerprint === want) out.set(keys[i], row.value) })
    } catch (e) {
      console.warn('[trpg-assistant] 给 AI 的文字缓存读不出来，照常现算', e)
    }
    return out
  }

  /** 存一批（不等写完；写失败只警告）。 */
  putMany(rows: Array<{ key: string; value: unknown }>, fingerprint: string): void {
    if (!rows.length) return
    const fp = this.fp(fingerprint)
    const savedAt = this.now()
    void this.table.bulkPut(rows.map((r) => ({ key: r.key, fingerprint: fp, value: r.value, savedAt })))
      .catch((e: unknown) => console.warn('[trpg-assistant] 给 AI 的文字缓存没存上（下次刷新会现算）', e))
  }
}
