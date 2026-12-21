// 给不是 Vue 组件的地方（编辑器节点、地图标记）用的 SVG 图标：和 Icon.vue 同一份 Phosphor 路径（icons.ts 里的常量，不含用户输入）。界面一律用 SVG，不用 emoji。
import { ICONS } from './icons'

export function iconSvg(name: string, px = 14): string {
  const markup = ICONS[name] ?? ''
  return `<svg class="trpg-icon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false" width="${px}" height="${px}">${markup}</svg>`
}
