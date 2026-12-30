<script setup lang="ts">
import { inject, ref, useAttrs } from 'vue'
import { DropdownMenuContent, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui'
import Icon from './Icon.vue'
import MenuBody from './MenuBody.vue'
import { hush } from './hush-keys'

export interface MenuItem {
  key: string
  label: string
  danger?: boolean
  disabled?: boolean
  /** 不可用时的原因，作为提示文字显示在菜单项里。 */
  reason?: string
  /** 菜单项前面的单色图标（icons.ts 名字）。 */
  icon?: string
  /** 能点的项右侧的浅灰小字（例：「待开放」）；悬停看 hint。 */
  tag?: string
  hint?: string
  /** 右边写的快捷键（F2、Delete）。 */
  keys?: string
  /** 一行说明，不能点（菜单最底下那种小字）。 */
  plain?: boolean
  /** 打勾的开关项：true = 勾着，false = 没勾；不给 = 普通项。 */
  checked?: boolean
  /** 这一项前面画一条分隔线（分组）。 */
  sep?: boolean
  /** 选了以后接着打字：树的菜单关好、焦点放下以后才动手。 */
  typing?: boolean
  /** 二级菜单（「整理层级位置 ▸」那种）：给了就是一组子项，选子项时交回子项的 key。 */
  children?: MenuItem[]
}

defineOptions({ inheritAttrs: false })
const attrs = useAttrs()
/** text：触发按钮写字（「换一种写法 ▾」）；不给就是 ⋯ 图标。 */
defineProps<{ label: string; items: MenuItem[]; text?: string; primary?: boolean; icon?: string; testid?: string }>()
defineEmits<{ select: [key: string] }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const trigger = ref<{ $el?: HTMLElement } | null>(null)
/** 选了菜单项后如果打开了新的一页（确认页等），触发按钮已被盖到下面（inert），焦点不能还给它，否则键盘焦点丢到页面外（Esc 就没用了）。 */
const open = ref(false)
/** 菜单画在弹窗外面：按键到这里为止，不往上漏给酒馆（它把 Ctrl+回车当重新生成）。Esc 只收这张菜单。 */
function onKey(event: KeyboardEvent): void {
  hush(event); event.stopPropagation()
  if (event.key === 'Escape') { event.preventDefault(); open.value = false }
}
function onCloseAutoFocus(event: Event): void {
  if (trigger.value?.$el?.closest('[inert]')) event.preventDefault()
}
</script>

<template>
  <DropdownMenuRoot v-model:open="open">
    <DropdownMenuTrigger v-if="text" ref="trigger" :data-testid="testid" class="trpg-btn trpg-btn--small" :class="[attrs.class, primary ? 'trpg-btn--primary' : 'trpg-btn--quiet']" :aria-label="label">
      <span class="trpg-more__text">{{ text }}</span><Icon name="caret-down" :size="14" />
    </DropdownMenuTrigger>
    <DropdownMenuTrigger v-else ref="trigger" :data-testid="testid" class="trpg-icon-btn trpg-more" :class="[attrs.class, { 'trpg-gear-menu': icon }]" :aria-label="icon ? label : `${label} 的更多操作`">
      <Icon :name="icon ?? 'dots-three'" :size="icon ? 16 : 20" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent class="trpg-dropdown" align="end" :side-offset="4" :collision-padding="8" @close-auto-focus="onCloseAutoFocus" data-hush @keydown="onKey" @keyup.stop @keypress.stop>
        <MenuBody :items="items" :testid="testid" @select="$emit('select', $event)" @key="onKey" />
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
