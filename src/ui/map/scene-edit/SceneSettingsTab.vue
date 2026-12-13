<script setup lang="ts">
// 地图编辑 · [设置]（默认首屏，骨架 §7.3.3-B）：直接复用地图设置页（名字 / 所属地图集 / 上级地图 / 楼层与底图·玩家版）；[⤢] 弹成大窗从容排楼层。
import Icon from '../../kit/Icon.vue'
import MapSettingsPage from '../MapSettingsPage.vue'
import { openSettings } from '../actions'

defineProps<{ id: string }>()
</script>

<template>
  <div class="map-sedit__head"><span>名字、所属地图集、上级地图、楼层与底图</span><button class="trpg-icon-btn" type="button" aria-label="弹成大窗" title="弹成大窗" data-testid="map-edit-expand" @click="openSettings(id)"><Icon name="corners-out" :size="15" /></button></div>
  <div class="map-sedit__body"><MapSettingsPage :scene-id="id" embedded /></div>
</template>
