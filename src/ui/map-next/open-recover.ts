import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import RecoverPage from './RecoverPage.vue'

export const openRecover = (p: { missing?: string; scene?: string; level?: string }): void => useModalStore().open({ key: 'map-recover', title: '异常恢复 · 历史残缺地图', component: markRaw(RecoverPage), props: p, variant: 'dialog', width: 520, height: 460 })
