// 拖暗度滑块、挑颜色时的预览（只在内存里，松手才写存档）。
import { reactive } from 'vue'

export const envPreview = reactive<{ darkness: number | null; color: string | null }>({ darkness: null, color: null })
