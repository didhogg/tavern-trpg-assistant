<script setup lang="ts">
// [关联 → 参考图]：7a 整改做的参考图一栏，原样放进子页签（要素和整张地图共用）。
import type { Holder } from '../../../core/map/relations'
import RefImagesSection from '../notes/RefImagesSection.vue'

defineProps<{ holder: Holder }>()
</script>

<template>
  <RefImagesSection :holder="holder" />
</template>
