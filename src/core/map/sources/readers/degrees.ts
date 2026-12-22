// 坐标是不是都落在经纬度的范围里（±180 / ±90）。只在格式规范或列名已经说是经纬度时用来核对，单凭数值大小不算依据。
export function inDegrees(geometries: readonly unknown[]): boolean {
  let any = false
  const walk = (v: unknown): boolean => {
    if (Array.isArray(v)) {
      if (typeof v[0] === 'number') { any = true; return Math.abs(v[0]) <= 180 && Math.abs(Number(v[1])) <= 90 }
      return v.every(walk)
    }
    if (v && typeof v === 'object') { const g = v as { coordinates?: unknown; geometries?: unknown }; return walk(g.coordinates ?? g.geometries ?? []) }
    return true
  }
  return geometries.every(walk) && any
}
