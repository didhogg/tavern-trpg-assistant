// atlas-vtt 自己的几个工具（utils/guards、services/assetPaths、i18n）在这里照原写法给出，搬来的文件只改 import 路径（README）。
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export const INVALID_NAME_CHARACTERS = /[\\/:*?"<>|#^[\]]/

/** atlas 的 uvttFloors / levels 两组文字（中文）。 */
const TEXT: Record<string, string> = {
  'uvttFloors.fileProblem': '{file}：{problem}',
  'uvttFloors.tooMany': '一张图最多 {count} 层楼。',
  'uvttFloors.tooLarge': '这些文件加起来超过 {size} MB。',
  'uvttFloors.tooManyWalls': '这些文件加起来超过 {count} 段墙。',
  'uvttFloors.tooManyLights': '这些文件加起来超过 {count} 个光源。',
  'uvttFloors.otherGrid': '{file} 一格 {size} 像素，{other} 一格 {otherSize} 像素，不是同一套网格。',
  'levels.newName': '第 {n} 层',
}

export function t(key: string, params: Record<string, string | number> = {}): string {
  return (TEXT[key] ?? key).replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? `{${k}}`))
}
