// 3D 模型与瓦片包、FlatGeobuf（P8-F）：各用格式作者 / 官方的读取库，只读结构，不做三维展示。
//   glTF / GLB：glTF-Transform（完整读 glTF 文档：场景、节点、网格、材质、贴图、动画、扩展、原坐标与单位不改）；外部 .bin / 贴图是依赖。
//   STL / OBJ / PLY：three 对应读取器（网格原样：顶点数、属性、包围盒）。
//   PMTiles：pmtiles 官方库（头、JSON 说明、目录里每张瓦片的编号）；瓦片字节按需从原件读，不进缓存。
//   FlatGeobuf：flatgeobuf 官方库（头里的字段定义、坐标系，逐个要素；编号 = 原文件里的顺序号，格式本身没有要素编号）。
import { bytesOf, entryFiles, putObjects, type Builder } from '../build-core'

export const buildGltf: Builder = async (ctx, key, src) => {
  const { WebIO } = await import('@gltf-transform/core')
  const { entry, siblings } = await entryFiles(ctx, src)
  const io = new WebIO()
  const problems: string[] = []
  let doc
  if (/\.glb$/i.test(entry.path)) doc = await io.readBinary(new Uint8Array(await entry.file.arrayBuffer()))
  else {
    const json = JSON.parse(await entry.file.text()) as { buffers?: Array<{ uri?: string }>; images?: Array<{ uri?: string }> }
    const base = entry.path.split('/').slice(0, -1)
    const resources: Record<string, Uint8Array<ArrayBuffer>> = {}
    for (const u of [...(json.buffers ?? []), ...(json.images ?? [])].map((x) => x.uri).filter((x): x is string => !!x && !x.startsWith('data:'))) {
      const f = siblings.find((s) => s.path === [...base, u].join('/'))
      if (f) resources[u] = new Uint8Array(await f.file.arrayBuffer()) as Uint8Array<ArrayBuffer>; else problems.push(`缺外部资源：${u}`)
    }
    doc = await io.readJSON({ json: json as never, resources })
  }
  const root = doc.getRoot()
  const meshes = root.listMeshes().map((m, i) => ({ id: i, value: { name: m.getName(), primitives: m.listPrimitives().map((p) => ({ mode: p.getMode(), attributes: Object.fromEntries(p.listSemantics().map((s) => { const a = p.getAttribute(s)!; return [s, { count: a.getCount(), type: a.getType(), componentType: a.getComponentType(), min: a.getMinNormalized([]), max: a.getMaxNormalized([]) }] })), indices: p.getIndices()?.getCount() ?? null, material: p.getMaterial()?.getName() ?? null })) } }))
  const nodes = root.listNodes().map((n, i) => ({ id: i, value: { name: n.getName(), translation: n.getTranslation(), rotation: n.getRotation(), scale: n.getScale(), mesh: n.getMesh()?.getName() ?? null, children: n.listChildren().map((c) => c.getName()) } }))
  await putObjects(ctx, key, 'meshes', meshes)
  await putObjects(ctx, key, 'nodes', nodes)
  const asset = root.getAsset()
  return {
    items: [
      { key: 'meshes', name: 'meshes', kind: 'glTF mesh', family: 'base', count: meshes.length, detail: {} },
      { key: 'nodes', name: 'nodes', kind: 'glTF node', family: 'base', count: nodes.length, detail: {} },
    ],
    problems,
    root: { asset, scenes: root.listScenes().map((s) => ({ name: s.getName(), nodes: s.listChildren().map((c) => c.getName()) })), materials: root.listMaterials().map((m) => m.getName()), textures: root.listTextures().length, animations: root.listAnimations().length, extensionsUsed: root.listExtensionsUsed().map((e) => e.extensionName) },
  }
}

export const buildMesh: Builder = async (ctx, key, src) => {
  const ext = src.entry.split('.').pop()!.toLowerCase()
  const bytes = await bytesOf(ctx, src.entry)
  const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
  const groups: Array<{ name: string; geometry: import('three').BufferGeometry }> = []
  if (ext === 'stl') { const { STLLoader } = await import('three/examples/jsm/loaders/STLLoader.js'); groups.push({ name: 'stl', geometry: new STLLoader().parse(buf) }) }
  else if (ext === 'ply') { const { PLYLoader } = await import('three/examples/jsm/loaders/PLYLoader.js'); groups.push({ name: 'ply', geometry: new PLYLoader().parse(buf) }) }
  else if (ext === 'obj') {
    const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js')
    const obj = new OBJLoader().parse(new TextDecoder().decode(bytes))
    obj.traverse((o) => { const m = o as unknown as { geometry?: import('three').BufferGeometry; name: string }; if (m.geometry) groups.push({ name: m.name, geometry: m.geometry }) })
  } else throw new Error(`没有 ${ext} 的读取器`)
  const objs = groups.map((gr, i) => {
    gr.geometry.computeBoundingBox()
    const b = gr.geometry.boundingBox!
    return { id: i, value: { name: gr.name, attributes: Object.fromEntries(Object.entries(gr.geometry.attributes).map(([k, a]) => [k, { count: a.count, itemSize: a.itemSize }])), index: gr.geometry.index?.count ?? null, box: { min: b.min.toArray(), max: b.max.toArray() } } }
  })
  await putObjects(ctx, key, 'meshes', objs)
  return { items: [{ key: 'meshes', name: 'meshes', kind: `${ext} mesh`, family: 'base', count: objs.length, detail: {} }], problems: [], root: {} }
}

export const buildPmtiles: Builder = async (ctx, key, src) => {
  const { PMTiles, tileIdToZxy } = await import('pmtiles')
  const { entry } = await entryFiles(ctx, src)
  // pmtiles 的 Source 接口（官方库定义）：按字节范围取；直接读原件字节，不包成 Blob
  const bytes = new Uint8Array(await entry.file.arrayBuffer())
  const source = { getKey: () => src.entry, getBytes: async (offset: number, length: number) => ({ data: bytes.slice(offset, offset + length).buffer as ArrayBuffer }) }
  const p = new PMTiles(source)
  const h = await p.getHeader()
  const tiles: Array<{ id: string; value: unknown }> = []
  const walk = async (offset: number, length: number, depth: number): Promise<void> => {
    const dir = await p.cache.getDirectory(source, offset, length, h)
    for (const e of dir) {
      if (e.runLength === 0) { if (depth < 4) await walk(h.leafDirectoryOffset + e.offset, e.length, depth + 1) }
      else for (let i = 0; i < e.runLength; i++) { const [z, x, y] = tileIdToZxy(e.tileId + i); tiles.push({ id: `${z}/${x}/${y}`, value: { tileId: e.tileId + i, offset: e.offset, length: e.length } }) }
    }
  }
  await walk(h.rootDirectoryOffset, h.rootDirectoryLength, 0)
  await putObjects(ctx, key, 'tiles', tiles)
  const metadata = await p.getMetadata().catch((e: unknown) => ({ error: String(e) }))
  return { items: [{ key: 'tiles', name: 'tiles', kind: `PMTiles 瓦片类型 ${h.tileType}`, family: 'base', count: tiles.length, detail: { header: h } }], problems: [], root: { metadata } }
}

export const buildFlatgeobuf: Builder = async (ctx, key, src) => {
  const { deserialize } = await import('flatgeobuf/geojson')
  const bytes = await bytesOf(ctx, src.entry)
  let header: unknown = null
  const feats: Array<{ id: string; value: unknown }> = []
  let i = 0
  for await (const f of deserialize(bytes, { headerMetaFn: (h: unknown) => { header = h } } as never)) feats.push({ id: `#${i++}`, value: f })
  await putObjects(ctx, key, 'features', feats)
  return { items: [{ key: 'features', name: 'features', kind: 'FlatGeobuf', family: 'data', count: feats.length, detail: { header } }], problems: [], root: {} }
}
