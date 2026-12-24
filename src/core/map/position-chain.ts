import { initialLevelOf, levelsOf, parentOf, type SceneData, type PositionData } from './data'
import { anchorOf, featureName, featureTo, findFeature, layersOn, placeChain, projectLayer, type MapLayer } from './layers'
import { baseOf, toScenePx } from './base'

/** scenes 只传位置所在地图集。顺上级关系找父图，在父图反查通往当前图的落点。 */
export function positionChain(scenes: SceneData[], layers: MapLayer[], position: PositionData, regionsOn?: (scene: string, level: string | null) => MapLayer[]): string[] {
  const seen = new Set<string>()
  const names: string[] = []
  const append = (name: string) => { if (name && names.at(-1) !== name) names.push(name) }
  let scene = scenes.find(s => s._id === position.scene)
  let point = position.point
  let levelId = position.level
  let at = position.at
  while (scene && !seen.has(scene._id)) {
    seen.add(scene._id)
    const level = levelsOf(scene).find(l => l._id === levelId) ?? initialLevelOf(scene)
    const base = baseOf(level)
    const local = layersOn(layers, scene._id, level?._id ?? null)
    const place = at && findFeature(local, at)
    if (place) append(featureName(place.layer, place.feature))
    if (point) {
      const areas = regionsOn ? regionsOn(scene._id, level?._id ?? null) : local.filter(l => l.spatial ? l.spatial.chain : l.kind === 'region').flatMap(layer => {
        const convert = toScenePx(base, layer)
        if (!convert) return []
        return [projectLayer(layer, convert)]
      })
      placeChain(areas, point).forEach(append)
    }
    if (level && levelsOf(scene).length > 1) append(level.name)
    append(scene.name)
    const child = scene._id
    const parent = parentOf(scene)
    scene = scenes.find(s => s._id === parent)
    if (!scene || seen.has(scene._id)) break
    point = undefined
    at = undefined
    for (const layer of layers) {
      if (layer.scene !== scene._id) continue
      const feature = layer.features.find(f => featureTo(f).includes(child))
      const anchor = feature && anchorOf(feature)
      if (!anchor) continue
      levelId = layer.level ?? undefined
      const floor = levelsOf(scene).find(l => l._id === levelId) ?? initialLevelOf(scene)
      const convert = toScenePx(baseOf(floor), layer)
      if (!convert) continue
      const [x, y] = convert(anchor.x, anchor.y)
      point = { x, y }
      break
    }
    if (!point) { append(scene.name); break }
  }
  return names
}
