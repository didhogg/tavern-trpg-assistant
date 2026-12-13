// 行内标签的插件钩子（P8 UNIT 7，执行文档 P8-U7_笔记关联 §0-1）：插件自己的东西（地图、地图上的东西、笔记、人物）
// 用作者现成的标签写进 5etools 正文（{@area 显示字|编号}、{@link 名字|trpg:map/编号}），由登记了的模块认出来、点了交给它。
// 没有模块认 = 照旧交作者（库条目、普通网址不受影响）。库这边不知道地图的存在，只按登记表问。
import { reactive } from 'vue'

export interface InlineHookHit {
  /** 显示的字（找不到目标时由钩子给「（已删除）」之类的说明）。 */
  label: string
  title?: string
  /** 目标已不存在：照样显示，点不了。 */
  missing?: boolean
  run: () => void
}
export interface InlineHook {
  id: string
  /** tag 不带 @（例：area、link）；content = 标签里的原文。认不出返回 null。 */
  match: (tag: string, content: string) => InlineHookHit | null
}

export const INLINE_TAG_HOOKS = reactive<InlineHook[]>([])

export function inlineHookHit(tag: string, content: string): InlineHookHit | null {
  for (const h of INLINE_TAG_HOOKS) { const hit = h.match(tag, content); if (hit) return hit }
  return null
}
