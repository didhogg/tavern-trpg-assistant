import { computed, watch } from 'vue'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useMapStore } from '../../stores/map'
import { hasSystemModule } from '../../rules/system-modules'
import type { Member } from '../../core/map/positions'

import type { GridSpec, Pt } from '../../core/map/grid'
import { systemNotes, type NoteInsert, type PersonLinks, type PillIcon, type RefSource } from './notes/registry'
import type { SourceFolderRule } from '../../core/map/journal'
import { systemRelations, type RelPane } from './relations/registry'
/** 体系交给笔记的那一份（UNIT 7）：插入栏按钮（检定）、[@引用] 来源（人物、库内容）、人物链接。 */
export interface SystemNotes { inserts: NoteInsert[]; blocks?: NoteInsert[]; refSources: RefSource[]; pillIcons?: PillIcon[]; sourceFolders?: SourceFolderRule[]; person: PersonLinks | null; relationPanes?: RelPane[]; bindGroup?: (tag: string) => Promise<string> }
/** 体系的地图模块（规划 §5b）：队伍成员；measure = 按该体系规则量折线（例：5e 对角线；没有 = 通用直线距离）。 */
interface Provider { family: string; shortName?:string; title?:string; ownsTag?:(tag:string)=>boolean; ownsBlock?:(data:unknown)=>boolean; load(): void; members(): Member[]; measure?(grid: GridSpec, waypoints: readonly Pt[]): Promise<number>; notes?: SystemNotes }
const providers = Object.values(import.meta.glob<Provider>('./systems/*.ts', { eager: true }))

export function mapContentSystem(tag?:string,block?:unknown){
 const p=providers.find(x=>tag?x.ownsTag?.(tag):x.ownsBlock?.(block))
 if(!p)return null
 const ws=useCampaignStore().workspace
 const ro=useMapStore().space==='campaign' && !!ws && useAppStore().svc().rules.get(ws.ruleId)?.family!==p.family
 // 设计稿 §8.6.1：同体系 = 极浅单色角标「5e」；跨体系 = 虚线浅灰只读 + 说明「属于 D&D 5e 体系，当前战役体系不参与结算，原数据保留」
 return {ro,label:p.shortName??p.family,title:ro?'属于 '+(p.title??p.family)+' 体系，当前战役体系不参与结算，原数据保留':p.title}
}

export function useMapMembers() {
  const campaign = useCampaignStore()
  const app = useAppStore()
  const map = useMapStore()
  const provider = computed(() => {
    const ws = campaign.workspace
    const family = ws && app.svc().rules.get(ws.ruleId)?.family
    return hasSystemModule(family, !!ws?.data.kernel, 'map') ? providers.find(p => p.family === family) : undefined
  })
  watch([provider, () => campaign.contextVersion], ([source]) => source?.load(), { immediate: true })
  watch(() => provider.value?.members() ?? [], rows => { map.members = rows }, { immediate: true })
  watch(provider, (p) => { map.measureRule = p?.measure ? p.measure : null }, { immediate: true })
  watch(provider, (p) => {
    const n = p?.notes
    systemNotes.inserts = n?.inserts ?? []; systemNotes.blocks = n?.blocks ?? []; systemNotes.refSources = n?.refSources ?? []
    systemNotes.pillIcons = n?.pillIcons ?? []; systemNotes.sourceFolders = n?.sourceFolders ?? []; systemNotes.person = n?.person ?? null
    systemRelations.panes = n?.relationPanes ?? []; systemRelations.bindGroup = n?.bindGroup ?? null
  }, { immediate: true })
}
