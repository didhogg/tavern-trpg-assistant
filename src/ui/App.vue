<script setup lang="ts">
import { provide } from 'vue'
import type { StContext } from '../host/types'
import { useAiStore } from '../stores/ai'
import { useBannerStore } from '../stores/banners'
import { useUiStore } from '../stores/ui'
import ToastHost from './kit/ToastHost.vue'
import AiBookConfirm from './ai/AiBookConfirm.vue'
import DownloadBanners from './libview/DownloadBanners.vue'
import DiceTray from './shell/DiceTray.vue'
import CheckMenu from './dice/CheckMenu.vue'
import FloatingBall from './shell/FloatingBall.vue'
import MainWindow from './shell/MainWindow.vue'

const props = defineProps<{ ctx: StContext; portalTarget: HTMLElement }>()
provide('portalTarget', props.portalTarget)
provide('stCtx', props.ctx)
const ui = useUiStore()
const banners = useBannerStore()
// AI 可见性（P11-1）随插件启动：读开关表；T3 起在这里接上送达
useAiStore()
</script>

<template>
  <div class="trpg-root" :style="{ '--trpg-banner-bottom': `${banners.bottom}px` }">
    <FloatingBall />
    <!-- 画过一次就留着（隐藏），打开 / 收起不重画；启动后空闲时 boot.ts 先在后台画好（P7-7 ⑦） -->
    <MainWindow v-if="ui.windowMounted || ui.windowOpen" v-show="ui.windowOpen" />
    <DiceTray />
    <CheckMenu />
    <DownloadBanners :library-open="ui.windowOpen && ui.page === 'library'" />
    <ToastHost />
    <AiBookConfirm />
  </div>
</template>
