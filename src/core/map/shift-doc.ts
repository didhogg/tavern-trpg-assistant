// 画布坐标换成存档坐标：灯是一个点；区域是它的每个形状。
type Doc = Record<string, unknown> & { _id: string }

export function shiftDoc(field: 'lights' | 'regions', d: Doc, by: { x: number; y: number }): Doc {
  const move = (n: unknown, k: number): number => (typeof n === 'number' ? n + k : k)
  if (field === 'lights') return { ...d, x: move(d.x, by.x), y: move(d.y, by.y) }
  const shapes = Array.isArray(d.shapes) ? d.shapes as Array<Record<string, unknown>> : []
  return { ...d, shapes: shapes.map((s) => (Array.isArray(s.points) ? { ...s, points: (s.points as number[]).map((n, i) => n + (i % 2 ? by.y : by.x)) } : { ...s, x: move(s.x, by.x), y: move(s.y, by.y) })) }
}
