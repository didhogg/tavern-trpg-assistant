declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}
declare module '*.css?inline' {
  const css: string
  export default css
}

declare const __APP_VERSION__: string

// polylabel 2.1.0（Mapbox，ISC）自带没有类型：只用到 polylabel(多边形, 精度) → [x, y] + distance（到边界的最远内切距离）
declare module 'polylabel' {
  const polylabel: (polygon: number[][][], precision?: number) => number[] & { distance: number }
  export default polylabel
}
