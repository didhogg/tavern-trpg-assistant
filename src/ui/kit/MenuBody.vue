<script setup lang="ts">
// 菜单里的每一项怎么画：⋯ 菜单（MoreMenu）和树的右键菜单（tree/TreeView）共用一份。
import { DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from 'reka-ui'
import Icon from './Icon.vue'
import type { MenuItem } from './MoreMenu.vue'

defineProps<{ items: MenuItem[]; testid?: string }>()
defineEmits<{ select: [key: string]; key: [event: KeyboardEvent] }>()
</script>

<template>
  <template v-for="item in items" :key="item.key">
    <DropdownMenuSeparator v-if="item.sep" class="trpg-dropdown__sep" />
    <p v-if="item.plain" class="trpg-dropdown__plain">{{ item.label }}</p>
    <DropdownMenuSub v-else-if="item.children?.length">
      <DropdownMenuSubTrigger class="trpg-dropdown__item" :disabled="item.disabled" :data-testid="testid ? `${testid}-${item.key}` : undefined">
        <span class="trpg-dropdown__label"><Icon v-if="item.icon" :name="item.icon" :size="15" />{{ item.label }}</span>
        <Icon name="caret-right" :size="14" />
      </DropdownMenuSubTrigger>
      <!-- 子菜单内容不再单独包一层 Portal：多包一层时鼠标 / 触屏按下被当成「点在菜单外」，整个菜单先关了、选择事件发不出来（只有键盘能用） -->
      <DropdownMenuSubContent class="trpg-dropdown" :side-offset="2" :collision-padding="8" data-hush @keydown="$emit('key', $event)" @keyup.stop @keypress.stop>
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
      v-bind="item.checked === undefined ? {} : { role: 'menuitemcheckbox', 'aria-checked': item.checked, title: item.hint }"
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
      <kbd v-else-if="item.keys" class="trpg-dropdown__keys">{{ item.keys }}</kbd>
    </DropdownMenuItem>
    </template>
</template>
