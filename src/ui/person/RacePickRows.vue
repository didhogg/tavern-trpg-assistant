<script setup lang="ts">
// 选种族的左列表（方案 A）：只把作者写了 _isSubRace/_baseName 的亚种折到基础种族下面。
// 不按「本相」/「变体」等名字硬拆；没有父条目的种族仍是一条普通行。
import { computed, ref, watch } from 'vue'
import Icon from '../kit/Icon.vue'
import { pickKey, type PickItem } from '../libview/usePickList'
import { raceKeyOf, raceParentOf } from './race-family'

const props = defineProps<{ rows: PickItem[]; all: PickItem[]; picked: string | null; query: string; source: string; wide: boolean }>()
const emit = defineEmits<{ pick: [key: string] }>()
const open = ref(new Set<string>())

type Family = { key: string; name: string; base: PickItem; children: PickItem[] }

const pool = computed(() => props.source === 'all' ? props.all : props.all.filter((r) => r.row.source === props.source))
const byId = computed(() => new Map(pool.value.map((r) => [raceKeyOf(r.row.item), r])))
const childrenById = computed(() => {
  const out = new Map<string, PickItem[]>()
  for (const r of pool.value) {
    const parent = raceParentOf(r.row.item)
    if (!parent) continue
    const list = out.get(parent) ?? []
    list.push(r)
    out.set(parent, list)
  }
  return out
})
const families = computed<Family[]>(() => {
  const made = new Map<string, Family>()
  const ensure = (key: string, base: PickItem): Family => {
    const old = made.get(key)
    if (old) return old
    const next = { key, name: base.name, base, children: [] }
    made.set(key, next)
    return next
  }
  for (const row of props.rows) {
    const parentId = raceParentOf(row.row.item)
    const ownId = raceKeyOf(row.row.item)
    if (parentId) {
      const base = byId.value.get(parentId)
      if (base) {
        const family = ensure(parentId, base)
        if (!family.children.some((x) => pickKey(x.row) === pickKey(row.row))) family.children.push(row)
        continue
      }
    }
    const kids = childrenById.value.get(ownId)
    if (kids?.length) {
      const family = ensure(ownId, row)
      for (const kid of kids) if (!family.children.some((x) => pickKey(x.row) === pickKey(kid.row))) family.children.push(kid)
      continue
    }
  }
  return [...made.values()].sort((a, b) => a.name.localeCompare(b.name, 'zh'))
})
const singles = computed(() => props.rows.filter((row) => {
  const id = raceKeyOf(row.row.item)
  return !raceParentOf(row.row.item) && !childrenById.value.has(id)
}))
const familyOfPicked = computed(() => {
  if (!props.picked) return null
  return families.value.find((f) => pickKey(f.base.row) === props.picked || f.children.some((x) => pickKey(x.row) === props.picked))?.key ?? null
})
const isOpen = (key: string): boolean => open.value.has(key) || !!props.query.trim() || familyOfPicked.value === key
function toggle(key: string): void {
  const next = new Set(open.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  open.value = next
}
watch(() => props.picked, (key) => {
  if (!key) return
  const family = families.value.find((f) => pickKey(f.base.row) === key || f.children.some((x) => pickKey(x.row) === key))
  if (family) {
    const next = new Set(open.value)
    next.add(family.key)
    open.value = next
  }
}, { immediate: true })

function take(r: PickItem): void { emit('pick', pickKey(r.row)) }
</script>

<template>
  <div class="lib-list race-pick" role="group" aria-label="种族搜索结果">
    <template v-for="f in families" :key="f.key">
      <button class="lib-list__row tp-family" type="button" :aria-expanded="isOpen(f.key)" :data-testid="`ip-family`" :data-family="f.key" @click="toggle(f.key)">
        <Icon :name="isOpen(f.key) ? 'caret-down' : 'caret-right'" :size="14" class="tp-family-caret" />
        <span class="lib-name">{{ f.name }}</span>
        <span class="tp-race-role">基础</span>
        <span class="tp-family-count">{{ f.children.length }} 个亚种</span>
        <span class="lib-src lib-end">{{ f.base.row.source ?? '' }}</span>
      </button>
      <template v-if="isOpen(f.key)">
        <button v-for="kid in f.children" :key="pickKey(kid.row)" class="lib-list__row tp-row tp-race-child" type="button" :aria-pressed="pickKey(kid.row) === picked" :data-picked="pickKey(kid.row) === picked || undefined" data-testid="ip-row" data-role="subrace" @click="take(kid)">
          <span class="tp-race-rule" aria-hidden="true">↳</span>
          <span class="lib-name">{{ kid.name }}</span>
          <span class="tp-race-role">亚种</span>
          <span class="lib-src lib-end">{{ kid.row.source ?? '' }}</span>
          <Icon v-if="!wide" name="caret-right" :size="14" class="tp-go" />
        </button>
      </template>
    </template>
    <button v-for="r in singles" :key="pickKey(r.row)" class="lib-list__row tp-row" type="button" :aria-pressed="pickKey(r.row) === picked" :data-picked="pickKey(r.row) === picked || undefined" data-testid="ip-row" @click="take(r)">
      <span class="lib-name">{{ r.name }}</span>
      <span class="lib-src lib-end">{{ r.row.source ?? '' }}</span>
      <Icon v-if="!wide" name="caret-right" :size="14" class="tp-go" />
    </button>
  </div>
</template>
