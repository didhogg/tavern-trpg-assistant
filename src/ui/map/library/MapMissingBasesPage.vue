<script setup lang="ts">
// < 地图管理 · 处理缺少的地图原始版本（设计稿 §8.4.3 A，仿 MissingPacksPage）：找回前本分支的修改、笔记、棋子原样保留，绝不静默删除。
//   每张缺的图一张卡：[导入地图包或存档…] [改用库里已有的图…]（卡片内原地下拉 + 先做格式 / 坐标系校验）[先只读打开]；底栏 [稍后]。
import { computed, onMounted, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { MissingBase, RebindCheck } from '../../../stores/map-baseline'
import { openImport } from '../../imports/openImport'
import Icon from '../../kit/Icon.vue'
import SelectField from '../../kit/SelectField.vue'
import { reportError } from '../actions'
import { viewMissing } from './missing'

const store = useMapStore()
const lib = useMapLibraryStore()
const modal = useModalStore()
const toast = useToastStore()
const busy = ref(false)
onMounted(async () => { try { await store.loadCatalog() } catch (e) { reportError(e, '读地图库没成功') } })
const parts = (m: MissingBase) => [m.changes && `要素改动 ${m.changes} 项`, m.notes && `笔记 ${m.notes} 条`, m.positions && `棋子 / 位置 ${m.positions} 个`].filter(Boolean).join(' · ') || '没有本分支改动'
const seqOf = (m: MissingBase) => lib.versionOf(m.ref.version)?.seq

// ───────── 导入地图包 / 存档 ─────────
const picker = ref<HTMLInputElement | null>(null)
async function onFile(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f || busy.value) return
  busy.value = true
  try {
    if (await store.recoverMapFile(f)) { await store.retryMissing(); toast.info(store.missingBases.length ? `还缺 ${store.missingBases.length} 张地图的原始版本` : '缺少的地图都找回来了') }
    else openImport(f)
  } catch (err) { reportError(err, '没能找回地图原始版本') } finally { busy.value = false; if (picker.value) picker.value.value = '' }
}

// ───────── 改用库里已有的图（卡片内原地下拉，不弹新窗） ─────────
const rebinding = ref<string | null>(null)
const target = ref('')
const check = ref<RebindCheck | null>(null)
const options = computed(() => map2options())
function map2options() {
  return store.catalog.flatMap((g) => g.items.map((i) => ({ value: i.map, label: `${g.name} › ${i.scene.name} (v${i.seq})`, version: i.version, name: i.scene.name, seq: i.seq })))
}
function startRebind(m: MissingBase): void { rebinding.value = m.ref.map; target.value = options.value[0]?.value ?? ''; runCheck(m) }
function runCheck(m: MissingBase): void {
  const o = options.value.find((x) => x.value === target.value)
  check.value = null
  if (!o) return
  try { check.value = store.rebindCheck(m.ref.map, { map: o.value, version: o.version }) } catch (e) { reportError(e, '校验没成功') }
}
async function doRebind(m: MissingBase): Promise<void> {
  const o = options.value.find((x) => x.value === target.value)
  if (!o) return
  busy.value = true
  try { await store.rebind(m.ref.map, { map: o.value, version: o.version }); toast.success(`「${m.ref.name ?? m.ref.map}」已改用「${o.name}」v${o.seq}（记得点「保存」）`); rebinding.value = null } catch (e) { reportError(e, '改用没成功') } finally { busy.value = false }
}
function readOnly(m: MissingBase): void { viewMissing(m.ref.map); modal.close(true) }
</script>

<template>
  <div class="trpg-drawer" data-testid="map-missing">
    <div class="trpg-drawer__body map-form">
      <p class="map-pos__hint">以下地图的原始版本在当前设备的地图库书架中未找到。找回前，您的修改与笔记已保留。</p>
      <div v-for="m in store.missingBases" :key="m.ref.map" class="map-card-box" data-testid="map-missing-row">
        <span class="map-card-box__title"><Icon name="warning" :size="14" /> {{ m.ref.name || m.ref.map }}<span class="map-pos__hint">需要地图库版本 {{ seqOf(m) ? `v${seqOf(m)}` : m.ref.version.slice(0, 8) }}</span></span>
        <span class="map-pos__hint">本分支保留：{{ parts(m) }}</span>
        <span class="map-missing__acts">
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy" data-testid="map-missing-import" @click="picker?.click()"><Icon name="upload-simple" :size="14" /> 导入地图包或存档…</button>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="store.readOnly || !options.length" :title="options.length ? undefined : '地图库书架里还没有地图'" data-testid="map-missing-rebind" @click="startRebind(m)">改用库里已有的图…</button>
          <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-missing-view" @click="readOnly(m)">先只读打开</button>
        </span>
        <div v-if="rebinding === m.ref.map" class="map-atlas__warn" data-testid="map-missing-rebind-box">
          <div class="map-form__inline"><span>改用为：</span><SelectField v-model="target" :options="options" label="改用库里的哪张图" data-testid="map-missing-target" @update:model-value="runCheck(m)" /></div>
          <span v-if="check?.clash" class="map-error" role="alert" data-testid="map-missing-clash"><Icon name="warning" :size="12" /> {{ check.clash }}</span>
          <span v-else-if="check" class="map-pos__hint" data-testid="map-missing-check">格式与坐标系校验通过。本分支 {{ check.total }} 项修改里，按编号能套上 {{ check.matched }} 项<template v-if="check.total > check.matched">；套不上的 {{ check.total - check.matched }} 项先不显示，数据不删</template>。</span>
          <div class="map-actions"><button class="trpg-btn" type="button" @click="rebinding = null">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="!check || !!check.clash || busy" data-testid="map-missing-rebind-ok" @click="doRebind(m)">校验并改用</button></div>
        </div>
      </div>
      <div v-if="!store.missingBases.length" class="map-empty-note" data-testid="map-missing-none">本战役用到的地图原始版本都在本机了。</div>
      <input ref="picker" class="trpg-sr-only" type="file" accept=".trpgsave,.zip" tabindex="-1" aria-hidden="true" @change="onFile">
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <button class="trpg-btn" type="button" data-testid="map-missing-later" @click="modal.close(true)">稍后</button>
    </footer>
  </div>
</template>
