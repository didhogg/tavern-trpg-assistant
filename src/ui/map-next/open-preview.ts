// 底图预览页入口（设计 §5.4 M2）：栈内入页，返回回到原来那一行。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import BasePreviewPage from './BasePreviewPage.vue'
import ShelfMapPage from './ShelfMapPage.vue'

export const openBasePreview = (scene: string, shelf: boolean, level?: string | null): void => useModalStore().open({ key: 'map-base-preview', title: '底图预览', component: markRaw(BasePreviewPage), props: { scene, shelf, level: level ?? null }, variant: 'dialog', width: 640, height: 640 })
export const openShelfMap = (scene: string, name: string, tab?: 'basic' | 'files' | 'notes'): void => useModalStore().open({ key: 'map-shelf-map', title: `地图库 · ${name}`, component: markRaw(ShelfMapPage), props: { scene, ...(tab ? { tab } : {}) }, variant: 'dialog', width: 720, height: 700 })
