// 一个素材现在怎么显示（A01 / A15 共用）：把「本机文件 / 公开网址 / 离线副本」翻成能给 <img> 的地址和当前状态。
//   本机文件（trpg-asset）从图片表取；网址有离线副本就直接用副本（不为每次显示联网），后台试一次网址，通了没通决定角标；
//   没有副本就试网址；读不到写清是「这张图读不到了」还是「本机找不到这个文件」。读取超过 300ms 才显示骨架（设计 §9.6）。
import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'
import { assetHashOf, parsePackSrc } from '../../core/files/asset-ref'
import { useAppStore } from '../../stores/app'

export type DisplayState = 'empty' | 'loading' | 'ok' | 'offline-copy' | 'unreadable' | 'file-missing'
export interface Displayable { src: string; copy?: string }

const reach = new Map<string, Promise<boolean>>()
/** 网址的图现在读得到吗（同一个地址一次页面里只试一次）。 */
function reachable(url: string): Promise<boolean> {
  let hit = reach.get(url)
  if (!hit) {
    hit = new Promise<boolean>((resolve) => {
      const img = new Image()
      const timer = setTimeout(() => resolve(false), 12_000)
      img.onload = () => { clearTimeout(timer); resolve(true) }
      img.onerror = () => { clearTimeout(timer); resolve(false) }
      img.src = url
    })
    reach.set(url, hit)
  }
  return hit
}
/** 测试 / 重新获取时清掉记住的结果。 */
export const forgetReach = (url?: string): void => { if (url) reach.delete(url); else reach.clear() }

export function useAssetDisplay(value: MaybeRefOrGetter<Displayable | null | undefined>): { url: Ref<string | null>; state: Ref<DisplayState>; why: Ref<string>; skeleton: Ref<boolean> } {
  const app = useAppStore()
  const url = ref<string | null>(null)
  const state = ref<DisplayState>('empty')
  const why = ref('')
  const skeleton = ref(false)
  let token = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  async function resolve(v: Displayable | null | undefined): Promise<void> {
    const mine = ++token
    clearTimeout(timer); skeleton.value = false
    if (!v) { url.value = null; state.value = 'empty'; why.value = ''; return }
    state.value = 'loading'
    timer = setTimeout(() => { if (mine === token) skeleton.value = true }, 300)
    const set = (u: string | null, s: DisplayState, w = ''): void => { if (mine !== token) return; clearTimeout(timer); skeleton.value = false; url.value = u; state.value = s; why.value = w }
    const assets = app.svc().assets
    try {
      if (assetHashOf(v.src) || parsePackSrc(v.src)) {
        const u = await assets.url(v.src)
        set(u, u ? 'ok' : 'file-missing', u ? '' : '本机找不到这个文件')
        return
      }
      if (v.copy) {
        const copy = await assets.url(v.copy)
        if (copy) {
          set(copy, 'ok')
          void reachable(v.src).then((up) => { if (mine === token && !up) state.value = 'offline-copy' })
          return
        }
      }
      const up = await reachable(v.src)
      set(up ? v.src : null, up ? 'ok' : 'unreadable', up ? '' : '这张图读不到了')
    } catch (e) { set(null, 'unreadable', e instanceof Error ? e.message : String(e)) }
  }
  watch(() => { const v = toValue(value); return v ? `${v.src}|${v.copy ?? ''}` : '' }, () => void resolve(toValue(value)), { immediate: true })
  onScopeDispose(() => { token++; clearTimeout(timer) })
  return { url, state, why, skeleton }
}
