// QGIS 数据源写法的读法，照 QGIS 官方源码逐段移植（驾驶员 12-14 批改良乙：允许按官方源码写工程结构访问 / 接线代码）。
//   decodeOgrUri   ← src/core/providers/ogr/qgsogrprovidermetadata.cpp  QgsOgrProviderMetadata::decodeUri
//   cleanSubset    ← src/core/providers/ogr/qgsogrproviderutils.cpp     QgsOgrProviderUtils::cleanSubsetString
//   subsetIsSql    ← 同上 QgsOgrProviderUtils::setSubsetString：以 SELECT / WITH 开头 = ExecuteSQL，否则 = OGR_L_SetAttributeFilter
//   readPath       ← src/core/qgspathresolver.cpp QgsPathResolver::readPath 的相对路径部分（./ 与 ../ 相对工程文件所在目录）
//   筛选本身交给 GDAL 执行；这里只按 QGIS 的规矩把字符串拆开，不解释表达式。

export interface OgrUri {
  path: string
  layerName?: string
  layerId?: number
  subset?: string
  geometryType?: string
  uniqueGeometryType?: string
  openOptions: string[]
  credentialOptions: Record<string, string>
  authcfg?: string
  vsiPrefix?: string
  vsiSuffix?: string
}

/** QgsGdalUtils::vsiPrefixForPath 认的前缀（文件类）。 */
const VSI = ['/vsizip/', '/vsitar/', '/vsigzip/', '/vsi7z/', '/vsirar/']

export function decodeOgrUri(uri: string): OgrUri {
  let path = uri
  const out: OgrUri = { path: '', openOptions: [], credentialOptions: {} }
  const auth = / authcfg='([^']+)'/.exec(path)
  if (auth) { path = path.slice(0, auth.index) + path.slice(auth.index + auth[0].length); out.authcfg = auth[1] }

  const vsi = VSI.find((p) => path.toLowerCase().startsWith(p))
  if (vsi) {
    out.vsiPrefix = vsi
    path = path.slice(vsi.length)
    const m = /(?:\.zip|\.tar|\.gz|\.tar\.gz|\.tgz)([^|]+)/.exec(path)
    if (m) { out.vsiSuffix = m[1]; const at = m.index + m[0].length - m[1].length; path = path.slice(0, at) + path.slice(at + m[1].length) }
  }

  if (path.includes('|')) {
    const cut = (re: RegExp): RegExpExecArray | null => { const m = re.exec(path); if (m) path = path.slice(0, m.index) + path.slice(m.index + m[0].length); return m }
    const g = cut(/\|geometrytype=([a-zA-Z0-9]*)/i); if (g) out.geometryType = g[1]
    const u = cut(/\|uniqueGeometryType=([a-z]*)/i); if (u) out.uniqueGeometryType = u[1]
    const n = cut(/\|layername=([^|]*)/i); if (n) out.layerName = n[1]
    const id = cut(/\|layerid=([^|]*)/i); if (id) out.layerId = Number.parseInt(id[1]!, 10)
    for (let m = cut(/\|option:([^|]*)/); m; m = cut(/\|option:([^|]*)/)) out.openOptions.push(m[1]!)
    for (let m = cut(/\|credential:([^|]*)/); m; m = cut(/\|credential:([^|]*)/)) { const kv = /(.*?)=(.*)/.exec(m[1]!); if (kv) out.credentialOptions[kv[1]!] = kv[2]! }
    // QGIS：其余已知标签都拆掉以后，|subset= 到结尾整段都是筛选条件（里面可以有 | 和换行）
    const s = cut(/\|subset=([\s\S]*)$/); if (s) out.subset = s[1]
  }
  out.path = path
  return out
}

/** 去掉 -- 注释（字面量里的不算），首尾空白去掉。 */
export function cleanSubset(subset: string): string {
  const lines = subset.split('\n').filter((line) => !line.startsWith('--')).map((line) => {
    let inLiteral = false
    let quote = ' '
    for (let i = 0; i < line.length; i++) {
      const c = line[i]!
      if (!inLiteral && (c === "'" || c === '"')) { inLiteral = true; quote = c }
      else if (inLiteral && c === quote && line[i - 1] !== '\\') { inLiteral = false; quote = ' ' }
      if (!inLiteral && line.slice(i).startsWith('--')) return line.slice(0, i)
    }
    return line
  })
  return lines.join('\n').trim()
}

export const subsetIsSql = (clean: string): boolean => /^(SELECT|WITH) /i.test(clean)

/** 工程里的相对路径 → 导入时的相对路径（工程文件所在目录为基准）。不是相对路径的原样交回、标 absolute。 */
export function readPath(projectPath: string, src: string): { path: string; absolute: boolean } {
  if (!src.startsWith('./') && !src.startsWith('../')) return { path: src, absolute: true }
  const base = projectPath.split('/').slice(0, -1)
  for (const part of src.split('/')) {
    if (part === '.' || part === '') continue
    if (part === '..') base.pop(); else base.push(part)
  }
  return { path: base.join('/'), absolute: false }
}
