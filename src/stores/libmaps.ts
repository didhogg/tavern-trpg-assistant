// 【库】里各包的地图目录结果（P8-3 2B）：包页、包页头 ⋯、阅读器浮层、添加工作台页签④ 看同一份，不各算各的。
//   只放结果（目录来自后端 libraryCorpusMaps / librarySetMaps，那边有版本缓存），不存档、不跨刷新。
import { defineStore } from 'pinia'
import { shallowRef } from 'vue'
import type { MapListing } from '../library/map-view'

export const useLibMapsStore = defineStore('libmaps', () => {
  const packs = shallowRef<Record<string, MapListing>>({})
  /** 包的键：与包弹窗的 key 同一写法（资料编号 + 自制包编号或来源）。 */
  const packKey = (set: string, source: string, docIdLocal?: string): string => `${set}:${docIdLocal ?? source}`
  function setPack(key: string, listing: MapListing): void { packs.value = { ...packs.value, [key]: listing } }
  function forget(key: string): void { const { [key]: _drop, ...rest } = packs.value; packs.value = rest }
  return { packs, packKey, setPack, forget }
})
