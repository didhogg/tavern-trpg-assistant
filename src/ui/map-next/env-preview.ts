// 拖暗度滑块、挑颜色时的预览（只在内存里，松手才写存档）。
import { reactive } from 'vue'

export const envPreview = reactive<{ darkness: number | null; color: string | null; /** 正拖着的探索距离（像素），图上画一圈。 */ ring: number | null }>({ darkness: null, color: null, ring: null })
