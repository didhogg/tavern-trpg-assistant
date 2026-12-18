<script setup lang="ts">
// 层级版本切换（设计 D08-V ①）：画布右下的版本胶囊 [ 夜晚 ▾ ] 和顶栏面包屑里的版本名 [夜晚▾] 是同一个菜单、同一件事。
//   当前层 ≥2 个版本才出现；点版本 = 切换（只换底图和配对玩家版，战役事实，写存档）；[管理版本…] 打开地图设置并定位到本层；
//   只读战役：版本项灰禁并写原因，[管理版本…] 照常能开（只读下设置页自己灰禁）。
import { computed, inject } from 'vue'
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger } from 'reka-ui'
import { currentVersionOf, versionsOf } from '../../core/map/versions'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import { openSettings } from './open-settings'

withDefaults(defineProps<{ variant?: 'pill' | 'crumb' }>(), { variant: 'pill' })
const map = useMapStore()
const toast = useToastStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const list = computed(() => (map.level ? versionsOf(map.level) : []))
const cur = computed(() => (map.level ? currentVersionOf(map.level) : null))
const RO_WHY = '只读模式下无法切换版本（另一个窗口正在使用助手）'
async function pick(id: string): Promise<void> {
  if (!map.current || !map.level || map.readOnly) return
  try { await map.switchLevelVersion(map.current._id, map.level._id, id) } catch (e) { toast.error(e instanceof Error ? e.message : String(e)) }
}
const manage = (): void => { if (map.current && map.level) openSettings({ scene: map.current._id, level: map.level._id, tab: 'basic' }) }
</script>

<template>
  <DropdownMenuRoot v-if="cur && list.length >= 2">
    <DropdownMenuTrigger class="mn-ver" :class="`is-${variant}`" :title="`当前版本：${cur.name}（点击切换）`" :aria-label="`切换版本，当前：${cur.name}`" :data-testid="variant === 'pill' ? 'map-version-pill' : 'map-crumb-version'">
      <span class="mn-ver__name">{{ cur.name || '未命名' }}</span><Icon name="caret-down" :size="10" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent class="trpg-dropdown mn-ver__menu" :side="variant === 'pill' ? 'top' : 'bottom'" align="end" :side-offset="6" :collision-padding="8" data-testid="map-version-menu">
        <DropdownMenuItem v-for="v in list" :key="v.id" class="trpg-dropdown__item" :disabled="map.readOnly" :aria-current="v.id === cur.id ? 'true' : undefined" :data-testid="`map-version-${v.id}`" @select="pick(v.id)">
          <span class="trpg-dropdown__label"><Icon v-if="v.id === cur.id" name="check" :size="15" /><span v-else class="mn-ver__tick" aria-hidden="true" />{{ v.name || '未命名' }}</span>
        </DropdownMenuItem>
        <p v-if="map.readOnly" class="mn-ver__ro" data-testid="map-version-readonly">{{ RO_WHY }}</p>
        <DropdownMenuSeparator class="trpg-dropdown__sep" />
        <DropdownMenuItem class="trpg-dropdown__item" data-testid="map-version-manage" @select="manage"><span class="trpg-dropdown__label"><Icon name="gear" :size="15" />管理版本…</span></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
