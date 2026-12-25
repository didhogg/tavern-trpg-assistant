<script setup lang="ts">
// 右栏名字那一段（稿 §5.1.2）：‹ 退一步、图标格、名字、✕ 关掉回附近（不管走了几步）、类型 · 出处、进入 …、[居中] [移到这里]。六种东西都是它。
import AssetCell from '../../assets/AssetCell.vue'
import Icon from '../../kit/Icon.vue'
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { useIconActions } from '../icon-actions'
import { RO_EDIT, RO_MOVE_HERE } from '../texts'
import { useMapTools } from '../tools'
import NameCell from './NameCell.vue'
import TypeCell from './TypeCell.vue'
import type { ObjectModel } from './object-model'

const props = defineProps<{ model: ObjectModel; /** 正在图上编辑：名字、类型一直是格子。 */ editing?: boolean; fresh?: boolean }>()
const emit = defineEmits<{ adjust: []; took: [] }>()
const map = useMapStore(), tools = useMapTools(), toast = useToastStore(), icons = useIconActions()
const SHAPE: Record<ObjectModel['icon'], string> = { point: 'map-pin', line: 'path', area: 'polygon', tile: 'image', pin: 'push-pin-fill', drawn: 'polygon' }
const eff = computed(() => (props.model.icon === 'point' ? icons.effectiveAt(props.model.key) : null))
const from = computed(() => (eff.value && eff.value.level !== 'point' ? { category: `来自「${eff.value.category ?? ''}」分类`, origin: '地图自带', layer: '图层默认' }[eff.value.level] : undefined))
/** 移不了的原因；空 = 能移。 */
const stuck = computed(() => (map.readOnly ? RO_MOVE_HERE : tools.active === 'draw' ? '先退出画图' : tools.active ? '先退出当前工具' : map.placeBlocker ?? ''))
function move(): void { try { props.model.move() } catch (e) { toast.push('error', `没能移动：${e instanceof Error ? e.message : String(e)}`) } }
</script>

<template>
  <header class="ob-head" data-testid="object-head">
    <button class="mn-iconbtn ob-back" type="button" :aria-label="map.detailHistory.length ? '退回上一个' : '回到附近'" :title="map.detailHistory.length ? '退回上一个' : '回到附近'" data-testid="object-back" @click="map.previousDetail()"><Icon name="caret-left" :size="16" /></button>
    <AssetCell
      v-if="model.icon === 'point'" class="ob-icon" :value="eff?.icon ?? null" :inherited-label="from" use="icon" size="compact" :read-only="map.readOnly" :color="icons.colorAt(model.key)" :saved="!!eff?.icon?.origin?.card"
      empty-icon="map-pin" choose-label="更换图标…" clear-label="清除图标" adjust-label="调整图标…" testid="map-point-icon"
      @choose="icons.choose(model.key)" @adjust="emit('adjust')" @view="icons.view(model.key)" @save="icons.save(model.key)" @clear="icons.clear(model.key)"
    />
    <img v-else-if="model.thumb" class="ob-icon ob-thumb" :src="model.thumb" alt="">
    <span v-else class="ob-icon ob-shape"><Icon :name="SHAPE[model.icon]" :size="16" /></span>
    <div class="ob-text">
      <NameCell :name="model.name" :text="model.nameText" :save="model.rename" :blank-ok="model.blankOk" :why="map.readOnly ? RO_EDIT : undefined" :always="editing" :fresh="fresh" @took="emit('took')" />
      <div class="ob-sub">
        <TypeCell :type="model.type" :value="model.typeValue" :types="model.types" :set="model.setType" :settings="model.typeSettings" :why="map.readOnly ? RO_EDIT : undefined" :always="editing" />
        <span v-if="model.source" class="ob-source"> · <button v-if="model.source.open" class="ob-link" type="button" data-testid="object-source" @click="model.source.open()">{{ model.source.name }}</button><template v-else>{{ model.source.name }}</template><template v-if="model.source.why">（{{ model.source.why }}<template v-if="model.source.fix"> <button class="ob-link" type="button" data-testid="object-source-fix" @click="model.source.fix()">去下载</button></template>）</template></span>
      </div>
      <p v-if="model.into.length" class="ob-into">进入 <template v-for="(t, i) in model.into" :key="t.key"><template v-if="i">、</template><button class="ob-link" type="button" data-testid="object-into" @click="t.go()">{{ t.name }}</button></template></p>
    </div>
    <button class="mn-iconbtn ob-close" type="button" aria-label="关掉，回到附近" title="关掉，回到附近" data-testid="object-close" @click="map.clearSelection()"><Icon name="x" :size="16" /></button>
    <div v-if="model.at" class="ob-acts">
      <button class="trpg-btn mn-small" type="button" data-testid="object-center" @click="model.center()">居中</button>
      <button class="trpg-btn mn-small" type="button" :disabled="!!stuck" :title="stuck || '把队伍移到这里'" data-testid="object-move" @click="move">移到这里</button>
      <small v-if="stuck" class="ob-why">{{ stuck }}</small>
    </div>
  </header>
</template>
