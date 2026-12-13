<script setup lang="ts">
// 大窗属性区（骨架 §7.8.3）：默认收成一行摘要「文件夹 · 挂于 N 处 · #标签」，点 [展开属性] 才展开：
//   文件夹（下拉）· 来源 · 标签（[#x ×] [＋添加标签]）· 挂接位置（双向控制台：点名 = 关掉大窗定位过去，[×] = 取消挂接，[＋ 挂到其他地点 / 地图]）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import type { Note } from '../../../core/map/journal'
import Icon from '../../kit/Icon.vue'
import SelectField from '../../kit/SelectField.vue'
import { reportError } from '../actions'
import { pickAttach } from './actions'

const props = defineProps<{ note: Note }>()
const map = useMapStore()
const ro = computed(() => map.readOnly)
const open = ref(false)
const ROOT = '__root__'
const pathOf = (id: string | null): string => { const names: string[] = []; for (let f = id; f;) { const x = map.noteFolders.find((y) => y.id === f); if (!x) break; names.unshift(x.name); f = x.parent } return names.join(' / ') }
const folderOptions = computed(() => [{ value: ROOT, label: '最外层' }, ...map.noteFolders.map((f) => ({ value: f.id, label: pathOf(f.id) })).sort((a, b) => a.label.localeCompare(b.label, 'zh'))])
const folder = computed({ get: () => props.note.folder ?? ROOT, set: (v: string) => { try { map.moveNoteTo(props.note.id, v === ROOT ? null : v) } catch (e) { reportError(e, '移动没成功') } } })
const held = computed(() => (map.holders.get(props.note.id) ?? []).map((h) => (h.kind === 'scene'
  ? { key: `scene:${h.scene}`, label: map.scenes.find((s) => s._id === h.scene)?.name ?? '？', icon: 'map-trifold', go: () => map.open(h.scene), drop: () => map.setSceneNote(h.scene, null) }
  : { key: h.key, label: map.featureLabel(h.key) ?? '？', icon: 'map-pin', go: () => map.goToFeature(h.key), drop: () => map.detachNote(h.key, props.note.id) })))
const summary = computed(() => [`文件夹：${pathOf(props.note.folder) || '最外层'}`, held.value.length ? `挂于 ${held.value.length} 处` : '没挂在任何地方', ...props.note.tags.map((t) => `#${t}`)].join(' · '))
function go(h: { go: () => void }): void { try { useModalStore().close(); h.go() } catch (e) { reportError(e, '定位没成功') } }
async function drop(h: { drop: () => void | Promise<void> }): Promise<void> { try { await h.drop() } catch (e) { reportError(e, '取消挂接没成功') } }
async function attach(): Promise<void> {
  const to = await pickAttach(props.note.id)
  if (!to) return
  try { if (to.startsWith('scene:')) await map.setSceneNote(to.slice(6), props.note.id); else map.attachNote(to, props.note.id) } catch (e) { reportError(e, '挂接没成功') }
}
const tagDraft = ref('')
const addingTag = ref(false)
function setTags(next: string[]): void { try { map.setNoteTags(props.note.id, next) } catch (e) { reportError(e, '改标签没成功') } }
function addTag(): void { const t = tagDraft.value.trim().replace(/^#/, ''); if (!t) return; setTags([...props.note.tags, t]); tagDraft.value = ''; addingTag.value = false }
</script>

<template>
  <section class="map-note-props" data-testid="note-props">
    <button class="map-note-props__sum" type="button" :aria-expanded="open" data-testid="note-props-toggle" @click="open = !open">
      <Icon :name="open ? 'caret-down' : 'caret-right'" :size="13" /><span>{{ summary }}</span><em>{{ open ? '收起属性' : '展开属性' }}</em>
    </button>
    <dl v-if="open" class="map-note-props__grid">
      <dt>文件夹</dt>
      <dd><SelectField v-model="folder" :options="folderOptions" label="文件夹" :disabled="ro" data-testid="note-props-folder" /></dd>
      <dt>来源</dt>
      <dd>{{ note.origin ? note.source || '地图包' : '手动创建' }}</dd>
      <dt>标签</dt>
      <dd class="map-note-props__row">
        <button v-for="t in note.tags" :key="t" type="button" class="map-chip" :disabled="ro" :aria-label="`移除标签 ${t}`" @click="setTags(note.tags.filter((x) => x !== t))">#{{ t }} <Icon name="x" :size="11" /></button>
        <form v-if="addingTag" class="map-note-props__row" @submit.prevent="addTag">
          <input v-model="tagDraft" class="map-input" aria-label="标签名称" placeholder="输入标签，回车添加" data-autofocus data-testid="note-tag-input" @keydown.esc.stop="addingTag = false">
        </form>
        <button v-else-if="!ro" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="note-tag-add" @click="addingTag = true"><Icon name="plus" :size="13" />添加标签</button>
      </dd>
      <dt>挂接位置</dt>
      <dd class="map-note-props__row">
        <span v-for="h in held" :key="h.key" class="map-chip map-chip--held" data-testid="note-props-held">
          <button type="button" :title="`定位到 ${h.label}`" @click="go(h)"><Icon :name="h.icon" :size="12" />{{ h.label }}<Icon name="arrow-right" :size="11" /></button>
          <button v-if="!ro" type="button" :aria-label="`取消挂接到 ${h.label}`" data-testid="note-props-unhold" @click="drop(h)"><Icon name="x" :size="11" /></button>
        </span>
        <button v-if="!ro" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="note-props-attach" @click="attach"><Icon name="plus" :size="13" />挂到其他地点 / 地图</button>
      </dd>
    </dl>
  </section>
</template>
