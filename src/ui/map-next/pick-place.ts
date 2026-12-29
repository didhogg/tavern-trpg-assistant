// 「移到…」里挑一张图的一层：图按地图列表的顺序和层级，多层图每层一行。棋子移图、楼梯连别图共用。
import { levelsOf } from '../../core/map/data'
import { buildTree, flattenTree } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import { askMoveTo } from '../kit/tree/ask'

/** same = 现在这一处也能选（楼梯能连到同一张图的别处）；不给 = 置灰写“现在在这里”。 */
export async function askPlace(lead: string, o: { title?: string; same?: string } = {}): Promise<{ scene: string; level: string } | null> {
  const map = useMapStore(), here = `${map.current?._id}:${map.level?._id ?? ''}`
  const choices = flattenTree(buildTree(map.scenes, map.campaignOrder)).flatMap(({ scene, depth }) => {
    const levels = levelsOf(scene), many = levels.length > 1
    return (many ? levels : [levels[0]]).map((l) => { const key = `${scene._id}:${l?._id ?? ''}`; return { key, label: `${many ? `${scene.name} · ${l!.name}` : scene.name}${key === here && o.same ? o.same : ''}`, depth, icon: 'map-trifold', ...(key === here && !o.same ? { here: true } : {}) } })
  })
  const got = await askMoveTo({ title: o.title ?? '移到…', lead, choices, go: '去放' })
  if (!got) return null
  const cut = got.key.indexOf(':')
  return { scene: got.key.slice(0, cut), level: got.key.slice(cut + 1) }
}
