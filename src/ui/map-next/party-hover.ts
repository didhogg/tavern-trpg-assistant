// 右栏附近列表悬停的那一行（设计 D26 微联动 1）：画布据此在对应对象上画一圈脉冲光环。只是界面瞬时状态，不存。
import { reactive } from 'vue'
export const hoverRow = reactive<{ key: string | null }>({ key: null })
