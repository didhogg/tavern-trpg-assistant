<script setup lang="ts">
import { inject, onMounted, ref, watch } from 'vue'
import { useAppStore } from '../../stores/app'
import { DICE_SOURCE, useLibraryDiceStore } from '../../stores/library-dice'
import { FORMAT_TAGS, splitInline, tagLabel, type InlineSeg } from '../../library/inline-text'
import { resolveTagOnce, type TagResolved } from './useTags'
import ContentLink from './ContentLink.vue'
import AuthorFragment from './author-fragment'
import { inlineHookHit } from './inline-hooks'

/** 一段带 {@标签} 的文字：普通文字原样；样式标签包一层；链接 → 下划线术语（点了弹窗内换页）；骰子 → 点了交给骰盘（Shift 直接掷）；认不出的 → 文字。 */
const props = defineProps<{ text: string; codeSet: string }>()
const app = useAppStore()
const libDice = useLibraryDiceStore()
const diceSource = inject(DICE_SOURCE, null)
const segs = ref<InlineSeg[]>([])
const resolved = ref<Record<number, TagResolved>>({})
let seq = 0

async function run(): Promise<void> {
  const mine = ++seq
  segs.value = splitInline(props.text)
  resolved.value = {}
  await Promise.all(segs.value.map(async (seg, i) => {
    if (seg.kind !== 'tag' || FORMAT_TAGS[seg.tag] || inlineHookHit(seg.tag, seg.content)) return
    const r = await resolveTagOnce(app.svc(), props.codeSet, `@${seg.tag}`, seg.content)
    if (mine === seq) resolved.value = { ...resolved.value, [i]: r }
  }))
}
onMounted(run)
watch(() => [props.text, props.codeSet], run)
</script>

<template>
  <template v-for="(seg, i) in segs" :key="i">
    <template v-if="seg.kind === 'text'">{{ seg.text }}</template>
    <component :is="FORMAT_TAGS[seg.tag]" v-else-if="FORMAT_TAGS[seg.tag]"><InlineText :text="seg.content" :code-set="codeSet" /></component>
    <button v-else-if="inlineHookHit(seg.tag, seg.content)" class="lib-link lib-hook" type="button" :disabled="inlineHookHit(seg.tag, seg.content)!.missing" :title="inlineHookHit(seg.tag, seg.content)!.title" data-testid="inline-hook" @click="inlineHookHit(seg.tag, seg.content)!.run()">{{ inlineHookHit(seg.tag, seg.content)!.label }}</button>
    <ContentLink v-else-if="resolved[i]?.kind === 'link'" :target="resolved[i].target" :label="resolved[i].label" :code-set="codeSet" />
    <AuthorFragment v-else-if="resolved[i]?.kind === 'markup'" :markup="resolved[i].markup" :code-set="codeSet" inline />
    <button v-else-if="resolved[i]?.kind === 'dice'" class="lib-dice" type="button" title="点击交给骰盘，Shift+点击直接掷" @click="libDice.open(resolved[i].entry, codeSet, { source: diceSource || undefined, quick: $event.shiftKey })">{{ resolved[i].label }}</button>
    <template v-else>{{ resolved[i]?.label ?? tagLabel(seg.content, seg.tag) }}</template>
  </template>
</template>
