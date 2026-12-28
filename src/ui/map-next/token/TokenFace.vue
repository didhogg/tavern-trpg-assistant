<script setup lang="ts">
// 列表里的小圆头像：有图放图，没图放名字首字。
import { useAssetDisplay } from '../../assets/display'
const props = defineProps<{ src?: string | null | undefined; name: string; copy?: string | undefined; big?: boolean }>()
const shown = useAssetDisplay(() => (props.src ? { src: props.src, ...(props.copy ? { copy: props.copy } : {}) } : null))
</script>

<template><span class="mn-tk__face" :class="{ 'mn-tk__face--small': !big }" aria-hidden="true"><img v-if="shown.url.value" :src="shown.url.value" alt="" draggable="false"><template v-else>{{ [...name][0] }}</template></span></template>
