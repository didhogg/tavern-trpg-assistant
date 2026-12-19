// 「＋ 添加」的三个入口（设计 §R2）：从电脑选文件 / 从网址 / 从资料库导入，管理页和选择器共用。
//   前两个都变成存入草稿，走统一的存入确认页（AssetSavePage → 后端 AssetTargets）；资料库先挑图（AssetImportLibPage）再进同一页。
import { markRaw } from 'vue'
import type { AssetCard } from '../../core/assets/records'
import { checkPublicUrl } from '../../core/assets/acquire'
import type { AddContext, DraftItem } from '../../core/assets/target'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { askChoice } from '../kit/choice'
import AssetImportLibPage from './AssetImportLibPage.vue'
import AssetNamePage from './AssetNamePage.vue'
import AssetSavePage from './AssetSavePage.vue'
import type { UseId } from '../../core/assets/registry/uses'

const nameOf = (f: string): string => f.replace(/\.[a-z0-9]+$/i, '').trim() || '素材'
let seq = 0

export function useAdd() {
  const modal = useModalStore()
  const toast = useToastStore()

  async function draftsFromFiles(files: readonly File[]): Promise<DraftItem[]> {
    const out: DraftItem[] = []
    for (const f of files) {
      const bytes = new Uint8Array(await f.arrayBuffer())
      const isSvg = /\.svg$/i.test(f.name) || f.type === 'image/svg+xml'
      out.push({ id: `f${++seq}`, name: nameOf(f.name), source: { kind: 'local', fileName: f.name }, file: { bytes, name: f.name, mime: f.type }, srcs: [], previewUrl: URL.createObjectURL(new Blob([bytes as BlobPart], { type: f.type || 'application/octet-stream' })), monochrome: isSvg })
    }
    return out
  }

  /** 存入确认页：单张极简态 / 多张清单态由条数决定。 */
  function openSave(items: DraftItem[], ctx: AddContext, o: { useAfter?: boolean; readOnly?: boolean; onSaved: (cards: AssetCard[]) => void }): void {
    if (!items.length) return
    modal.push({ key: 'asset-save', title: items.length === 1 ? '存到我的素材' : `存入我的素材（${items.length} 项）`, component: markRaw(AssetSavePage), variant: 'dialog', width: 640, height: 620, props: { items, ctx, ...(o.useAfter ? { useAfter: true } : {}), ...(o.readOnly ? { readOnly: true } : {}), onSaved: o.onSaved } })
  }

  async function fromFiles(files: readonly File[], ctx: AddContext, o: { useAfter?: boolean; readOnly?: boolean; onSaved: (cards: AssetCard[]) => void }): Promise<void> {
    try { openSave(await draftsFromFiles(files), ctx, o) } catch (e) { toast.error(`没能读这些文件：${e instanceof Error ? e.message : String(e)}`) }
  }
  /** 弹出系统选文件框（可多选）。 */
  function chooseFiles(ctx: AddContext, o: { useAfter?: boolean; readOnly?: boolean; onSaved: (cards: AssetCard[]) => void }): void {
    const input = document.createElement('input')
    input.type = 'file'; input.multiple = true; input.accept = 'image/*,video/*,audio/*,.svg,.pdf,.glb'
    input.onchange = () => { if (input.files?.length) void fromFiles([...input.files], ctx, o) }
    input.click()
  }
  async function fromUrl(ctx: AddContext, o: { useAfter?: boolean; readOnly?: boolean; onSaved: (cards: AssetCard[]) => void }): Promise<void> {
    const v = await askChoice<string | null>({ key: `asset-url:${Date.now()}`, title: '从网址添加', component: markRaw(AssetNamePage), props: (answer) => ({ label: '图片网址', initial: '', hint: '只收公开网址；默认同时保存一份离线副本，网址以后失效也能用。', maxlength: 2000, confirmLabel: '下一步', onAnswer: answer }) }, null)
    if (!v) return
    const ok = checkPublicUrl(v)
    if (!ok.ok) { toast.error(ok.why); return }
    const name = nameOf(decodeURIComponent(new URL(ok.url).pathname.split('/').pop() ?? ''))
    openSave([{ id: `u${++seq}`, name, source: { kind: 'online', url: ok.url }, srcs: [ok.url] }], ctx, o)
  }
  function fromLibrary(ctx: AddContext, o: { use: 'all' | UseId; useAfter?: boolean; inPicker?: boolean; onSaved: (cards: AssetCard[]) => void }): void {
    modal.push({ key: 'asset-import-lib', title: '从资料库导入', component: markRaw(AssetImportLibPage), variant: 'dialog', width: 860, height: 620, props: { use: o.use, ctx, ...(o.useAfter ? { useAfter: true } : {}), ...(o.inPicker ? { inPicker: true } : {}), onSaved: o.onSaved } })
  }
  return { draftsFromFiles, openSave, fromFiles, chooseFiles, fromUrl, fromLibrary }
}
