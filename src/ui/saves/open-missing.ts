// 打开补包窗（P7-7 ⑤）：人物列表 / 人物详情查当前战役；存档页查那一份存档（存档行自己在存档窗里换页）。
import { markRaw } from 'vue'
import { useCampaignStore } from '../../stores/campaign'
import { useModalStore } from '../../stores/modal'
import MissingPacksPage from './MissingPacksPage.vue'

/** 当前战役缺的包（勾选下载）。 */
export function openCurrentMissing(): void {
  const campaign = useCampaignStore()
  const ownerKey = campaign.owner?.ownerKey
  if (!ownerKey) return
  const name = campaign.currentSave?.name ?? '当前战役'
  useModalStore().open({ key: 'missing:current', title: '补下载缺的包', component: markRaw(MissingPacksPage), props: { name, ownerKey }, variant: 'dialog', width: 480, height: 520 })
}
