<script setup lang="ts">
import { computed, ref } from 'vue'
import type { AiSendMode } from '../../ai/settings'
import type { AiViewNode } from '../../ai/view'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'
import { CATEGORY_ORDER } from '../libview/registry'
import { useCategoryNames } from '../libview/useCategoryNames'
import { POOLS, SEND_MODE } from './labels'
import { useAiPrefs } from './prefs'

/**
 * 面板 1 · 第 2 段：通用区块与数据池（执行文档 §6.5）。只画树上的规则节点（分组、分区），具体的人 / 条目在第 3 段。
 *   第 1 层（人物 / 资料条目 / 书籍与冒险）与第 2 层分组 = 一行：三态勾选 + 送法下拉
 *   再往下的分区（核心数值、属性……；资料的作者类别）= 这一行下面的横排复选胶囊，旁边小下拉单改送法
 * 手动模式下这里勾 = 把当前已有各项一次性勾上（不成为以后的规则）；半自动 / 自动 = 长期规则。
 */
const ai = useAiStore()
const toast = useToastStore()
const prefs = useAiPrefs()
const catName = useCategoryNames()
const view = computed(() => ai.view)
const manual = computed(() => view.value.mode === 'manual')
const isRule = (n: AiViewNode): boolean => n.kind === 'group' || n.kind === 'zone'
const children = computed(() => {
  const out = new Map<string | null, AiViewNode[]>()
  for (const n of view.value.nodes) {
    if (!isRule(n)) continue
    const list = out.get(n.parent)
    if (list) list.push(n)
    else out.set(n.parent, [n])
  }
  return out
})
const kids = (id: string | null): AiViewNode[] => children.value.get(id) ?? []
const byId = computed(() => new Map(view.value.nodes.map((n) => [n.id, n])))
/** 分区名：资料的作者类别节点的名字是类别编号，经作者中文类名出口换成中文。 */
const label = (n: AiViewNode): string => (n.parent?.startsWith('entry/') || n.parent === 'entry' ? catName(n.label) : n.label)
/** 胶囊上的字：资料的作者类别带条数（存档池里有几条），人物分区只写名字（条数 = 人数，已在分组行上）。 */
const chipText = (z: AiViewNode): string => (z.parent?.startsWith('entry') && z.blocks ? `${label(z)} ${z.blocks}` : label(z))
const open = ref(new Set<string>(['people', 'entry']))
function flipOpen(id: string): void {
  const next = new Set(open.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  open.value = next
}

function safely(run: () => void): void {
  try { run() } catch (error) {
    console.warn('[trpg-assistant] AI 区块没改成', error)
    toast.error(`没改成：${error instanceof Error ? error.message : String(error)}`)
  }
}
const checked = (n: AiViewNode): boolean => n.check === 'on' || (n.check === 'empty' && n.own !== 'inherit' && n.own !== 'off')
const tick = (n: AiViewNode, on: boolean): void => safely(() => ai.tick(n.id, on, prefs.defaultLit))

/** 送法下拉：手动 = 现在统一的送法（不一样就空着）；半自动 / 自动 = 这个节点自己的规则（跟上级写明上级是什么）。 */
function modeValue(n: AiViewNode): string {
  if (manual.value) return n.mode && n.mode !== 'mixed' ? n.mode : ''
  return n.own
}
function modeOptions(n: AiViewNode): Array<{ value: string; label: string }> {
  const modes: AiSendMode[] = ['constant', 'mention', 'names', 'off']
  const out = modes.map((m) => ({ value: m, label: SEND_MODE[m].label }))
  if (manual.value || !n.parent) return out
  const parent = byId.value.get(n.parent)
  const up = parent?.mode && parent.mode !== 'mixed' ? SEND_MODE[parent.mode].label : '各不相同'
  return [{ value: 'inherit', label: `跟上级（${up}）` }, ...out]
}
const setMode = (n: AiViewNode, v: string | undefined): void => { if (v) safely(() => ai.set(n.id, { mode: v as AiSendMode })) }

// 数据池（D5）：半自动 / 自动才有；手动只送手动点亮的
const pool = computed(() => view.value.pool)
const poolModel = computed({ get: () => pool.value?.pool ?? 'save', set: (v: string) => safely(() => ai.setPool(v as 'save')) })
const withLibrary = computed(() => !!pool.value && pool.value.pool !== 'save')
const kindsOpen = ref(false)
const kindOn = (prop: string): boolean => !!pool.value?.kinds.includes(prop)
function flipKind(prop: string, on: boolean): void {
  const cur = pool.value?.kinds ?? []
  safely(() => ai.setKinds(on ? [...cur, prop] : cur.filter((k) => k !== prop)))
}
const pickedKinds = computed(() => (pool.value?.kinds ?? []).map(catName).join('、'))
async function importRefs(): Promise<void> {
  try { await ai.importSaveRefs() } catch (error) {
    console.warn('[trpg-assistant] 一键导入存档引用没成功', error)
    toast.error(`没导入成：${error instanceof Error ? error.message : String(error)}`)
  }
}
</script>

<template>
  <section class="ai-sec" aria-labelledby="ai-sec-tree">
    <h3 id="ai-sec-tree" class="ai-sec__title">通用区块与数据池</h3>
    <p class="ai-sub">勾哪块就原样送哪块的完整数据，不做概括。{{ manual ? '手动模式下这里勾选 = 把当前已有的一次性勾上，以后新加的不跟。' : '这里是长期规则，以后新加的也照这个送。' }}</p>
    <ul class="ai-tree" role="tree" aria-label="通用区块">
      <li v-for="root in kids(null)" :key="root.id" class="ai-tree__root" role="treeitem" :aria-expanded="open.has(root.id)">
        <div class="ai-tree__row" :data-testid="`ai-rule-${root.id}`">
          <button class="trpg-icon-btn ai-tree__fold" type="button" :aria-label="`${open.has(root.id) ? '收起' : '展开'}${root.label}`" @click="flipOpen(root.id)">
            <Icon :name="open.has(root.id) ? 'caret-down' : 'caret-right'" :size="14" />
          </button>
          <Checkbox :model-value="checked(root)" :indeterminate="root.check === 'mixed'" :label="root.label" @update:model-value="tick(root, $event)">{{ root.label }}</Checkbox>
          <span v-if="root.blocks" class="ai-tree__meta">{{ root.blocks }} 块</span>
          <SelectField class="ai-tree__mode" :model-value="modeValue(root)" :options="modeOptions(root)" :label="`${root.label}的送法`" placeholder="各不相同" prefix="送法：" @update:model-value="setMode(root, $event)" />
        </div>
        <div v-if="open.has(root.id)" class="ai-tree__body" role="group">
          <!-- 资料条目：数据池 -->
          <div v-if="root.id === 'entry'" class="ai-pool" data-testid="ai-pool">
            <template v-if="pool">
              <Segmented v-model="poolModel" :options="POOLS" label="数据池" />
              <div v-if="withLibrary" class="ai-kinds">
                <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-expanded="kindsOpen" @click="kindsOpen = !kindsOpen">
                  <Icon :name="kindsOpen ? 'caret-down' : 'caret-right'" :size="14" />开着的库按类别：{{ pickedKinds || '一个都没选' }}
                </button>
                <div v-if="kindsOpen" class="ai-chips">
                  <Checkbox v-for="prop in CATEGORY_ORDER" :key="prop" class="ai-chip" :model-value="kindOn(prop)" :label="catName(prop)" @update:model-value="flipKind(prop, $event)">{{ catName(prop) }}</Checkbox>
                </div>
              </div>
            </template>
            <div v-else class="ai-row-actions">
              <span class="ai-sub">手动模式只送你手动点亮的资料。</span>
              <button class="trpg-btn trpg-btn--small" type="button" data-testid="ai-import-refs" @click="importRefs">一键导入当前存档引用</button>
            </div>
          </div>
          <ul class="ai-tree__list">
            <li v-for="g in kids(root.id)" :key="g.id" class="ai-tree__group">
              <div class="ai-tree__row ai-tree__row--sub" :data-testid="`ai-rule-${g.id}`">
                <Checkbox :model-value="checked(g)" :indeterminate="g.check === 'mixed'" :label="label(g)" @update:model-value="tick(g, $event)">{{ label(g) }}</Checkbox>
                <span v-if="g.blocks" class="ai-tree__meta">{{ g.blocks }} 块</span>
                <span v-else-if="manual" class="ai-tree__meta">还没有</span>
                <SelectField v-if="!(manual && !g.blocks)" class="ai-tree__mode" :model-value="modeValue(g)" :options="modeOptions(g)" :label="`${label(g)}的送法`" placeholder="各不相同" @update:model-value="setMode(g, $event)" />
              </div>
              <div v-if="kids(g.id).length && !(manual && !g.blocks)" class="ai-chips">
                <span v-for="z in kids(g.id)" :key="z.id" class="ai-chip ai-chip--zone" :data-testid="`ai-rule-${z.id}`">
                  <Checkbox :model-value="checked(z)" :indeterminate="z.check === 'mixed'" :label="chipText(z)" @update:model-value="tick(z, $event)">{{ chipText(z) }}</Checkbox>
                  <SelectField class="ai-chip__mode" :model-value="modeValue(z)" :options="modeOptions(z)" :label="`${label(z)}的送法`" placeholder="不一" @update:model-value="setMode(z, $event)" />
                </span>
              </div>
            </li>
          </ul>
        </div>
      </li>
    </ul>
  </section>
</template>
