<script setup lang="ts">
// 从地图库添加到当前战役（设计稿 §8.2.3）：整集加入 / 跨集勾选单图加入。只存引用，不复制图片。
//   已在本战役的灰掉；本战役用旧版的写「本战役用 v1 [看新版]」（对比升级在 L-B）；整集加入遇到同名地图集原地二选一。
import { computed, onMounted, reactive, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { PickGroup, PickItem } from '../../../stores/map-pick'
import Checkbox from '../../kit/Checkbox.vue'
import SelectField from '../../kit/SelectField.vue'
import Icon from '../../kit/Icon.vue'
import MapThumb from '../MapThumb.vue'
import { sceneFacts } from '../facts'
import { reportError } from '../actions'
import { soon } from './actions'

const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const loading = ref(true)
const busy = ref(false)
onMounted(async () => { try { await map.loadCatalog() } catch (e) { reportError(e, '读地图库没成功') } finally { loading.value = false } })

const query = ref('')
const onlyNew = ref(false)
const q = computed(() => query.value.trim().toLowerCase())
const groups = computed(() => map.catalog.map((g) => ({ ...g, shown: g.items.filter((i) => (!onlyNew.value || !i.used) && (!q.value || i.scene.name.toLowerCase().includes(q.value) || g.name.toLowerCase().includes(q.value))) })).filter((g) => g.shown.length))
const closed = reactive(new Set<string>())
const keyOf = (g: PickGroup) => g.atlas ?? '__loose__'
const picked = reactive(new Set<string>())
const chosen = computed(() => map.catalog.flatMap((g) => g.items).filter((i) => picked.has(i.map)))
const AUTO = 'auto'
const target = ref(AUTO)
const targets = computed(() => [{ value: AUTO, label: '自动沿用它在地图库里的地图集名（推荐）' }, ...map.atlasList.map((a) => ({ value: a._id, label: `放进本战役的「${a.name}」` }))])
const status = (i: PickItem) => (!i.used ? '未加入' : i.used.version === i.version ? `已在本战役 (v${i.used.seq ?? i.seq})` : `本战役用 v${i.used.seq ?? '?'}`)

/** 整集加入遇到同名地图集：原地展开二选一（不跳二级弹窗）。 */
const clashOpen = ref<string | null>(null)
const clashMode = ref<'merge' | 'new'>('merge')
const missingIn = (g: PickGroup) => g.items.filter((i) => !i.used).length
async function addAtlas(g: PickGroup, confirmed = false): Promise<void> {
  if (g.clash && !confirmed) { clashOpen.value = keyOf(g); clashMode.value = 'merge'; return }
  busy.value = true
  try {
    const added = await map.addAtlas(g, g.clash ? clashMode.value : 'merge')
    toast.success(added.length ? `已加入 ${added.length} 张图（只存引用，记得保存存档）` : '这个地图集的图都已经在本战役里了')
    clashOpen.value = null
  } catch (e) { reportError(e, '加入本战役没成功') } finally { busy.value = false }
}
async function addPicked(): Promise<void> {
  busy.value = true
  try {
    const added = await map.addMaps(chosen.value, target.value)
    toast.success(`已加入 ${added.length} 张图（只存引用，记得保存存档）`)
    modal.close(true)
  } catch (e) { reportError(e, '加入本战役没成功') } finally { busy.value = false }
}
</script>

<template>
  <div class="map-atlas" data-testid="map-picker">
    <div class="map-atlas__bar">
      <input v-model="query" class="map-input map-atlas__search" type="search" placeholder="搜索全局地图集或底本名…" aria-label="搜索全局地图集或底本名" data-testid="map-picker-search">
      <Checkbox v-model="onlyNew" data-testid="map-picker-only-new">仅看未加入的</Checkbox>
    </div>
    <div class="map-atlas__list">
      <div v-if="loading" class="map-empty-note"><span class="trpg-spinner" aria-hidden="true" /> 正在读地图库…</div>
      <section v-for="g in groups" :key="keyOf(g)" class="map-atlas__group" data-testid="map-picker-group">
        <header class="map-atlas__head">
          <button class="map-row__twist" type="button" :aria-label="closed.has(keyOf(g)) ? '展开' : '收起'" :aria-expanded="!closed.has(keyOf(g))" @click="closed.has(keyOf(g)) ? closed.delete(keyOf(g)) : closed.add(keyOf(g))"><Icon :name="closed.has(keyOf(g)) ? 'caret-right' : 'caret-down'" :size="14" /></button>
          <span class="map-atlas__name">{{ g.name }}</span>
          <span class="map-atlas__facts">{{ g.items.length }} 张底本</span>
          <span class="map-atlas__acts"><button class="trpg-btn trpg-btn--small" type="button" :disabled="busy || map.readOnly || !missingIn(g)" data-testid="map-picker-add-atlas" @click="addAtlas(g)">整集加入本战役</button></span>
        </header>
        <div v-if="clashOpen === keyOf(g) && g.clash" class="map-atlas__warn" data-testid="map-picker-clash">
          <label class="map-radio"><input v-model="clashMode" type="radio" value="merge" data-testid="map-picker-merge"> 合并进本战役的「{{ g.clash.name }}」：已有的图跳过，只补入缺少的 {{ missingIn(g) }} 张（推荐）</label>
          <label class="map-radio"><input v-model="clashMode" type="radio" value="new" data-testid="map-picker-new"> 在本战役新建地图集「{{ map.nextAtlasName(g.name) }}」并加入这 {{ missingIn(g) }} 张</label>
          <div class="map-actions"><button class="trpg-btn" type="button" @click="clashOpen = null">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-testid="map-picker-clash-ok" @click="addAtlas(g, true)">加入</button></div>
        </div>
        <ul v-if="!closed.has(keyOf(g))" class="map-atlas__rows">
          <li v-for="i in g.shown" :key="i.map">
            <div class="map-atlas__row" :data-used="i.used ? 'true' : undefined" data-testid="map-picker-row">
              <Checkbox :model-value="!!i.used || picked.has(i.map)" :disabled="!!i.used" :label="`选 ${i.scene.name}`" @update:model-value="(v: boolean) => (v ? picked.add(i.map) : picked.delete(i.map))" />
              <MapThumb :scene="i.scene" />
              <span class="map-atlas__scene">{{ i.scene.name }}</span>
              <span class="map-atlas__facts">v{{ i.seq }} · {{ sceneFacts(i.scene) }}</span>
              <span class="map-atlas__acts map-pick__state" data-testid="map-picker-status">{{ status(i) }}<button v-if="i.used && i.used.version !== i.version" class="map-link" type="button" @click="soon('底本新版对比与升级', 'L-B')">看新版</button></span>
            </div>
          </li>
        </ul>
      </section>
      <div v-if="!loading && !groups.length" class="map-empty-note">{{ q || onlyNew ? '没有找到' : '地图库里还没有底本：先在顶栏切到「地图库」导入或新建' }}</div>
    </div>
    <footer class="map-atlas__foot map-pick__foot">
      <div v-if="chosen.length" class="map-form__inline"><span class="map-form__label">单独勾选的图放进</span><SelectField v-model="target" :options="targets" label="单独勾选的图放进哪个地图集" data-testid="map-picker-target" /></div>
      <span class="map-atlas__acts">
        <span class="map-pos__hint">已选 {{ chosen.length }} 张底本（仅存引用，不复制图片）</span>
        <button class="trpg-btn" type="button" @click="modal.close(true)">取消</button>
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!chosen.length || busy || map.readOnly" data-testid="map-picker-add" @click="addPicked">加入本战役</button>
      </span>
    </footer>
  </div>
</template>
