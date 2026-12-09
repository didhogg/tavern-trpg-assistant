<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted } from 'vue'
import { useCheckTrayStore } from '../../stores/check-tray'
import { CHECK_SPECS } from './check-spec'

const tray = useCheckTrayStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)

const style = computed(() => {
  if (!tray.menu) return {}
  const x = Math.min(Math.max(8, tray.menu.x), Math.max(8, window.innerWidth - 188))
  const y = Math.min(Math.max(8, tray.menu.y), Math.max(8, window.innerHeight - 104))
  return { left: `${x}px`, top: `${y}px` }
})

const canQuick = computed(() => !!tray.menu && CHECK_SPECS[tray.menu.req.kind].canQuickRoll)

function close(): void { tray.menu = null }
function onKey(e: KeyboardEvent): void { if (e.key === 'Escape' && tray.menu) { e.stopPropagation(); close() } }
function onDown(e: MouseEvent): void {
  if (!tray.menu) return
  const path = e.composedPath()
  if (!path.some((n) => n instanceof HTMLElement && n.dataset.checkMenu === 'true')) close()
}

onMounted(() => {
  window.addEventListener('pointerdown', onDown, true)
  window.addEventListener('keydown', onKey, true)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', onDown, true)
  window.removeEventListener('keydown', onKey, true)
})
</script>

<template>
  <Teleport :to="portalTarget ?? 'body'">
    <div v-if="tray.menu" class="trpg-dropdown trpg-check-menu" data-check-menu="true" data-testid="check-context-menu" :style="style" role="menu">
      <button v-if="canQuick" type="button" class="trpg-dropdown__item" role="menuitem" data-testid="check-menu-quick" @click="tray.quickEntry(tray.menu!.req)">直接按角色规则掷</button>
      <button type="button" class="trpg-dropdown__item" role="menuitem" data-testid="check-menu-open" @click="tray.openEntry(tray.menu!.req)">在骰盘中调整</button>
    </div>
  </Teleport>
</template>
