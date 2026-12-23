// P8-5A：统一有效图标（设计 §2）、KML 作者图标样式（B1）、GeoJSON 随批图标（不扫描认领，只认用户随附的）、图标写法 → 文件、驾驶员 12-20 裁决的默认大小。
//   真实样本（深水城 KMZ / GeoJSON）在就对账，期望数字从原始输入现算，不写死；样本不在就跳过那几条。
import fs from 'node:fs'
import { DOMParser } from '@xmldom/xmldom'
import { unzipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { kmlIcons } from '../../src/core/map/sources/builders/kml'
import { drawItems } from '../../src/core/map/layer-draw'
import { effectiveIcon, iconDependencies, layerRuleIcons, missingIcons, originIcon, packSrc, parsePackSrc, resolveHref } from '../../src/core/map/icon-resolve'
import { iconHitRadius, iconPxOf } from '../../src/core/map/point-icon'
import { collectAssetHashes } from '../../src/core/files/assets'
import type { MapFeature, MapLayer } from '../../src/core/map/layers'

const H = (c: string): string => c.repeat(64)
const asset = (c: string, ext = 'webp'): string => `trpg-asset/${H(c)}.${ext}`
const ic = (c: string) => ({ src: asset(c), origin: { kind: 'local', label: c } })
const layer = (over: Partial<MapLayer> = {}): MapLayer => ({ id: 'L', scene: 's', name: 'L', space: 'px', fields: { category: 'cat' }, style: {}, features: [], ...over }) as MapLayer
const pt = (id: string, props: Record<string, unknown> = {}, type: 'Point' | 'MultiPoint' | 'LineString' = 'Point'): MapFeature => ({ id, geometry: type === 'Point' ? { type, coordinates: [1, 2] } : type === 'MultiPoint' ? { type, coordinates: [[1, 2], [3, 4]] } : { type, coordinates: [[1, 2], [3, 4]] }, properties: props })
const info = { dir: 'maps', files: [{ path: 'maps/icons/a.webp', asset: asset('a') }], pack: asset('9', 'kmz'), packDir: '', styles: { s1: { href: 'icons/p.webp', scale: 0.4, pack: 'icons/p.webp' } } }

describe('统一有效图标：单点 > 分类 > 地图自带 > 图层默认 > 圆点', () => {
  const l = layer({
    style: { categoryIcons: { tavern: ic('c') }, defaultIcon: ic('d') },
    meta: { icons: info } as unknown as MapLayer['meta'],
  })
  it('每一级清掉后回到下一级', () => {
    const own = pt('1', { cat: 'tavern', styleUrl: '#s1', _style: { icon: ic('e') } })
    expect(effectiveIcon(l, own)).toMatchObject({ level: 'point', icon: { src: asset('e') } })
    const cat = pt('2', { cat: 'tavern', styleUrl: '#s1' })
    expect(effectiveIcon(l, cat)).toMatchObject({ level: 'category', category: 'tavern', icon: { src: asset('c') } })
    const origin = pt('3', { cat: 'other', styleUrl: '#s1' })
    expect(effectiveIcon(l, origin)).toMatchObject({ level: 'origin', icon: { src: packSrc(asset('9', 'kmz'), 'icons/p.webp') } })
    const deflt = pt('4', { cat: 'other' })
    expect(effectiveIcon(l, deflt)).toMatchObject({ level: 'layer', icon: { src: asset('d') } })
    expect(effectiveIcon(layer(), pt('5'))).toBeNull()
  })
  it('单点「明确不用」只画圆点，不再往下找；作者数据里碰巧同名的 _style 不当图标', () => {
    expect(effectiveIcon(l, pt('1', { cat: 'tavern', _style: { icon: { none: true } } }))).toBeNull()
    expect(effectiveIcon(l, pt('2', { cat: 'tavern', _style: { icon: 'abc' } }))).toMatchObject({ level: 'category' })
  })
  it('只作用于点和多点；混合图层里线不受影响；多点是一条记录一个结果', () => {
    expect(effectiveIcon(l, pt('1', { cat: 'tavern' }, 'LineString'))).toBeNull()
    expect(effectiveIcon(l, pt('2', { cat: 'tavern' }, 'MultiPoint'))).toMatchObject({ level: 'category' })
  })
  it('被盖掉的图标仍算持有：完整依赖查询不等于画面上那一张', () => {
    const f = pt('1', { cat: 'tavern', styleUrl: '#s1', _style: { icon: ic('e') } })
    expect(iconDependencies(l, f).map((i) => i.src)).toEqual([asset('e'), asset('c'), packSrc(asset('9', 'kmz'), 'icons/p.webp'), asset('d')])
    expect(layerRuleIcons(l).map((i) => i.src)).toEqual([asset('c'), asset('d')])
  })
  it('画布取的是统一结果：markers 带 icon 与来自哪一级；地图自带默认 20px，其余 16px', () => {
    const out = drawItems([{ layer: layer({ ...l, features: [pt('1', { cat: 'other', styleUrl: '#s1' }), pt('2', { cat: 'other', _style: { icon: ic('e') } })] }), toPx: (x, y) => [x, y] }], new Set())
    expect(out.markers.map((m) => [m.iconLevel, iconPxOf(m.style, m.iconLevel)])).toEqual([['origin', 20], ['point', 16]])
    expect(iconPxOf({ pointSize: 'lg' }, 'origin')).toBe(28)
    expect(iconHitRadius(20)).toBe(10)
  })
  it('规则级图标写在图层样式里，整行遍历认得，文件不会被当成没人用', () => {
    const hashes = collectAssetHashes([{ layers: [{ style: l.style }] }])
    expect(hashes.has(H('c'))).toBe(true)
    expect(hashes.has(H('d'))).toBe(true)
  })
})

describe('图标写法 → 文件（不猜列名、不按文件名乱配）', () => {
  it('原件里有就用原件；包内用包；网址不带凭据才认；找不到就是找不到', () => {
    expect(resolveHref(info, 'icons/a.webp')).toMatchObject({ ok: true, icon: { src: asset('a') } })
    expect(resolveHref(info, 'icons/zzz.webp', 'icons/zzz.webp')).toMatchObject({ ok: true })
    expect(resolveHref({ ...info, pack: undefined }, 'icons/zzz.webp')).toEqual({ ok: false, href: 'icons/zzz.webp' })
    expect(resolveHref({ ...info, pack: undefined }, 'other/a.webp')).toEqual({ ok: false, href: 'other/a.webp' })
    expect(resolveHref(info, 'https://x.test/a.png')).toMatchObject({ ok: true })
    expect(resolveHref(info, 'https://u:p@x.test/a.png')).toEqual({ ok: false, href: 'https://u:p@x.test/a.png' })
    expect(parsePackSrc(packSrc(asset('9', 'kmz'), 'icons/p.webp'))).toEqual({ asset: asset('9', 'kmz'), path: 'icons/p.webp' })
  })
  it('图标列：用户指定哪一列就读哪一列；不指定就不读（不猜 icon）', () => {
    const f = pt('1', { icon: 'icons/a.webp' })
    const base = { meta: { icons: { ...info, pack: undefined, styles: undefined } } as unknown as MapLayer['meta'] }
    expect(originIcon(layer({ ...base, fields: {} }), f)).toBeNull()
    expect(originIcon(layer({ ...base, fields: { icon: 'icon' } }), f)).toMatchObject({ ok: true, icon: { src: asset('a') } })
    const lay = layer({ ...base, fields: { icon: 'icon' }, features: [f, pt('2', { icon: 'icons/none.webp' }), pt('3', { icon: null })] })
    expect(missingIcons(lay)).toEqual([{ id: '2', href: 'icons/none.webp' }])
  })
})

describe('KML 作者图标样式（读 Style / StyleMap / 内联样式，不看 ExtendedData 里的同名列）', () => {
  const xml = `<kml><Document>
    <Style id="a"><IconStyle><scale>0.4</scale><Icon><href>icons/a.webp</href></Icon></IconStyle></Style>
    <Style id="b"><IconStyle><Icon><href>icons/b.webp</href></Icon></IconStyle></Style>
    <StyleMap id="m"><Pair><key>normal</key><styleUrl>#a</styleUrl></Pair><Pair><key>highlight</key><styleUrl>#b</styleUrl></Pair></StyleMap>
    <Placemark id="p1"><styleUrl>#m</styleUrl><ExtendedData><Data name="icon"><value>fake.png</value></Data></ExtendedData><Point><coordinates>1,2</coordinates></Point></Placemark>
    <Placemark id="p2"><Style><IconStyle><Icon><href>icons/own.webp</href></Icon></IconStyle></Style><Point><coordinates>1,2</coordinates></Point></Placemark>
  </Document></kml>`
  const doc = new DOMParser().parseFromString(xml, 'text/xml') as unknown as Document
  const r = kmlIcons(doc, [{ id: 'p1' }, { id: 'p2' }], (h) => (h === 'icons/a.webp' ? 'icons/a.webp' : undefined))
  it('共用样式、StyleMap 的 normal、内联样式各自读出', () => {
    expect(r.styles.a).toEqual({ href: 'icons/a.webp', scale: 0.4, pack: 'icons/a.webp' })
    expect(r.styles.m).toEqual({ href: 'icons/a.webp', scale: 0.4, pack: 'icons/a.webp' })
    expect(r.styles.b).toEqual({ href: 'icons/b.webp' })
    expect(r.inline).toEqual({ p2: { href: 'icons/own.webp' } })
  })
})

const SAMPLE = '/Users/xxx/map-restore-work/waterdeep-enhanced-icons'
describe.skipIf(!fs.existsSync(`${SAMPLE}/waterdeep-enhanced-pois.kmz`))('深水城真实样本（期望数字从原始输入现算）', () => {
  it('KMZ：引用图标的点数、不同图标数，和原始 XML 里 IconStyle 的数字一致', () => {
    const z = unzipSync(fs.readFileSync(`${SAMPLE}/waterdeep-enhanced-pois.kmz`))
    const text = new TextDecoder().decode(z['doc.kml'])
    const doc = new DOMParser().parseFromString(text, 'text/xml') as unknown as Document
    const marks = Array.from(doc.getElementsByTagName('Placemark'))
    const feats = marks.map((m, i) => ({ id: m.getAttribute('id') ?? `#${i}` }))
    const r = kmlIcons(doc, feats, (h) => (z[h] ? h : undefined))
    const urls = marks.map((m) => Array.from(m.getElementsByTagName('styleUrl'))[0]?.textContent?.replace('#', '') ?? '')
    const withIcon = urls.filter((u) => r.styles[u])
    const expected = new Set(urls.flatMap((u) => { const s = u ? text.match(new RegExp(`<Style id="${u}">.*?<href>(.*?)</href>`)) : null; return s ? [s[1]!] : [] }))
    expect(withIcon.length).toBeGreaterThan(0)
    expect(new Set(withIcon.map((u) => r.styles[u]!.href))).toEqual(expected)
    expect(Object.values(r.styles).every((s) => !!s.pack)).toBe(true)
  })
  it('GeoJSON 随批图标：用户把图标目录随附给这份数据后，选了图标列，每个点都按相对路径找到自己那一张（单次引用也算）', () => {
    const raw = JSON.parse(fs.readFileSync(`${SAMPLE}/waterdeep-enhanced-places.geojson`, 'utf8')) as { features: Array<{ id?: string; properties: { icon?: string } }> }
    const names = fs.readdirSync(`${SAMPLE}/icons`)
    const bound = names.map((n) => ({ path: `icons/${n}`, asset: asset(n.length.toString(16)) }))
    const lay = layer({ fields: { icon: 'icon' }, meta: { icons: { dir: '', files: bound } } as unknown as MapLayer['meta'] })
    const withIcon = raw.features.filter((f) => f.properties.icon)
    expect(withIcon.length).toBeGreaterThan(0)
    const found = withIcon.filter((f, i) => originIcon(lay, pt(String(f.id ?? i), { icon: f.properties.icon }))?.ok)
    expect(found.length).toBe(withIcon.length)
  })
})

describe('GeoJSON 随批图标：只认「已随附」的文件，不扫描属性去认领', () => {
  const lay = (files: Array<{ path: string; asset: string }>, dir = '') => layer({ fields: { icon: 'p' }, meta: { icons: { dir, files } } as unknown as MapLayer['meta'] })
  it('只被 1 个点引用的随附文件照样有效（单次引用）', () => {
    expect(originIcon(lay([{ path: 'img/x.png', asset: asset('1', 'png') }]), pt('1', { p: 'img/x.png' }))).toMatchObject({ ok: true })
  })
  it('同目录里没随附的图片不会被当成依赖：找不到就是找不到，不凭同目录同类型替它认', () => {
    expect(originIcon(lay([{ path: 'img/x.png', asset: asset('1', 'png') }]), pt('1', { p: 'img/y.png' }))).toMatchObject({ ok: false })
  })
  it('同名不同路径：按完整相对路径对，不按文件名', () => {
    const l = lay([{ path: 'a/icon.png', asset: asset('1', 'png') }, { path: 'b/icon.png', asset: asset('2', 'png') }])
    const r = originIcon(l, pt('1', { p: 'b/icon.png' }))
    expect(r).toMatchObject({ ok: true, icon: { src: asset('2', 'png') } })
  })
  it('相对入口所在目录解析；大小写不同、百分号编码照样对上', () => {
    const l = lay([{ path: 'd/i/Hero Icon.png', asset: asset('3', 'png') }], 'd')
    expect(originIcon(l, pt('1', { p: 'i/hero%20icon.png' }))).toMatchObject({ ok: true })
  })
  it('缺依赖：写了路径但没随附 = 找不到（图层 [!] 计数），网址和绝对路径不当文件', () => {
    const l = lay([])
    expect(originIcon(l, pt('1', { p: 'img/x.png' }))).toMatchObject({ ok: false, href: 'img/x.png' })
    expect(originIcon(l, pt('2', { p: '/img/x.png' }))).toMatchObject({ ok: false })
    expect(missingIcons({ ...l, features: [pt('1', { p: 'img/x.png' })] } as MapLayer)).toHaveLength(1)
  })
  it('一份资源可以随附给几份数据：两个图层各自能找到同一个文件（共享资源）', () => {
    const shared = [{ path: 'icons/s.png', asset: asset('5', 'png') }]
    expect(originIcon(lay(shared), pt('1', { p: 'icons/s.png' }))).toMatchObject({ ok: true })
    expect(originIcon(lay(shared), pt('2', { p: 'icons/s.png' }))).toMatchObject({ ok: true })
  })
})

// ───────── 左栏：图层 → 分类 → 要素、连续滚动、分类勾选、列设置 ─────────
import { UNCATEGORIZED, hiddenKey, isFeatureHidden } from '../../src/core/map/layer-draw'
import { ROW_PX, catHiddenKey, flatRows } from '../../src/ui/map-next/feature-model'
import { triOfLayer } from '../../src/core/map/visibility'
import { fieldCandidates, fieldStat } from '../../src/core/map/layer-fields'
import { setLayerSpatial } from '../../src/core/map/content/write'
import { sourceViews, sourceLayerId, type LoadedSource } from '../../src/core/map/content/views'
import type { MapBase } from '../../src/core/map/base'

const baseOk = { kind: 'canvas' } as unknown as MapBase
describe('左栏摊平：分类一级、搜索、全量不截断', () => {
  const mk = (n: number): MapLayer => layer({ id: 'P', name: '地点', kind: 'place', fields: { name: 'name', category: 'cat' }, style: { categories: [{ id: 'tavern', name: '酒馆', order: 0 }] as never },
    features: Array.from({ length: n }, (_, i) => pt(`f${i}`, { name: `点${i}`, ...(i % 3 === 0 ? { cat: 'tavern' } : i % 3 === 1 ? { cat: 'temple' } : {}) })) })
  const ctx = (o: Partial<Parameters<typeof flatRows>[1]> = {}) => ({ q: '', open: new Set<string>(), hidden: new Set<string>(), colors: new Map([['P', '#a00']]), base: baseOk, ...o })
  it('没展开只有图层行；展开图层列出分类（登记在前、数据里出现的在后、未分类最后），点数不丢', () => {
    const l = mk(9)
    expect(flatRows([l], ctx()).map((r) => r.kind)).toEqual(['layer'])
    const rows = flatRows([l], ctx({ open: new Set(['P']) }))
    const cats = rows.filter((r) => r.kind === 'cat').map((r) => (r.kind === 'cat' ? [r.cat.name, r.cat.count] : []))
    expect(cats).toEqual([['酒馆', 3], ['temple', 3], ['未分类', 3]])
  })
  it('展开分类才列要素；上万条也全部摊出来（连续滚动按行高算窗口，不靠 [加载更多]）', () => {
    const l = mk(12000)
    const rows = flatRows([l], ctx({ open: new Set(['P', catHiddenKey('P', 'tavern')]) }))
    expect(rows.filter((r) => r.kind === 'item').length).toBe(4000)
    expect(ROW_PX).toBe(30)
  })
  it('没有分类列的层保持两级', () => {
    const l = layer({ id: 'Q', fields: { name: 'name' }, features: [pt('1', { name: 'a' }), pt('2', { name: 'b' })] })
    const rows = flatRows([l], { ...ctx(), colors: new Map(), open: new Set(['Q']) })
    expect(rows.map((r) => r.kind)).toEqual(['layer', 'item', 'item'])
  })
  it('搜索：要素名命中自动展开所在层和分类；分类名命中留整类；层名命中留整层', () => {
    const l = mk(9)
    const byItem = flatRows([l], ctx({ q: '点4' }))
    expect(byItem.map((r) => r.kind)).toEqual(['layer', 'cat', 'item'])
    expect(byItem.at(-1)).toMatchObject({ kind: 'item', item: { name: '点4' } })
    const byCat = flatRows([l], ctx({ q: 'temple' }))
    expect(byCat.filter((r) => r.kind === 'cat').map((r) => (r.kind === 'cat' ? r.cat.name : ''))).toEqual(['temple']) // 分类名命中 = 留这一整类（点开才列要素）
    expect(flatRows([l], ctx({ q: '地点' })).map((r) => r.kind)).toEqual(['layer'])
  })
  it('分类勾选：取消一类 = 父框短横线；画布过滤同一份；未分类也能单独取消', () => {
    const l = mk(9)
    const hidden = new Set([catHiddenKey('P', 'temple'), catHiddenKey('P', null)])
    expect(triOfLayer(l, hidden).layer).toBe('mixed')
    expect(triOfLayer(l, new Set(['P'])).layer).toBe('off')
    const temple = l.features.find((f) => f.properties.cat === 'temple')!, none = l.features.find((f) => !f.properties.cat)!, tav = l.features.find((f) => f.properties.cat === 'tavern')!
    expect(isFeatureHidden(hidden, l, temple)).toBe(true)
    expect(isFeatureHidden(hidden, l, none)).toBe(true)
    expect(isFeatureHidden(hidden, l, tav)).toBe(false)
    expect(catHiddenKey('P', null)).toBe(hiddenKey('P', UNCATEGORIZED))
  })
})

describe('图层设置：候选列、样例、统计；列设置写在这层的设置上', () => {
  const l = layer({ id: 'G', fields: { name: 'name', category: 'type', icon: 'icon' }, meta: { fields: ['name', 'type', 'icon'], icons: { dir: '', files: [{ path: 'icons/a.webp', asset: asset('a') }] } } as unknown as MapLayer['meta'],
    features: [pt('1', { name: 'A', type: 'Tavern', icon: 'icons/a.webp', _style: { color: '#fff' } }), pt('2', { name: 'B', type: 'Inn', icon: 'icons/none.webp' }), pt('3', { name: 'C', type: '', icon: null })] })
  it('候选列按原文件顺序全部列出，不列插件内部字段；样例最多 3 个不同值；有值条数照实', () => {
    const c = fieldCandidates(l)
    expect(c.map((x) => x.name)).toEqual(['name', 'type', 'icon'])
    expect(c.find((x) => x.name === 'type')).toMatchObject({ samples: ['Tavern', 'Inn'], filled: 2 })
  })
  it('统计：分类 = 分成几类、几条没值；图标 = 能用 / 空 / 找不到（列出是哪些）', () => {
    expect(fieldStat(l, 'category', 'type')).toMatchObject({ read: 3, filled: 2, empty: 1, kinds: 2 })
    const st = fieldStat(l, 'icon', 'icon', (f) => String(f.properties.name))!
    expect([st.usable, st.empty, st.missing]).toEqual([1, 1, [{ id: '2', name: 'B', value: 'icons/none.webp' }]])
  })
  const raw = (): Record<string, unknown> => ({ sources: [{ id: 's1', name: 'x.geojson', batch: 'b', reader: 'geojson', entry: 'x.geojson', deps: [], open: {}, view: {}, files: [{ hash: H('1'), name: 'x.geojson', path: 'x.geojson', size: 1, mime: 'application/json', asset: asset('1', 'geojson') }], uses: [{ as: 'data', scene: 'sc' }] }] })
  it('来源层：分类列 / 图标列记在这张图的子层设置里；空串 = 明确不用；undefined 回到作者设定', () => {
    const id = sourceLayerId('s1', 'data:sc:', 'features')
    const a = setLayerSpatial(raw(), [id], { category: 'type', icon: 'icon' }) as { sources: Array<{ uses: Array<{ view: Record<string, unknown> }> }> }
    expect(a.sources[0]!.uses[0]!.view.features).toEqual({ category: 'type', icon: 'icon' })
    const b = setLayerSpatial(a, [id], { icon: '' }) as typeof a
    expect(b.sources[0]!.uses[0]!.view.features).toEqual({ category: 'type', icon: '' })
    const c = setLayerSpatial(b, [id], { category: undefined, icon: undefined }) as typeof a
    expect(c.sources[0]!.uses[0]!.view).toBeUndefined()
  })
  it('旧导入层：写在图层自己的 fields 上', () => {
    const r = setLayerSpatial({ layers: [{ id: 'L1', scene: 's', name: 'L', kind: 'place', data: { type: 'FeatureCollection', features: [] }, fields: { name: 'name' } }] }, ['L1'], { category: 'k', icon: 'i' }) as { layers: Array<{ fields: unknown }> }
    expect(r.layers[0]!.fields).toEqual({ name: 'name', category: 'k', icon: 'i' })
  })
  it('统一视图：设置里的分类列 / 图标列进 fields，来源的文件和 KML 图标样式进 meta.icons，用户改过的记在 fieldSet', () => {
    const doc = { ...raw().sources as never[] }[0] as never as import('../../src/core/map/sources/records').SourceDoc
    const s = { ...doc, uses: [{ as: 'data' as const, scene: 'sc', view: { placemarks: { category: 'tychType', icon: '' } } }] }
    const loaded: LoadedSource = {
      key: 'k', problems: [], root: { pack: [{ name: 'icons/a.webp', size: 1 }, { name: 'doc.kml', size: 2 }] },
      items: [{ key: 'placemarks', name: 'placemarks', kind: 'KML Placemark', what: 'thing', count: 1, detail: { iconStyles: { a: { href: 'icons/a.webp', pack: 'icons/a.webp' } } } }],
      objects: new Map([['placemarks', [{ item: 'placemarks', id: '1', value: { type: 'Feature', geometry: { type: 'Point', coordinates: [1, 2] }, properties: { styleUrl: '#a', tychType: 'Tavern' } } }]]]),
    }
    const [v] = sourceViews({ ...s, entry: 'doc.kmz', files: [{ ...s.files[0]!, path: 'doc.kmz', asset: asset('7', 'kmz') }] }, loaded, ['placemarks'])
    expect(v!.fields).toMatchObject({ category: 'tychType', icon: '' })
    expect(v!.meta?.fieldSet).toEqual({ category: 'tychType', icon: '' })
    expect(v!.meta?.author).toEqual({ icon: 'kml' })
    expect(v!.meta?.icons).toMatchObject({ pack: asset('7', 'kmz'), packNames: ['icons/a.webp'], styles: { a: { href: 'icons/a.webp' } } })
    // 「不用」图标列 → 不再用作者样式
    expect(originIcon(v!, v!.features[0]!)).toBeNull()
  })
})
