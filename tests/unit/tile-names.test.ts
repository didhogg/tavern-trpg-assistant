// 图块叫什么只有一种说法：写了名字用名字；图库里的贴图不把一长串编号摆给人看。右栏、左栏、【关联】、挑东西都一样。
import { expect, it } from 'vitest'
import { sceneTilesOf } from '../../src/core/map/scene-frame'
import { tileRows } from '../../src/ui/map-next/feature-model'

const HASH = `trpg-asset/${'83a06a32'.repeat(8)}.png`, tile = (id: string, src: string, name?: string) => ({ _id: id, x: 0, y: 0, width: 10, height: 10, texture: { src }, ...(name ? { name } : {}) })
const names = (l: unknown[], known: (src: string) => string | null = () => null): string[] => tileRows(sceneTilesOf({ width: 100, height: 100, tiles: l } as never), known).map((r) => r.name)
it('写了名字的用名字，同名的加 #2；没写的用文件名', () => { expect(names([tile('a', HASH, '楼上的箱子'), tile('b', HASH, '楼上的箱子'), tile('c', 'art/door.webp'), tile('d', '')])).toEqual(['楼上的箱子', '楼上的箱子 #2', 'door.webp', '没有贴图']) })
it('存进图库的贴图：认得来源用原来的文件名，认不得写通用名；内嵌的不写那一长串', () => { expect(names([tile('a', HASH)], () => 'crate.png')).toEqual(['crate.png']); expect(names([tile('a', HASH), tile('b', 'data:image/png;base64,AAAA')])).toEqual(['图库里的图', '内嵌的图片']) })
