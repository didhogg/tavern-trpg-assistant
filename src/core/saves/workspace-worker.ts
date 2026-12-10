import { TrpgDatabase } from '../db'
import { RuleRegistry } from '../../rules/registry'
import { CampaignService } from './campaign'
import { parseKernel } from './kernel-parse'
import { commitKernelChanges } from './kernel-roster'
import { TrpgError } from '../errors'
import type { SaveJob, SaveReply } from './background'
import { migrateAssets } from '../files/asset-migrate'

// 这个后台线程只处理创建它的数据库；复用连接和服务，IndexedDB 仍控制各次事务的顺序。
const databases = new Map<string, { db: TrpgDatabase; campaign: CampaignService }>()
const database = (name: string) => {
  let connection = databases.get(name)
  if (!connection) {
    const db = new TrpgDatabase(name)
    connection = { db, campaign: new CampaignService(db, { rules: new RuleRegistry(), now: Date.now }) }
    databases.set(name, connection)
  }
  return connection
}

const send = (result: SaveReply): void => globalThis.postMessage(result)
globalThis.onmessage = async ({ data }: MessageEvent<SaveJob & { id: number }>) => {
  const { id, dbName, ownerKey, kind } = data
  const { db, campaign } = database(dbName)
  try {
    if (kind === 'save') {
      send({ id, value: (await campaign.saveCurrent(ownerKey)).changed })
    } else if (kind === 'assets') {
      send({ id, value: (await migrateAssets(db, data.scope, Date.now)) > 0 })
    } else if (kind === 'changes') {
      await commitKernelChanges({ db, now: Date.now, parse: parseKernel }, ownerKey, data.changes, data.expectedRevision, data.compact, data.limit)
      send({ id, value: true })
    } else {
      const ws = await campaign.getWorkspace(ownerKey)
      send({ id, value: ws ? campaign.isDirty(ws) : null })
    }
  } catch (error) {
    send({ id, error: error instanceof Error ? error.message : String(error), name: error instanceof Error ? error.name : undefined, ...(error instanceof TrpgError ? { code: error.code } : {}) })
  }
}
send({ ready: true })
