// 打开「地图管理」（设计 D10 / D11）：顶栏 [地图管理]、地图库入口都进这一个弹窗。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import MapManagePage from './MapManagePage.vue'

export const openManage = (tab: 'campaign' | 'shelf' = 'campaign'): void => useModalStore().open({ key: 'map-manage', title: '地图管理', component: markRaw(MapManagePage), props: { tab }, variant: 'dialog', width: 720, height: 720 })
