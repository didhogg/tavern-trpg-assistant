<script setup lang="ts">
// 页头头像（P8-6A §5.6）：点头像看大图，右下角齿轮开「头像与 Token」窗口；图片直接拖到头像上 = 带图打开。
import { computed, defineComponent, h, markRaw, ref } from 'vue'
import { usePersonStore } from '../../../stores/person'
import { useModalStore } from '../../../stores/modal'
import Icon from '../../kit/Icon.vue'
import { openPortraitStudio } from './open-studio'
import { portraitSource, shownAvatar } from './portrait'
import { useImageSrc } from '../../kit/use-image'

const person = usePersonStore()
const modal = useModalStore()
const ro = computed(() => person.readOnly)
const broken = ref(false)
const avatarSrc = useImageSrc(() => shownAvatar(person.sheet?.img))
const avatar = computed(() => (broken.value ? null : avatarSrc.value))
const source = computed(() => portraitSource(person.sheet?.flags))
const sourceSrc = useImageSrc(() => source.value?.src)
const over = ref(false)

const BigView = defineComponent({
  props: { src: { type: String, required: true } },
  setup: (p) => () => h('div', { class: 'av-big', 'data-testid': 'avatar-big' }, [h('img', { src: p.src, alt: person.sheet?.name ?? '' })]),
})
const viewBig = (): void => {
  const src = sourceSrc.value ?? avatar.value
  if (src) modal.open({ key: 'person-avatar-big', title: person.sheet?.name ?? '头像', component: markRaw(BigView), props: { src }, variant: 'dialog', width: 640 })
}
const title = (): string => String(person.sheet?.name ?? '人物')
function dropped(e: DragEvent): void {
  over.value = false
  const file = [...(e.dataTransfer?.files ?? [])].find((f) => f.type.startsWith('image/'))
  if (file && !ro.value) openPortraitStudio(title(), { file })
}
</script>

<template>
  <span class="ps-portrait-wrap">
    <button class="ps-portrait" type="button" :disabled="!avatar && ro" :data-over="over || undefined" :aria-label="avatar ? '看大图' : '头像与 Token'" data-testid="ps-portrait" @click="avatar ? viewBig() : openPortraitStudio(title())" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="dropped">
      <img v-if="avatar" :src="avatar" alt="" @error="broken = true"><Icon v-else name="user" :size="44" />
    </button>
    <button v-if="!ro" class="ps-portrait-badge ps-portrait-gear" type="button" aria-label="头像与 Token" title="头像与 Token" data-testid="ps-portrait-gear" @click="openPortraitStudio(title())"><Icon name="gear" :size="12" /></button>
  </span>
</template>
