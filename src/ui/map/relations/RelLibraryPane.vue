<script setup lang="ts">
// [关联 → 绑定库内容]（骨架 §7.3.3，U7 决定 8）：人物和库内容合在一起，按库的类别分小类、各自折叠；体系登记（现在只有 5e，没装不出现）。
//   [＋] 开同一个 [@引用] 抽屉（只看人物 / 库资料），存作者原样的标签（libRefs[]）；条目点了走库的阅读页 / 人物卡（库的行内渲染）。
//   5etools 冒险 / 地图导入时绑上的实体：UNIT 2b 往 libRefs 里写（留接线）。
import { ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import type { Holder } from '../../../core/map/relations'
import Icon from '../../kit/Icon.vue'
import InlineText from '../../libview/InlineText.vue'
import { reportError } from '../actions'
import { pickRef } from '../notes/actions'
import { systemRelations } from './registry'

const props = defineProps<{ holder: Holder }>()
const map = useMapStore()
const groups = ref<{ name: string; tags: string[] }[]>([])
const folded = ref<Record<string, boolean>>({})
watch(() => map.libRefsOf(props.holder), async (tags) => {
  const named = await Promise.all(tags.map(async (t) => ({ t, g: await (systemRelations.bindGroup?.(t) ?? Promise.resolve('其他')).catch(() => '其他') })))
  const out = new Map<string, string[]>()
  for (const { t, g } of named) out.set(g, [...(out.get(g) ?? []), t])
  groups.value = [...out].map(([name, list]) => ({ name, tags: list }))
}, { immediate: true })
async function add(): Promise<void> {
  const a = await pickRef({ only: ['people', 'library'], mode: 'inline' })
  if (a?.kind === 'inline') try { await map.addLibRef(props.holder, a.tag) } catch (e) { reportError(e, '没绑上') }
}
async function remove(tag: string): Promise<void> { try { await map.removeLibRef(props.holder, tag) } catch (e) { reportError(e, '没拿掉') } }
</script>

<template>
  <section class="map-rel__pane" data-testid="rel-library">
    <div class="map-rel__head"><span>人物和库里的资料</span><button v-if="!map.readOnly" class="trpg-icon-btn" type="button" aria-label="绑定库内容" data-testid="rel-library-add" @click="add"><Icon name="plus" :size="15" /></button></div>
    <div v-for="g in groups" :key="g.name" class="map-rel__group" data-testid="rel-library-group">
      <button class="map-rel__group-head" type="button" :aria-expanded="!folded[g.name]" @click="folded[g.name] = !folded[g.name]"><Icon :name="folded[g.name] ? 'caret-right' : 'caret-down'" :size="12" />{{ g.name }} ({{ g.tags.length }})</button>
      <ul v-if="!folded[g.name]" class="map-rel__list">
        <li v-for="t in g.tags" :key="t" class="map-rel__row" data-testid="rel-library-row">
          <span class="map-rel__name"><InlineText :text="t" code-set="cn" /></span>
          <button v-if="!map.readOnly" class="trpg-icon-btn" type="button" aria-label="解除绑定" data-testid="rel-library-x" @click="remove(t)"><Icon name="x" :size="14" /></button>
        </li>
      </ul>
    </div>
    <small v-if="!groups.length" class="map-rel__empty">还没有绑定人物或库资料</small>
  </section>
</template>
