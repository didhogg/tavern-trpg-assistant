<script setup lang="ts">
import { inject, ref } from 'vue'
import {
  DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from 'reka-ui'
import Icon from './Icon.vue'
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
  /** 打勾的开关项：true = 勾着，false = 没勾；不给 = 普通项。 */
  checked?: boolean
  /** 这一项前面画一条分隔线（分组）。 */
  sep?: boolean
  /** 二级菜单（「整理层级位置 ▸」那种）：给了就是一组子项，选子项时交回子项的 key。 */
  children?: MenuItem[]
}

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
    <DropdownMenuTrigger v-if="text" ref="trigger" :data-testid="testid" class="trpg-btn trpg-btn--small" :class="primary ? 'trpg-btn--primary' : 'trpg-btn--quiet'" :aria-label="label">
      <span class="trpg-more__text">{{ text }}</span><Icon name="caret-down" :size="14" />
    </DropdownMenuTrigger>
    <DropdownMenuTrigger v-else ref="trigger" :data-testid="testid" class="trpg-icon-btn trpg-more" :class="{ 'trpg-gear-menu': icon }" :aria-label="icon ? label : `${label} 的更多操作`">
      <Icon :name="icon ?? 'dots-three'" :size="icon ? 16 : 20" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent class="trpg-dropdown" align="end" :side-offset="4" :collision-padding="8" @close-auto-focus="onCloseAutoFocus" data-hush @keydown="onKey" @keyup.stop @keypress.stop>
        <template v-for="item in items" :key="item.key">
        <DropdownMenuSeparator v-if="item.sep" class="trpg-dropdown__sep" />
        <DropdownMenuSub v-if="item.children?.length">
          <DropdownMenuSubTrigger class="trpg-dropdown__item" :disabled="item.disabled" :data-testid="testid ? `${testid}-${item.key}` : undefined">
            <span class="trpg-dropdown__label"><Icon v-if="item.icon" :name="item.icon" :size="15" />{{ item.label }}</span>
            <Icon name="caret-right" :size="14" />
          </DropdownMenuSubTrigger>
          <!-- 子菜单内容不再单独包一层 Portal：多包一层时鼠标 / 触屏按下被当成「点在菜单外」，整个菜单先关了、选择事件发不出来（只有键盘能用） -->
          <DropdownMenuSubContent class="trpg-dropdown" :side-offset="2" :collision-padding="8" data-hush @keydown="onKey" @keyup.stop @keypress.stop>
            <template v-for="sub in item.children" :key="sub.key">
              <DropdownMenuSeparator v-if="sub.sep" class="trpg-dropdown__sep" />
              <DropdownMenuItem class="trpg-dropdown__item" :class="{ 'trpg-dropdown__item--danger': sub.danger, 'trpg-dropdown__item--stack': sub.disabled && sub.reason }" :disabled="sub.disabled" :data-testid="testid ? `${testid}-${sub.key}` : undefined" @select="$emit('select', sub.key)">
                <span class="trpg-dropdown__label"><Icon v-if="sub.icon" :name="sub.icon" :size="15" />{{ sub.label }}</span>
                <span v-if="sub.disabled && sub.reason" class="trpg-dropdown__reason">{{ sub.reason }}</span>
              </DropdownMenuItem>
            </template>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem
          v-else
          class="trpg-dropdown__item"
          :role="item.checked === undefined ? undefined : 'menuitemcheckbox'"
          :aria-checked="item.checked"
          :title="item.checked === undefined ? undefined : item.hint"
          :class="{ 'trpg-dropdown__item--danger': item.danger }"
          :disabled="item.disabled"
          :data-soon="item.tag ? 'true' : undefined"
          :data-testid="testid ? `${testid}-${item.key}` : undefined"
          @select="$emit('select', item.key)"
        >
          <span class="trpg-dropdown__label"><Icon v-if="item.icon" :name="item.icon" :size="15" />{{ item.label }}</span>
          <span v-if="item.disabled && item.reason" class="trpg-dropdown__reason">{{ item.reason }}</span>
          <span v-else-if="item.tag" class="trpg-dropdown__reason" :title="item.hint">{{ item.tag }}</span>
          <span v-else-if="item.checked" class="trpg-select-check"><Icon name="check" :size="14" /></span>
        </DropdownMenuItem>
        </template>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
