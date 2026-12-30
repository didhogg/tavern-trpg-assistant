// 地图内新建笔记时解析默认归属文件夹：
//   1. 顶层已有与当前地图同名的文件夹 → 直接用；
//   2. 所属地图集存在且顶层已有与地图集同名的文件夹 → 直接用；
//   3. 所属地图集存在且非「默认地图集」→ 新建地图集同名文件夹；
//   4. 否则按当前地图名新建文件夹；
//   5. 无有效名称 → 返回 null（根目录）。
import { atlasOfScene, atlasesOf } from '../../../core/map/atlas'
import type { MapView, SceneData } from '../../../core/map/data'
import type { NoteFolder } from '../../../core/map/journal'

export interface MapFolderHost {
  readOnly: boolean
  scenes: readonly SceneData[]
  mapView: MapView
  noteFolders: readonly NoteFolder[]
  createNoteFolder: (name: string, parent?: string | null) => Promise<string>
}

const sameName = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()
const findTop = (folders: readonly NoteFolder[], name: string): NoteFolder | undefined => {
  const key = name.trim()
  if (!key) return undefined
  return folders.find((f) => !f.parent && !f.note && sameName(f.name, key))
}

export async function resolveMapNoteFolder(map: MapFolderHost, sceneId: string | null | undefined): Promise<string | null> {
  if (!sceneId) return null
  const scene = map.scenes.find((s) => s._id === sceneId)
  if (!scene) return null
  const sceneName = (scene.name ?? '').trim()
  if (sceneName) {
    const byScene = findTop(map.noteFolders, sceneName)
    if (byScene) return byScene.id
  }
  const atlasId = atlasOfScene(map.mapView, scene)
  const atlasName = (atlasId ? atlasesOf(map.mapView).find((a) => a._id === atlasId)?.name ?? '' : '').trim()
  if (atlasName) {
    const byAtlas = findTop(map.noteFolders, atlasName)
    if (byAtlas) return byAtlas.id
  }
  if (map.readOnly) return null
  const targetName = atlasName && atlasName !== '默认地图集' ? atlasName : sceneName
  if (!targetName) return null
  return map.createNoteFolder(targetName, null)
}
