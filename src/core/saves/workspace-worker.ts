import { TrpgDatabase } from '../db'
import { RuleRegistry } from '../../rules/registry'
import { CampaignService } from './campaign'
import { parseKernel } from './kernel-parse'
import { commitKernelChanges } from './kernel-roster'
import { TrpgError } from '../errors'
import type { SaveJob, SaveReply } from './background'

const send = (result: SaveReply): void => globalThis.postMessage(result)
globalThis.onmessage = async ({ data }: MessageEvent<SaveJob & { id: number }>) => {
  const { id, dbName, ownerKey, kind } = data
  const db = new TrpgDatabase(dbName)
  const campaign = new CampaignService(db, { rules: new RuleRegistry(), now: Date.now })
  try {
    if (kind === 'save') {
      send({ id, value: (await campaign.saveCurrent(ownerKey)).changed })
    } else if (kind === 'changes') {
      await commitKernelChanges({ db, now: Date.now, parse: parseKernel }, ownerKey, data.changes, data.expectedRevision, data.compact, data.limit)
      send({ id, value: true })
    } else {
      const ws = await campaign.getWorkspace(ownerKey)
      send({ id, value: ws ? campaign.isDirty(ws) : null })
    }
  } catch (error) {
    send({ id, error: error instanceof Error ? error.message : String(error), name: error instanceof Error ? error.name : undefined, ...(error instanceof TrpgError ? { code: error.code } : {}) })
  } finally {
    db.close()
  }
}
send({ ready: true })
