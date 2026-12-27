// 本插件的替身（不是 Atlas 原文件）：原版是界面多语言表。这里只给光影代码里用到的几个键固定字（照原版英文，搬来的原测试按它断言）；这些字不上本插件的界面。
const FIXED: Record<string, string> = {
  'sceneLight.day': 'Day', 'sceneLight.dusk': 'Dusk', 'sceneLight.night': 'Night', 'sceneLight.dark': 'Pitch dark',
  'light.schedule.always': 'Always', 'light.schedule.dusk': 'From dusk', 'light.schedule.night': 'At night', 'light.schedule.below': 'Below {percent} % light',
}
export type MessageKey = string
export const t = (key: MessageKey, vars: Record<string, string | number> = {}): string => (FIXED[key] ?? key).replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ''))
