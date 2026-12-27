<script setup lang="ts">
import { lightPrefs, type LightQuality } from '../map-next/local-prefs'

const LEVELS: Array<{ id: LightQuality; name: string; says: string }> = [
  { id: 'saver', name: '流畅', says: '手机、老电脑，影子边缘硬' },
  { id: 'balanced', name: '均衡', says: '大多数设备' },
  { id: 'high', name: '高画质', says: '配置高的电脑，更吃内存' },
]
</script>

<template>
  <div class="page-stack" data-testid="settings-map-page">
    <h3 class="trpg-group trpg-group--first">光影质量</h3>
    <div class="trpg-seg" role="group" aria-label="光影质量">
      <button v-for="l in LEVELS" :key="l.id" type="button" :aria-pressed="lightPrefs.quality === l.id" :data-testid="`light-quality-${l.id}`" @click="lightPrefs.quality = l.id">{{ l.name }}</button>
    </div>
    <p v-for="l in LEVELS" :key="l.id" class="trpg-hint"><b>{{ l.name }}</b> {{ l.says }}</p>
    <p class="trpg-hint">只记在这台设备，马上生效</p>
  </div>
</template>
