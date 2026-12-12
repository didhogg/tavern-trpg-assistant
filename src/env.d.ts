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
/** 地图外壳测试用假登记（只在 e2e p8-u0 的专用构建里为真）。 */
declare const __MAP_SHELL_FIXTURE__: boolean
