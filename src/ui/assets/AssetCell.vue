<script setup lang="ts">
// 素材格 A01（设计 §10.2）：别处用素材的统一入口——地图对象详情的图标、以后的人物头像、棋子图……同一个组件。
//   三种尺寸：标准（表单行里）、紧凑（只有图，点开出菜单）、大号（页头，点开出菜单、可拖图进来）。
//   菜单按情况显示，没有的项不出现，不放灰的假按钮：更换 / 调整显示 / 看大图 / 存到我的素材 / 清除。
//   13 种状态：空、有（本地 / 在线 / 资料库 / 内置）、读取中、读不到有副本、读不到无副本、本地文件丢了、资料包已卸载、拖入合适 / 不合适、只读。
import { computed, ref } from 'vue'
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger } from 'reka-ui'
import { inject } from 'vue'
import { formatByExtension, formatOf } from '../../core/assets/registry/formats'
import { acceptCheck, useDef, type UseId } from '../../core/assets/registry/uses'
import type { PointIcon } from '../../core/map/point-icon'
import Icon from '../kit/Icon.vue'
import AssetPic from './AssetPic.vue'
import { useAssetDisplay } from './display'

const props = withDefaults(defineProps<{
  value: PointIcon | null
  use: UseId
  size?: 'std' | 'compact' | 'large'
  readOnly?: boolean
  /** 跟随配色时染成这个颜色（地图点自己的颜色）。 */
  color?: string
  /** 资料包已卸载（调用方查：图的来源还在不在）。 */
  sourceGone?: boolean
  /** 这张图已经存进我的素材了（不再给「存到我的素材…」）。 */
  saved?: boolean
  chooseLabel?: string
  /** 空格子里画什么小图标（默认 ＋；地图点用 map-pin，和原来右栏左上的样子一致）。 */
  emptyIcon?: string
  clearLabel?: string
  /** 给了 = 有图就有“调整”这一项，写这几个字（地图点：去图标那一页，不管图标从哪来）。 */
  adjustLabel?: string
  /** 这张图不是这个点自己的（来自分类 / 地图自带 / 图层默认）：只能看、能换，调整、存到素材、清除要等 5D 的正式操作。值 = 来自哪一级的说法。 */
  inheritedLabel?: string
  /** 读不到图、在画布上先画圆点时，格子里的说明（地图用）。 */
  testid?: string
}>(), { size: 'std', chooseLabel: '更换…', clearLabel: '清除' })
const emit = defineEmits<{ choose: []; adjust: []; view: []; save: []; clear: []; drop: [file: File] }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)

const def = computed(() => useDef(props.use))
const shape = computed(() => def.value?.shape ?? 'square')
const display = useAssetDisplay(() => (props.value ? { src: props.value.src, ...(props.value.copy ? { copy: props.value.copy } : {}) } : null))
const has = computed(() => !!props.value)
const kind = computed(() => props.value?.origin?.kind ?? (props.value?.src.startsWith('trpg-asset/') ? 'local' : 'online'))
const canAdjust = computed(() => has.value && !props.readOnly && !props.inheritedLabel && !!def.value?.fields.some((f) => f.kind === 'crop') && display.state.value === 'ok')
const canSave = computed(() => has.value && !props.readOnly && !props.inheritedLabel && !props.saved && !props.value?.origin?.card && (kind.value === 'local' || kind.value === 'online' || kind.value === 'library' || kind.value === 'builtin') && display.state.value !== 'file-missing')
const items = computed(() => [
  ...(props.readOnly ? [] : [{ key: 'choose', label: props.chooseLabel }]),
  ...(canAdjust.value || (props.adjustLabel && has.value && !props.readOnly) ? [{ key: 'adjust', label: props.adjustLabel ?? '调整显示…' }] : []),
  ...(has.value && display.state.value !== 'file-missing' && display.state.value !== 'unreadable' ? [{ key: 'view', label: '看大图' }] : []),
  ...(canSave.value ? [{ key: 'save', label: '存到我的素材…' }] : []),
  ...(has.value && !props.readOnly ? [{ key: 'clear', label: props.clearLabel, danger: true, sep: true }] : []),
])
const badge = computed(() => {
  if (!has.value) return ''
  if (props.sourceGone) return '资料包已卸载'
  if (props.inheritedLabel) return props.inheritedLabel
  if (display.state.value === 'offline-copy') return '离线副本'
  return kind.value === 'library' ? '资料库' : kind.value === 'builtin' ? '内置' : ''
})
const showLink = computed(() => has.value && kind.value === 'online' && !badge.value)
const stateText = computed(() => (display.state.value === 'file-missing' ? '本机找不到这个文件' : display.state.value === 'unreadable' ? '这张图读不到了' : ''))
const title = computed(() => (props.value?.origin?.label ?? '') || def.value?.label || '')
const sub = computed(() => [formatLabel.value, { local: '本地', online: '在线', library: '资料库', builtin: '内置' }[kind.value]].filter(Boolean).join(' · '))
const formatLabel = computed(() => (display.url.value ? formatOf(guessFormat(props.value?.src ?? '')).label : ''))
function guessFormat(src: string): string { const ext = /\.([a-z0-9]+)(?:$|[?#])/i.exec(src)?.[1]; return (ext && formatByExtension(ext)?.format) || 'image' }

// ── 拖图进来（只在能写时）：格式合适 = 松开就换；不合适 = 红字写原因，松开不做事
const hover = ref<'' | 'ok' | 'bad'>('')
const why = ref('')
function onOver(e: DragEvent): void {
  if (props.readOnly || !e.dataTransfer?.types.includes('Files')) return
  e.preventDefault()
  const item = e.dataTransfer.items?.[0]
  const fmt = item?.type ? (item.type.startsWith('video/') ? 'video' : item.type.startsWith('audio/') ? 'audio' : item.type === 'image/gif' ? 'animated' : item.type.startsWith('image/') ? 'image' : 'unknown') : 'image'
  const c = acceptCheck(props.use, fmt as never, (id) => formatOf(id).label)
  hover.value = c.ok ? 'ok' : 'bad'
  why.value = c.ok ? '' : c.why
}
function onDrop(e: DragEvent): void {
  const was = hover.value
  hover.value = ''
  if (props.readOnly || was === 'bad') return
  const f = e.dataTransfer?.files?.[0]
  if (f) { e.preventDefault(); emit('drop', f) }
}
function onSelect(k: string): void {
  if (k === 'choose') emit('choose'); else if (k === 'adjust') emit('adjust'); else if (k === 'view') emit('view'); else if (k === 'save') emit('save'); else if (k === 'clear') emit('clear')
}
</script>

<template>
  <div class="as-cell" :class="[`as-cell--${size}`, `as-cell--${shape}`, { 'as-cell--hover-ok': hover === 'ok', 'as-cell--hover-bad': hover === 'bad' }]" :data-testid="testid ?? 'asset-cell'" :data-state="has ? display.state.value : 'empty'" @dragover="onOver" @dragleave="hover = ''" @drop="onDrop">
    <!-- 空：虚线框 + ＋，点开选择器 -->
    <button v-if="!has" class="as-cell__box as-cell__box--empty" type="button" :disabled="readOnly" :aria-label="`添加${def?.label ?? '素材'}`" data-testid="asset-cell-add" @click="emit('choose')">
      <Icon :name="emptyIcon ?? 'plus'" :size="size === 'large' ? 24 : 16" /><span v-if="size !== 'compact'" class="as-cell__addtext">添加{{ def?.label }}</span>
    </button>
    <template v-else>
      <DropdownMenuRoot>
        <DropdownMenuTrigger class="as-cell__box" :disabled="!items.length" :aria-label="`${title}：打开菜单`" :title="badge ? `${title}\n${badge}` : title" data-testid="asset-cell-trigger">
          <span v-if="display.skeleton.value" class="as-cell__skeleton" aria-hidden="true" />
          <AssetPic v-else-if="display.url.value" :url="display.url.value" :shape="shape" :view="value?.view" :tint="value?.tint" :color="color" :src="value?.src" :alt="title" />
          <span v-else-if="display.state.value !== 'loading'" class="as-cell__gone" data-testid="asset-cell-gone"><Icon name="image" :size="size === 'compact' ? 14 : 20" /><span v-if="size !== 'compact'">{{ stateText }}</span></span>
          <Icon v-if="showLink" name="link" :size="10" class="as-cell__link" />
          <Icon v-if="items.length && size !== 'large'" name="caret-down" :size="10" class="as-cell__caret" />
        </DropdownMenuTrigger>
        <DropdownMenuPortal :to="portalTarget">
          <DropdownMenuContent class="trpg-dropdown" align="start" :side-offset="4" :collision-padding="8" data-testid="asset-cell-menu">
            <template v-for="it in items" :key="it.key">
              <DropdownMenuSeparator v-if="it.sep" class="trpg-dropdown__sep" />
              <DropdownMenuItem class="trpg-dropdown__item" :class="{ 'trpg-dropdown__item--danger': it.danger }" :data-testid="`asset-cell-${it.key}`" @select="onSelect(it.key)"><span class="trpg-dropdown__label">{{ it.label }}</span></DropdownMenuItem>
            </template>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenuRoot>
      <span v-if="size === 'std'" class="as-cell__meta">
        <strong class="as-cell__title" :title="title">{{ title }}</strong>
        <small class="as-cell__sub">{{ sub }}<template v-if="badge"> · {{ badge }}</template></small>
        <small v-if="stateText" class="as-cell__warn">{{ stateText }}</small>
      </span>
    </template>
    <small v-if="hover === 'ok'" class="as-cell__hint" role="status">松开就换成这张</small>
    <small v-else-if="hover === 'bad'" class="as-cell__hint as-cell__hint--bad" role="alert">{{ why }}</small>
  </div>
</template>
