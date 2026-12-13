<script setup lang="ts">
// 没开战役时的地图页（设计稿 §8.1.2）：秒开「地图库书架」单页（浏览 / 整理 / 预览 / 导入导出），没有画布编辑器；顶部 [去首页开战役] 引导条。
//   书架列表和地图管理里的 [地图库书架] 同一个组件（无战役时隐藏 [整集放入本战役] / [放入本战役]）。
import { useUiStore } from '../../../stores/ui'
import Icon from '../../kit/Icon.vue'
import MapManageShelf from './MapManageShelf.vue'

const ui = useUiStore()
</script>

<template>
  <div class="map-page map-shelf-page" data-testid="map-shelf-page">
    <div class="map-hint-bar map-shelf-page__bar" data-testid="map-shelf-banner">
      <Icon name="info" :size="14" /><span>当前未打开战役，正在查看全局地图库书架。打开任意战役后可将地图放入战役并编辑画布。</span>
      <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="map-shelf-go-home" @click="ui.go('home')">去首页开战役</button>
    </div>
    <div class="map-shelf-page__body"><MapManageShelf embedded /></div>
  </div>
</template>
