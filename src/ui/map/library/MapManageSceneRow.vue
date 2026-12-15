<script setup lang="ts">
// 地图管理 · 本战役地图 的一行（设计稿 §8.2.1）：44×32 缩略图 + 名 + 规格与书架状态 + [加载|当前] [▾]，点行或 [▾] 原地手风琴展开。
//   展开区三种：引自书架且有改动 / 引自书架原样 / 仅本战役（按钮照稿）；版本列表；底行 [地图编辑] [移至其他集] [导出…] [从本战役移出]。
//   存回地图库永远用当前数据的最新样子（驾驶员 12-14）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import { useModalStore } from '../../../stores/modal'
import type { SceneData } from '../../../core/map/data'
import Icon from '../../kit/Icon.vue'
import SelectField from '../../kit/SelectField.vue'
import MapThumb from '../MapThumb.vue'
import { sceneFacts } from '../facts'
import { confirmDelete } from '../actions'
import { openMapEdit } from '../scene-edit/actions'
import { exportPage, pushPage, updatePage } from './actions'
import { dayOf } from './labels'
import Segmented from '../../kit/Segmented.vue'
import MapFilesTab from '../settings/MapFilesTab.vue'
import { levelsOf } from '../../../core/map/data'
import { chooseMerge, chooseParent } from '../tree/map-moves'

const props = defineProps<{ scene: SceneData; depth: number; kids: number; open: boolean; moving: { target: string; withChildren: boolean } | null; busy: boolean }>()
const emit = defineEmits<{ toggle: []; move: []; moveCancel: []; moveOk: []; moveSet: [value: { target: string; withChildren: boolean }] }>()
const map = useMapStore()
const lib = useMapLibraryStore()
const modal = useModalStore()
const mark = computed(() => map.sceneMark(props.scene._id))
const seq = computed(() => mark.value.seq ?? '?')
const state = computed(() => (mark.value.kind === 'new' ? '仅本战役' : mark.value.kind === 'changed' ? `书架 v${seq.value} 已改 ${mark.value.changes}` : `书架 v${seq.value} 原样`))
const versions = computed(() => (mark.value.map ? lib.versionsOf(mark.value.map) : []))
const nextSeq = computed(() => (mark.value.map ? (lib.baseOf(mark.value.map)?.versions.length ?? 0) + 1 : 1))
const current = computed(() => map.current?._id === props.scene._id)
const off = computed(() => map.readOnly)
const otherAtlases = computed(() => map.atlasList.filter((a) => a._id !== map.atlasOf(props.scene)).map((a) => ({ value: a._id, label: a.name })))
function load(): void { map.open(props.scene._id); modal.close(true) }
const moveTarget = computed({ get: () => props.moving?.target ?? '', set: (v: string) => { if (props.moving) emit('moveSet', { ...props.moving, target: v }) } })
const moveKids = computed({ get: () => props.moving?.withChildren ?? true, set: (v: boolean) => { if (props.moving) emit('moveSet', { ...props.moving, withChildren: v }) } })
// 展开后两个页签（设计 P09-A）：数据（和地图设置「文件与数据」同一棵树，层级 [⋯] 可搬层 / 拆图）/ 版本（存回书架、切换版本）
const tab = ref<'data' | 'versions'>('data')
const single = computed(() => levelsOf(props.scene).length === 1)
const push = (mode: 'new' | 'overwrite' | 'copy', version?: string) => pushPage({ scene: props.scene._id, mode, ...(version ? { version } : {}) })
</script>

<template>
  <li class="map-mrow" :data-open="open || undefined" :data-scene="scene._id" data-testid="map-manage-row">
    <div class="map-mrow__line" @click="emit('toggle')">
      <MapThumb :scene="scene" />
      <span class="map-mrow__name" :title="scene.name" :style="{ paddingLeft: `${depth * 14}px` }">{{ scene.name }}</span>
      <span class="map-mrow__facts" data-testid="map-manage-row-facts">{{ sceneFacts(scene) }} · <span data-testid="map-manage-row-state">{{ state }}</span></span>
      <span class="map-mrow__acts" @click.stop>
        <button v-if="current" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" disabled>当前</button>
        <button v-else class="trpg-btn trpg-btn--small" type="button" data-testid="map-manage-load" @click="load">加载</button>
        <button class="trpg-icon-btn" type="button" :aria-label="open ? `收起 ${scene.name}` : `展开 ${scene.name}`" :aria-expanded="open" data-testid="map-manage-expand" @click="emit('toggle')"><Icon :name="open ? 'caret-up' : 'caret-down'" :size="14" /></button>
      </span>
    </div>
    <div v-if="open" class="map-mrow__body" data-testid="map-manage-body">
      <Segmented v-model="tab" :options="[{ value: 'data', label: '数据' }, { value: 'versions', label: '版本' }]" label="展开内容" data-testid="map-manage-tab" />
      <MapFilesTab v-if="tab === 'data'" :scene-id="scene._id" />
      <template v-else-if="mark.kind === 'new'">
        <p class="map-mrow__lead">这张地图目前只存在当前战役中，尚未存入全局地图库书架。</p>
        <div class="map-mrow__btns"><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="off" data-testid="map-manage-push-new" @click="push('copy')">存入地图库书架…</button></div>
      </template>
      <template v-else>
        <template v-if="mark.kind === 'changed'">
          <p class="map-mrow__lead">存到地图库书架（把当前战役里改好的成果存进书架）</p>
          <div class="map-mrow__btns">
            <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="off" data-testid="map-manage-push-version" @click="push('new')">存为书架新版本 (v{{ nextSeq }})</button>
            <button class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="map-manage-push-overwrite" @click="push('overwrite', mark.version)">覆盖书架 v{{ seq }}</button>
            <button class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="map-manage-push-copy" @click="push('copy')">另存为新地图…</button>
          </div>
        </template>
        <template v-else>
          <p class="map-mrow__lead">与书架 v{{ seq }} 完全一致</p>
          <div class="map-mrow__btns"><button class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="map-manage-push-copy" @click="push('copy')">另存为新地图…</button></div>
        </template>
        <div class="map-mrow__sub">书架已有版本</div>
        <ul class="map-vers" data-testid="map-manage-versions">
          <li v-for="v in versions" :key="v.id" class="map-vers__row" :data-current="v.id === mark.version || undefined">
            <span class="map-vers__dot" aria-hidden="true">{{ v.id === mark.version ? '●' : '○' }}</span>
            <span class="map-vers__seq">v{{ v.seq }}</span>
            <span class="map-vers__day">{{ dayOf(v) }}</span>
            <span class="map-vers__note">{{ v.note || (v.seq === 1 ? '原始版本' : '') }}<template v-if="v.id === mark.version">（本战役正在用）</template></span>
            <span class="map-vers__acts">
              <button v-if="v.id === mark.version && mark.kind === 'changed'" class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="map-manage-restore" @click="map.restoreBase(mark.map!)">还原为 v{{ v.seq }} 原样</button>
              <button v-else-if="v.id !== mark.version" class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="map-manage-switch" @click="updatePage(mark.map!, v.id)">切换到 v{{ v.seq }}…</button>
            </span>
          </li>
        </ul>
      </template>
      <div class="map-mrow__btns map-mrow__btns--foot">
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-manage-settings" @click="openMapEdit(scene._id)">地图编辑</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="off" data-testid="map-manage-parent" @click="chooseParent(scene._id)">改上级…</button>
        <button v-if="single" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="off" data-testid="map-manage-merge" @click="chooseMerge(scene._id)">并入其他地图…</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="off || !otherAtlases.length" :title="otherAtlases.length ? undefined : '没有别的地图集可以移，先新建一个'" data-testid="map-manage-move" @click="emit('move')">移至其他集</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-manage-export" @click="exportPage({ side: 'campaign', scene: scene._id })">导出…</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet map-mrow__danger" type="button" :disabled="off" data-testid="map-manage-remove" @click="confirmDelete(scene._id)">从本战役移出</button>
      </div>
      <div v-if="moving" class="map-atlas__warn" data-testid="map-atlas-move">
        <div class="map-form__inline"><span>移到</span><SelectField v-model="moveTarget" :options="otherAtlases" label="移到哪个地图集" data-testid="map-atlas-move-target" /></div>
        <template v-if="kids">
          <label class="map-radio"><input v-model="moveKids" type="radio" :value="true"> 连同下属的 {{ kids }} 张子地图一起移过去（保留父子结构）</label>
          <label class="map-radio"><input v-model="moveKids" type="radio" :value="false" data-testid="map-atlas-move-only"> 只移这一张（子图留在原集并上移一级）</label>
        </template>
        <div class="map-actions"><button class="trpg-btn" type="button" @click="emit('moveCancel')">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-testid="map-atlas-move-ok" @click="emit('moveOk')">移过去</button></div>
      </div>
    </div>
  </li>
</template>
