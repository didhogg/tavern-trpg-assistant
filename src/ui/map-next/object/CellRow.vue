<script setup lang="ts">
// 【详情】的一行（稿 §5.1.7）：点一下就地变成格子，回车或离开就存，Esc 不要；填错了写红字，不拦人走，走了还是原来的值。拖选文字不算点。
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { hush } from '../../kit/hush-keys'
import { useToastStore } from '../../../stores/toast'
import Icon from '../../kit/Icon.vue'
import Switch from '../../kit/Switch.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import FieldName from '../FieldName.vue'
import type { DetailRow } from './object-model'

const props = defineProps<{ row: DetailRow }>()
const emit = defineEmits<{ into: [page: 'icon']; edited: [] }>()
const open = ref(false), draft = ref(''), bad = ref(''), field = ref<HTMLTextAreaElement | null>(null), cell = ref<HTMLElement | null>(null)
const toast = useToastStore()
let down = { x: 0, y: 0 }, dropped = false, busy = false, gone = false
const fit = (): void => { const el = field.value; if (el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px` } }
function start(): void {
  if (!props.row.save) return
  draft.value = props.row.start ?? ''; bad.value = ''; dropped = false; open.value = true
  void nextTick(() => { fit(); field.value?.focus({ preventScroll: true }); field.value?.select() })
}
const tap = (e: MouseEvent): void => { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 4) start() }
/** 不能改的：点一下，下面写为什么；再点收起来。 */
const told = ref(false)
function tell(e?: MouseEvent): void { if (props.row.locked && (!e || Math.hypot(e.clientX - down.x, e.clientY - down.y) < 4)) told.value = !told.value }
/** stay = 按了回车：不行就留在格子里；离开：不行就算了，红字还在。 */
async function commit(stay: boolean): Promise<void> {
  if (!open.value || dropped || busy) return
  const same = draft.value === (props.row.start ?? ''); busy = true
  const why = same ? undefined : await props.row.save?.(draft.value); busy = false
  bad.value = why ?? ''
  if (why && gone) toast.push('error', `「${props.row.label}」没存上：${why}`) // 格子已经关掉，红字没地方写
  if (why && stay) return
  open.value = false
  if (!same && !why) emit('edited')
  if (stay) void nextTick(() => cell.value?.focus({ preventScroll: true }))
}
function key(e: KeyboardEvent): void {
  e.stopPropagation()
  if (e.isComposing || e.keyCode === 229) return
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void commit(true) }
  else if (e.key === 'Escape') { e.preventDefault(); hush(e); dropped = true; open.value = false; bad.value = ''; void nextTick(() => cell.value?.focus({ preventScroll: true })) }
}
function reset(): void { bad.value = ''; props.row.reset?.(); emit('edited') }
watch(() => props.row.value, () => { bad.value = '' })
onBeforeUnmount(() => { gone = true; if (open.value) void commit(false) }) // 填到一半点了别的东西：先存上再换
</script>

<template>
  <div class="cr" :class="{ 'is-edited': row.edited, 'has-menu': row.menu }" :data-testid="`cell-${row.key}`">
    <dt :title="row.raw ? row.label : undefined"><FieldName v-if="row.raw" :name="row.label" /><template v-else>{{ row.label }}</template><Icon v-if="row.edited" name="pencil-simple" :size="11" class="cr-pen" aria-label="改过" /></dt>
    <dd>
      <span v-if="row.step" class="cr-step"><button class="mn-iconbtn" type="button" aria-label="上一处" @click="row.step.move(-1)"><Icon name="caret-left" :size="14" /></button><span>{{ row.step.text }}</span><button class="mn-iconbtn" type="button" aria-label="下一处" @click="row.step.move(1)"><Icon name="caret-right" :size="14" /></button></span>
      <Switch v-else-if="row.toggle" :model-value="row.toggle.on" :label="row.label" :disabled="!!row.locked" :data-testid="`cell-switch-${row.key}`" @update:model-value="(v: boolean) => { row.toggle!.set(v); emit('edited') }" />
      <button v-else-if="row.into" class="cr-into" type="button" data-testid="cell-into" @click="emit('into', row.into)"><span>{{ row.value }}</span><Icon name="caret-right" :size="14" /></button>
      <textarea v-else-if="open" ref="field" v-model="draft" class="ob-in cr-in" rows="1" :aria-label="row.label" data-testid="cell-in" @input="fit(); bad = ''" @keydown="key" @keyup.stop @keypress.stop @blur="commit(false)" />
      <span v-else-if="row.save" ref="cell" class="cr-val is-edit" role="button" tabindex="0" title="点一下改" data-testid="cell-value" @pointerdown="down = { x: $event.clientX, y: $event.clientY }" @click="tap" @keydown.enter.prevent.stop="start" @keydown.space.prevent.stop="start">
        <a v-if="row.go" class="ob-link" role="link" tabindex="0" @click.stop="row.go()" @keydown.enter.prevent.stop="row.go()">{{ row.value }}</a><template v-else>{{ row.value }}</template><small v-if="row.unit"> {{ row.unit }}</small>
      </span>
      <span v-else class="cr-val" v-bind="row.locked ? { role: 'button', tabindex: 0, title: row.locked, 'aria-expanded': told } : {}" data-testid="cell-value" @pointerdown="down = { x: $event.clientX, y: $event.clientY }" @click="tell" @keydown.enter.prevent.stop="tell()" @keydown.space.prevent.stop="tell()"><button v-if="row.go" class="ob-link" type="button" @click.stop="row.go()" @keydown.enter.stop @keydown.space.stop>{{ row.value }}</button><template v-for="(p, i) in row.parts ?? []" v-else-if="row.parts" :key="i"><template v-if="i">{{ row.sep ?? '、' }}</template><button v-if="p.go" class="ob-link" type="button" @click.stop="p.go()" @keydown.enter.stop @keydown.space.stop>{{ p.text }}</button><template v-else>{{ p.text }}</template></template><template v-else>{{ row.value }}</template><small v-if="row.unit"> {{ row.unit }}</small></span>
      <small v-if="row.note" class="cr-note">{{ row.note }}</small>
      <button v-if="row.act" class="ob-link cr-act" type="button" :data-testid="`cell-act-${row.key}`" @click="row.act.run()"><Icon v-if="row.act.icon" :name="row.act.icon" :size="13" />{{ row.act.label }}</button>
      <small v-if="told && row.locked" class="cr-note" role="status" data-testid="cell-why">{{ row.locked }}</small>
      <small v-if="bad" class="ob-bad" role="alert">{{ bad }}</small>
      <MoreMenu v-if="row.menu" :label="row.menu.label" :text="row.menu.label" :items="row.menu.items" :testid="`cell-menu-${row.key}`" @select="(k) => { row.menu!.run(k); emit('edited') }" />
    </dd>
    <button v-if="row.reset" class="mn-iconbtn cr-back" type="button" title="回到原来的值" :aria-label="`「${row.label}」回到原来的值`" data-testid="cell-reset" @click="reset"><Icon name="arrow-counter-clockwise" :size="13" /></button>
  </div>
</template>
