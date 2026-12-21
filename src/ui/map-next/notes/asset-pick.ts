// 笔记里取图片 / 附件（P8-5E 设计 E10）：统一走素材库选择器 A02（用途「参考图」「附件」），不另开本机选文件。选好交回 Picked；附件要有本机文件（离线副本），只有网址的改成网页链接。
import { markRaw } from 'vue'
import type { Picked } from '../../../core/assets/center'
import { assetHashOf } from '../../../core/files/asset-ref'
import { useModalStore } from '../../../stores/modal'
import AssetPickerPage from '../../assets/AssetPickerPage.vue'
import AssetNamePage from '../../assets/AssetNamePage.vue'
import { askChoice } from '../../kit/choice'
import { markRaw as raw } from 'vue'
import WebLinkPage from './WebLinkPage.vue'

export function pickAsset(use: 'reference' | 'attachment', onPick: (p: Picked) => void): void {
  useModalStore().open({ key: 'asset-picker', title: use === 'reference' ? '选择图片' : '选择附件', component: markRaw(AssetPickerPage), variant: 'dialog', width: 840, height: 600, props: { use, failPrefix: use === 'reference' ? '图片没用上' : '附件没用上', onPick } })
}
/** 选好的素材 → 笔记里存的地址：本机文件优先（离线副本），其次网址。 */
export const srcOf = (p: Picked): string => p.copy ?? p.src
/** 附件药丸要的「哈希.扩展名」（只认本机文件）；没有 = null。 */
export function fileOf(p: Picked): string | null {
  const s = srcOf(p)
  return assetHashOf(s) ? s.slice('trpg-asset/'.length) : null
}
export const askText = (label: string, hint: string, initial = ''): Promise<string | null> => askChoice<string | null>({ key: `text-ask:${label}`, title: label, component: markRaw(AssetNamePage), props: (answer) => ({ label, initial, hint, maxlength: 120, confirmLabel: '插入', onAnswer: answer }) }, null)
export const askWebLink = (title = ''): Promise<{ title: string; url: string } | null> => askChoice<{ title: string; url: string } | null>({ key: 'weblink-ask', title: '网页链接', component: raw(WebLinkPage), props: (answer) => ({ title, onAnswer: answer }) }, null)
