<script setup lang="ts">
import InlineText from './InlineText.vue'
import ImageBlock from './ImageBlock.vue'
import RenderedBlock from './RenderedBlock.vue'
import RollTable from './RollTable.vue'
import StatblockBlock from './StatblockBlock.vue'
import EmbeddedEntity from './EmbeddedEntity.vue'

/**
 * 条目正文渲染（Vue，按块类型 → 渲染方式的登记）：作者的 entries 结构 → 文字 / 小节 / 列表 / 表格 / 引文 / 框；
 * 不认识的块 →「这段内容暂时无法显示」+ 折叠的原文（不丢、不静默跳过）。行内标签交 InlineText。
 */
defineProps<{ block: unknown; codeSet: string }>()

type Block = Record<string, unknown>
const isObj = (v: unknown): v is Block => typeof v === 'object' && v !== null && !Array.isArray(v)
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const ITEM = new Set(['item', 'itemSub', 'itemSpell'])
const SECTION = new Set(['entries', 'section', 'item', 'itemSub', 'itemSpell'])
const INSET = new Set(['inset', 'insetReadaloud', 'variant', 'variantInner', 'variantSub'])
</script>

<template>
  <p v-if="typeof block === 'string'"><InlineText :text="block" :code-set="codeSet" /></p>
  <template v-else-if="typeof block === 'number'">{{ block }}</template>
  <template v-else-if="Array.isArray(block)">
    <EntryBody v-for="(b, i) in block" :key="i" :block="b" :code-set="codeSet" />
  </template>
  <template v-else-if="isObj(block) && typeof block.type === 'string' && SECTION.has(block.type) || (isObj(block) && block.type === undefined && 'entries' in block)">
    <div class="lib-sec-block">
      <h3 v-if="(block as Block).name" :data-reader-heading="(block as Block).name"><InlineText :text="String((block as Block).name)" :code-set="codeSet" /></h3>
      <EntryBody :block="(block as Block).entries ?? (block as Block).entry" :code-set="codeSet" />
    </div>
  </template>
  <!-- 列表样式照 5etools 网站：悬挂、无点的不画圆点；带名字的项是"粗名字 + 正文"连着排 -->
  <ul v-else-if="isObj(block) && block.type === 'list'" class="lib-list-ul" :data-style="typeof block.style === 'string' ? block.style : undefined">
    <li v-for="(it, i) in list(block.items)" :key="i">
      <div v-if="isObj(it) && ITEM.has(String(it.type))" class="lib-item">
        <b v-if="it.name" class="lib-item__name" :data-reader-heading="it.name"><InlineText :text="String(it.name)" :code-set="codeSet" /></b>
        <EntryBody :block="it.entries ?? it.entry" :code-set="codeSet" />
      </div>
      <EntryBody v-else :block="it" :code-set="codeSet" />
    </li>
  </ul>
  <div v-else-if="isObj(block) && block.type === 'flowchart'" class="lib-flow">
    <div v-for="(f, i) in list(block.blocks)" :key="i" class="lib-flow__box">
      <h3 v-if="isObj(f) && f.name" :data-reader-heading="f.name"><InlineText :text="String(f.name)" :code-set="codeSet" /></h3>
      <EntryBody :block="isObj(f) ? f.entries : f" :code-set="codeSet" />
    </div>
  </div>
  <ImageBlock v-else-if="isObj(block) && block.type === 'image'" :block="block" :code-set="codeSet" />
  <div v-else-if="isObj(block) && block.type === 'gallery'" class="lib-gallery">
    <ImageBlock v-for="(im, i) in list(block.images)" :key="i" :block="im as Block" :code-set="codeSet" />
  </div>
  <hr v-else-if="isObj(block) && block.type === 'hr'" class="lib-hr" />
  <RollTable v-else-if="isObj(block) && block.type === 'table'" :table="block" :code-set="codeSet" />
  <EntryBody v-else-if="isObj(block) && block.type === 'wrapper'" :block="block.wrapped" :code-set="codeSet" />
  <EntryBody v-else-if="isObj(block) && block.type === 'cell' && 'entry' in block" :block="block.entry" :code-set="codeSet" />
  <div v-else-if="isObj(block) && typeof block.type === 'string' && INSET.has(block.type)" class="lib-inset">
    <h3 v-if="block.name" :data-reader-heading="block.name"><InlineText :text="String(block.name)" :code-set="codeSet" /></h3>
    <EntryBody :block="block.entries" :code-set="codeSet" />
  </div>
  <blockquote v-else-if="isObj(block) && block.type === 'quote'" class="lib-quote">
    <EntryBody :block="block.entries" :code-set="codeSet" />
    <footer v-if="block.by || block.from" class="lib-faint">—— <InlineText :text="[block.by, block.from].filter(Boolean).join('，')" :code-set="codeSet" /></footer>
  </blockquote>
  <ul v-else-if="isObj(block) && block.type === 'options'" class="lib-list-ul">
    <li v-for="(it, i) in list(block.entries)" :key="i"><EntryBody :block="it" :code-set="codeSet" /></li>
  </ul>
  <EntryBody v-else-if="isObj(block) && block.type === 'homebrew' && (block.entries || block.oldEntries)" :block="block.entries ?? block.oldEntries" :code-set="codeSet" />
  <span v-else-if="isObj(block) && (block.type === 'inline' || block.type === 'inlineBlock') && block.entries" class="lib-inline"><EntryBody :block="block.entries" :code-set="codeSet" /></span>
  <EntryBody v-else-if="isObj(block) && block.type === 'tableGroup'" :block="block.tables" :code-set="codeSet" />
  <StatblockBlock v-else-if="isObj(block) && block.type === 'statblock'" :block="block" :code-set="codeSet" />
  <!-- 整个对象直接写在书里（作者 _renderStatblockInline：statblockType + statblockData；旧写法 dataType + data） -->
  <section v-else-if="isObj(block) && block.type === 'statblockInline'" class="lib-embedded" data-testid="statblock-inline" :data-reader-anchor="String(block.displayName ?? (block.statblockData as Block | undefined)?.name ?? (block.data as Block | undefined)?.name ?? block.name ?? '') || undefined">
    <header class="lib-embedded__head"><b>{{ block.displayName ?? (block.statblockData as Block | undefined)?.name ?? (block.data as Block | undefined)?.name ?? block.name ?? '' }}</b></header>
    <EmbeddedEntity :prop="String(block.statblockType ?? block.dataType ?? '').replace(/Fluff$/, '')" :item="block.statblockData ?? block.data" :code-set="codeSet" />
  </section>
  <RenderedBlock v-else-if="block != null" :block="block" :code-set="codeSet" />
</template>
