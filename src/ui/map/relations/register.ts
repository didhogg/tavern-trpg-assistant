// [关联] 通用子页签（驾驶员 12-14：每类一个子页签；顺序照骨架 §7.3.3）：关联地图（只给要素）/ 相关地点 / 网页链接 / 参考图。
//   绑定库内容由体系交来（ui/map/systems/dnd5e.ts，order 30）。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { featureTo } from '../../../core/map/layers'
import { REL_PANES } from './registry'
import RelMapsPane from './RelMapsPane.vue'
import RelPlacesPane from './RelPlacesPane.vue'
import RelLinksPane from './RelLinksPane.vue'
import RelImagesPane from './RelImagesPane.vue'

REL_PANES.push(
  {
    id: 'maps', label: '关联地图', order: 10, component: markRaw(RelMapsPane), when: (h) => h.kind === 'feature',
    count: (h) => { const f = h.kind === 'feature' ? useMapStore().featureAnywhere(h.key) : null; return f ? featureTo(f.feature).length : 0 },
  },
  { id: 'places', label: '相关地点', order: 20, component: markRaw(RelPlacesPane), count: (h) => useMapStore().relatedOf(h).length },
  { id: 'links', label: '网页链接', order: 40, component: markRaw(RelLinksPane), count: (h) => { const m = useMapStore(); return new Set([...m.linksOf(h), ...m.noteLinksOf(h)].map((l) => l.url)).size } },
  { id: 'images', label: '参考图', order: 50, component: markRaw(RelImagesPane), count: (h) => { const m = useMapStore(); return (h.kind === 'scene' ? m.sceneImages(h.id) : m.featureImages(h.key)).length } },
)
