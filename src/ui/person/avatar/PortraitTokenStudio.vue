<script setup lang="ts">
// 头像与 Token 窗口（P8-6A §5.6）。人物页开：两个页签，Token 页存成这个人的默认棋子图（flags.tavern-trpg.token）。
// 地图上点棋子头像开：只有 Token 页，只改那一枚。存的是原图加取景参数，动图照样动。
import { computed, markRaw, ref, watch } from 'vue'
import { findPersonToken, tokenFlags, type TokenAppearance } from '../../../core/map/token-data'
import type { Picked } from '../../../core/assets/center'
import { useAppStore } from '../../../stores/app'
import { useMapStore } from '../../../stores/map'
import { DEFAULT_TOKEN_FLAG, useMapTokensStore } from '../../../stores/map-tokens'
import { useModalStore } from '../../../stores/modal'
import { usePersonStore } from '../../../stores/person'
import AssetPickerPage from '../../assets/AssetPickerPage.vue'
import { useAssetDisplay } from '../../assets/display'
import Segmented from '../../kit/Segmented.vue'
import AvatarCrop from './AvatarCrop.vue'
import AvatarLink from './AvatarLink.vue'
import { MAP_FLAG } from '../../../core/map/data'
import { ownImage, tokenLook } from '../../../core/map/token-look'
import TokenFace from '../../map-next/token/TokenFace.vue'
import { pickedLook } from '../../map-next/token/picked-look'
import { clampTokenView } from '../../../core/map/token-view'
import { IMAGE_ACCEPT, PORTRAIT_FLAG, portraitSource, readImageFile, shownAvatar } from './portrait'

const props = defineProps<{ scene?: string; id?: string; file?: File }>()
const app = useAppStore(), modal = useModalStore(), person = usePersonStore(), map = useMapStore(), tokens = useMapTokensStore()
const onToken = !!props.scene && !!props.id
const spot = computed(() => (onToken ? tokens.spot(props.scene!, props.id!) : null))
const ro = computed(() => (onToken ? map.readOnly : person.readOnly))
const tab = ref<'avatar' | 'token'>(onToken ? 'token' : 'avatar')

// ───── 头像页（沿用现成的截取框和链接页） ─────
const avatarSrc = computed(() => (onToken ? '' : shownAvatar(person.sheet?.img) ?? ''))
const source = computed(() => (onToken ? null : portraitSource(person.sheet?.flags)))
const avatar = useAssetDisplay(() => (avatarSrc.value ? { src: avatarSrc.value } : null))
const cropPage = (p: Record<string, unknown>) => ({ key: 'person-avatar-crop', title: '截取头像', component: markRaw(AvatarCrop), props: p, variant: 'dialog' as const, width: 380, height: 520 })
const crop = (p: Record<string, unknown>): void => modal.push(cropPage(p))
const library = (use: 'portrait' | 'token', onPick: (p: Picked) => void): void => modal.push({ key: 'asset-picker', title: use === 'token' ? '选择棋子图' : '选择头像', component: markRaw(AssetPickerPage), variant: 'dialog', width: 840, height: 600, props: { use, onPick, noCrop: use === 'portrait', failPrefix: '图片没用上' } })
const avatarInput = ref<HTMLInputElement | null>(null), tokenInput = ref<HTMLInputElement | null>(null)
function fileOf(e: Event): File | undefined { const input = e.target as HTMLInputElement, f = input.files?.[0]; input.value = ''; return f }
const avatarFile = (e: Event): void => { const file = fileOf(e); if (file) crop({ file }) }
const avatarLink = (): void => modal.push({ key: 'person-avatar-link', title: '贴图片链接', component: markRaw(AvatarLink), props: { src: source.value && /^https?:/i.test(source.value.src) ? source.value.src : '', next: (src: string) => modal.replace(cropPage({ src })) }, variant: 'dialog', width: 440, height: 240 })
const avatarRemove = (): void => void person.edit('移除了头像', [{ kind: 'set', path: 'img', value: null }, ...(source.value ? [{ kind: 'set' as const, path: PORTRAIT_FLAG, remove: true }] : [])])
if (props.file) crop({ file: props.file })

// ───── Token 页 ─────
const saved = computed<TokenAppearance>(() => {
  if (onToken) {
    const t = spot.value?.token
    if (!t) return {}
    const src = ownImage(t)
    return { ...(tokenFlags(t).appearance ?? {}), ...(src ? { src } : {}), width: Number(t.width ?? 1), height: Number(t.height ?? 1) }
  }
  return ((person.sheet?.flags as { 'tavern-trpg'?: { token?: TokenAppearance } } | undefined)?.['tavern-trpg']?.token) ?? {}
})
const draft = ref<TokenAppearance>({})
/** 点了「恢复默认」还没保存。 */
const restoring = ref(false)
const reset = (): void => { restoring.value = false; draft.value = structuredClone(JSON.parse(JSON.stringify(saved.value)) as TokenAppearance) }
watch(() => JSON.stringify(saved.value), reset, { immediate: true })
const name = computed(() => (onToken ? tokens.nameOf(spot.value?.token) : String(person.sheet?.name ?? '')))
/** 这枚棋子有没有框这一格：没有 = 导入原件照原图，动了形状、框色、底色、取景才写上。 */
const framedBefore = computed(() => !onToken || (restoring.value ? !!saved.value.base?.appearance : !!tokenFlags(spot.value?.token).appearance))
const touched = computed(() => [draft.value.shape, draft.value.ring, draft.value.back, draft.value.view].some((v) => v !== undefined))
/** 预览和地图同一个函数（token-look.ts）。 */
const look = computed(() => {
  const d = draft.value, t = spot.value?.token
  const personId = onToken ? tokenFlags(t).personId : person.id
  const disposition = onToken ? t?.disposition : ({ party: 1, npc: 0, enemy: -1 } as Record<string, number>)[person.row?.category ?? 'npc']
  const appearance = framedBefore.value || touched.value ? d : undefined
  return tokenLook({ name: name.value, disposition, texture: { src: d.src }, flags: { [MAP_FLAG]: { appearance } } }, onToken ? (personId ? tokens.avatarOf(personId) : null) : avatarSrc.value)
})
const view = computed(() => draft.value.view ?? { x: 0, y: 0, scale: 1 })
const size = computed(() => draft.value.width ?? 1)
const set = (patch: TokenAppearance): void => { restoring.value = false; draft.value = { ...draft.value, ...patch } }
/** 占格单独改，不算改样子。 */
const setSize = (n: number): void => { sizeTouched = true; draft.value = { ...draft.value, width: n, height: n } }
/** 占格用户亲手改过没有：没改过的，换图时跟着新图的设置走。 */
let sizeTouched = false
/** 从素材库换图：带上素材卡给这张图设过的样子。 */
async function usePicked(p: Picked): Promise<void> {
  const next = await pickedLook(p), { shape: _s, ring: _r, back: _b, view: _v, src: _old, width, height, ...rest } = draft.value
  const { width: w, height: h, ...face } = next, size = sizeTouched ? { width, height } : { width: w, height: h }
  restoring.value = false
  draft.value = { ...rest, ...face, src: p.src, ...(size.width ? { width: size.width } : {}), ...(size.height ? { height: size.height } : {}) }
}
/** 点了「恢复默认」：图上的棋子 = 放回改之前的样子（保存时生效，占格不动）；人物的默认棋子图 = 清掉。 */
function restoreDefault(): void {
  if (!onToken) { draft.value = {}; return }
  const base = saved.value.base
  if (!base) { reset(); return }
  const src = base.texture?.src, { width, height } = draft.value
  draft.value = { ...(base.appearance ?? {}), ...(typeof src === 'string' ? { src } : {}), ...(width ? { width } : {}), ...(height ? { height } : {}) }
  restoring.value = true
}
/** 图的原始大小（取景框里那张读到了才有）；限制范围要用。 */
let natural = { w: 1, h: 1 }
const measure = (e: Event): void => { const img = e.target as HTMLImageElement; if (img.naturalWidth) { natural = { w: img.naturalWidth, h: img.naturalHeight }; keep() } }
const bounded = (v: { x: number; y: number; scale: number }) => clampTokenView(v, natural, look.value.framed)
const setView = (v: { x: number; y: number; scale: number }): void => set({ view: bounded(v) })
/** 换框形、换图以后，已经越界的取景收回来。 */
function keep(): void {
  const v = draft.value.view
  if (!v) return
  const next = bounded(v)
  if (next.x !== v.x || next.y !== v.y || next.scale !== v.scale) set({ view: next })
}
watch(() => look.value.framed, keep)
const zoom = (z: number): void => setView({ ...view.value, scale: Math.round(z * 100) / 100 })
const BOX = 200
let drag: { x: number; y: number; vx: number; vy: number } | null = null
function down(e: PointerEvent): void { if (e.button !== 0) return; e.preventDefault(); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, vx: view.value.x, vy: view.value.y } }
function move(e: PointerEvent): void { if (drag) setView({ x: drag.vx + (e.clientX - drag.x) / BOX, y: drag.vy + (e.clientY - drag.y) / BOX, scale: view.value.scale }) }
const up = (): void => { drag = null }
const failed = ref(''), busy = ref(false), link = ref(''), linking = ref(false)
const useSrc = (src: string | undefined): void => { restoring.value = false; const { src: _old, view: _view, ...rest } = draft.value; draft.value = { ...rest, ...(src ? { src } : {}) } }
async function tokenFile(e: Event): Promise<void> {
  const file = fileOf(e)
  if (!file) return
  failed.value = ''
  // 动图原样存，别的压到合适大小
  try { useSrc(await app.svc().assets.store(await readImageFile(file))) } catch (err) { failed.value = err instanceof Error ? err.message : String(err) }
}
function useLink(): void {
  const url = link.value.trim()
  if (!/^https?:\/\/\S+$/i.test(url)) { failed.value = '链接要以 http 开头'; return }
  failed.value = ''; linking.value = false; useSrc(url)
}
const RINGS = [{ value: '#4f9d5d', label: '绿' }, { value: '#c9574b', label: '红' }, { value: '#c9a13b', label: '黄' }, { value: '#4a7fb5', label: '蓝' }, { value: '#e8e4da', label: '白' }]

const onMap = computed(() => (!onToken && person.id ? findPersonToken(map.wholeMap, person.id) : null))
const alsoMap = ref(false)
/** 存进去的样子：默认值不写。 */
function clean(): TokenAppearance {
  const d = draft.value, v = d.view
  return {
    ...(d.src ? { src: d.src } : {}), ...(d.shape && d.shape !== 'round' ? { shape: d.shape } : {}), ...(d.ring ? { ring: d.ring } : {}), ...(d.back ? { back: d.back } : {}),
    ...(v && (v.x || v.y || v.scale !== 1) ? { view: v } : {}), ...((d.width ?? 1) !== 1 ? { width: d.width } : {}), ...((d.height ?? 1) !== 1 ? { height: d.height } : {}),
  }
}
/** 把这份样子套到图上的一枚上：一次写入（map-tokens applyLook）。占格没改就不动（1×2 这样的导入棋子不会被改成方的）。 */
function applyTo(scene: string, id: string, look: TokenAppearance, framed: boolean): Promise<boolean> {
  const { width, height: _h, src, base: _b, ...face } = look, resized = !onToken || (width ?? 1) !== (saved.value.width ?? 1)
  return tokens.applyLook(scene, id, { ...(framed ? { face } : {}), src: src ?? '', ...(resized ? { size: width ?? 1 } : {}) })
}
async function save(): Promise<void> {
  if (busy.value || ro.value) return
  busy.value = true; failed.value = ''
  try {
    const look = clean()
    if (onToken) {
      const done = restoring.value
        ? await tokens.restoreLook(props.scene!, props.id!, size.value === (saved.value.width ?? 1) ? undefined : size.value)
        : await applyTo(props.scene!, props.id!, look, framedBefore.value || touched.value)
      if (done) modal.done()
      return
    }
    const ok = await person.edit('改了默认棋子图', [{ kind: 'set', path: DEFAULT_TOKEN_FLAG, remove: true }, ...(Object.keys(look).length ? [{ kind: 'set' as const, path: DEFAULT_TOKEN_FLAG, value: look }] : [])])
    if (!ok) { failed.value = '没存成，见上方提示'; return }
    const there = onMap.value
    if (alsoMap.value && there && !there.folded) await applyTo(there.scene, there.token._id, look, true)
    modal.done()
  } finally { busy.value = false }
}
</script>

<template>
  <div class="av-studio" data-testid="token-studio">
    <Segmented v-if="!onToken" v-model="tab" label="改哪一张" :options="[{ value: 'avatar', label: '头像' }, { value: 'token', label: 'Token' }]" />
    <div v-if="tab === 'avatar'" class="av-studio__cols" data-testid="avatar-menu">
      <div class="av-studio__portrait"><img v-if="avatar.url.value" :src="avatar.url.value" alt=""><span v-else>还没有头像</span></div>
      <div class="av-studio__side">
        <button type="button" class="trpg-btn" :disabled="ro" data-testid="avatar-upload" @click="avatarInput?.click()">上传…</button>
        <button type="button" class="trpg-btn" :disabled="ro" data-testid="avatar-library" @click="library('portrait', (p) => crop({ src: p.src }))">素材库…</button>
        <button type="button" class="trpg-btn" :disabled="ro" data-testid="avatar-link" @click="avatarLink">链接…</button>
        <button v-if="source" type="button" class="trpg-btn" :disabled="ro" data-testid="avatar-recrop" @click="crop({ src: source!.src, rect: source })">重新截取</button>
        <button v-if="avatarSrc" type="button" class="trpg-btn trpg-btn--quiet" :disabled="ro" data-testid="avatar-remove" @click="avatarRemove">移除头像</button>
        <input ref="avatarInput" type="file" :accept="IMAGE_ACCEPT" hidden data-testid="avatar-file" @change="avatarFile">
      </div>
    </div>
    <template v-else>
      <div class="av-studio__cols">
        <div class="av-studio__left">
          <div class="av-studio__stage" :style="{ width: `${BOX}px`, height: `${BOX}px` }" role="application" aria-label="取景框：拖动挪位置，滚轮缩放" data-testid="token-studio-stage" @load.capture="measure" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @wheel.prevent="zoom(view.scale * Math.exp(-$event.deltaY * 0.0015))">
            <TokenFace class="av-studio__face" big :look="look" />
          </div>
          <div class="av-studio__zoom">
            <button type="button" class="trpg-icon-btn" aria-label="缩小" @click="zoom(view.scale / 1.2)">−</button>
            <input type="range" min="0.5" max="4" step="0.05" aria-label="缩放" :value="view.scale" @input="zoom(Number(($event.target as HTMLInputElement).value))">
            <button type="button" class="trpg-icon-btn" aria-label="放大" @click="zoom(view.scale * 1.2)">+</button>
            <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" @click="set({ view: { x: 0, y: 0, scale: 1 } })">重置</button>
          </div>
        </div>
        <div class="av-studio__side">
          <button v-if="!onToken" type="button" class="trpg-btn trpg-btn--small" data-testid="token-studio-avatar" @click="useSrc(undefined)">沿用当前头像</button>
          <div class="av-studio__row">
            <button type="button" class="trpg-btn trpg-btn--small" :disabled="ro" data-testid="token-studio-upload" @click="tokenInput?.click()">上传…</button>
            <button type="button" class="trpg-btn trpg-btn--small" :disabled="ro" data-testid="token-studio-library" @click="library('token', (p) => void usePicked(p))">素材库…</button>
            <button type="button" class="trpg-btn trpg-btn--small" :disabled="ro" data-testid="token-studio-link" @click="linking = !linking">链接…</button>
          </div>
          <form v-if="linking" class="av-studio__row" @submit.prevent="useLink"><input v-model="link" class="trpg-input" type="url" aria-label="图片链接" placeholder="https://" data-testid="token-studio-url"><button type="submit" class="trpg-btn trpg-btn--small">用</button></form>
          <div class="av-studio__row">形状<Segmented :model-value="look.shape" label="形状" :options="[{ value: 'round', label: '圆' }, { value: 'square', label: '方' }, { value: 'none', label: '无框' }]" @update:model-value="set({ shape: $event as 'round' })" /></div>
          <label class="av-studio__row">框色<select class="trpg-input" :value="draft.ring ?? ''" data-testid="token-studio-ring" @change="set({ ring: ($event.target as HTMLSelectElement).value || null })"><option value="">按阵营</option><option v-for="c in RINGS" :key="c.value" :value="c.value">{{ c.label }}</option></select></label>
          <div class="av-studio__row">底色<Segmented :model-value="draft.back ? 'solid' : 'clear'" label="底色" :options="[{ value: 'clear', label: '透明' }, { value: 'solid', label: '纯色' }]" @update:model-value="set({ back: $event === 'solid' ? '#3f3a36' : null })" /><input v-if="draft.back" type="color" :value="draft.back" aria-label="底色颜色" @input="set({ back: ($event.target as HTMLInputElement).value })"></div>
          <label class="av-studio__row">占格<select class="trpg-input" :value="size" data-testid="token-studio-size" @change="setSize(Number(($event.target as HTMLSelectElement).value))"><option v-for="n in [0.5, 1, 2, 3, 4]" :key="n" :value="n">{{ n }} × {{ n }}</option></select></label>
          <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" data-testid="token-studio-restore" @click="restoreDefault">恢复默认</button>
          <input ref="tokenInput" type="file" :accept="IMAGE_ACCEPT" hidden data-testid="token-studio-file" @change="tokenFile">
        </div>
      </div>
      <p v-if="failed" role="alert">{{ failed }}</p>
      <footer class="av-studio__foot">
        <label v-if="onMap" class="av-studio__also"><input v-model="alsoMap" type="checkbox" data-testid="token-studio-also">图上的棋子也换</label>
        <button type="button" class="trpg-btn trpg-btn--quiet" @click="modal.done()">取消</button>
        <button type="button" class="trpg-btn trpg-btn--primary" :disabled="ro || busy" data-testid="token-studio-save" @click="save">保存</button>
      </footer>
    </template>
  </div>
</template>
