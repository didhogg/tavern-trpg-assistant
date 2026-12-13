<script setup lang="ts">
import { inject, ref } from 'vue'
import {
  DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger,
} from 'reka-ui'
import Icon from './Icon.vue'

export interface MenuItem {
  key: string
  label: string
  danger?: boolean
  disabled?: boolean
  /** 不可用时的原因，作为提示文字显示在菜单项里。 */
  reason?: string
  /** 菜单项前面的单色图标（icons.ts 名字）。 */
  icon?: string
}

/** text：触发按钮写字（「换一种写法 ▾」）；不给就是 ⋯ 图标。 */
defineProps<{ label: string; items: MenuItem[]; text?: string; primary?: boolean; icon?: string; testid?: string }>()
defineEmits<{ select: [key: string] }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const trigger = ref<{ $el?: HTMLElement } | null>(null)
/** 选了菜单项后如果打开了新的一页（确认页等），触发按钮已被盖到下面（inert），焦点不能还给它，否则键盘焦点丢到页面外（Esc 就没用了）。 */
function onCloseAutoFocus(event: Event): void {
  if (trigger.value?.$el?.closest('[inert]')) event.preventDefault()
}
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger v-if="text" ref="trigger" :data-testid="testid" class="trpg-btn trpg-btn--small" :class="primary ? 'trpg-btn--primary' : 'trpg-btn--quiet'" :aria-label="label">
      {{ text }}<Icon name="caret-down" :size="14" />
    </DropdownMenuTrigger>
    <DropdownMenuTrigger v-else ref="trigger" :data-testid="testid" class="trpg-icon-btn trpg-more" :class="{ 'trpg-gear-menu': icon }" :aria-label="icon ? label : `${label} 的更多操作`">
      <Icon :name="icon ?? 'dots-three'" :size="icon ? 16 : 20" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent class="trpg-dropdown" align="end" :side-offset="4" :collision-padding="8" @close-auto-focus="onCloseAutoFocus">
        <DropdownMenuItem
          v-for="item in items"
          :key="item.key"
          class="trpg-dropdown__item"
          :class="{ 'trpg-dropdown__item--danger': item.danger }"
          :disabled="item.disabled"
          @select="$emit('select', item.key)"
        >
          <span class="trpg-dropdown__label"><Icon v-if="item.icon" :name="item.icon" :size="15" />{{ item.label }}</span>
          <span v-if="item.disabled && item.reason" class="trpg-dropdown__reason">{{ item.reason }}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
