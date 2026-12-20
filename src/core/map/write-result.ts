// 写入结果（P8-5D 步骤1，规划裁决）：改地图上的东西，结果必须能分清「成功 / 没变化 / 只读 / 对象不存在 / 校验不过 / 提交失败」，
//   不许找不到对象或只读就悄悄 return、界面还提示成功。成功和没变化交回 WriteResult；其余四种抛 WriteError（带 status），调用方照样 try / catch 显示 message。
export type WriteFailure = 'readOnly' | 'notFound' | 'invalid' | 'failed'
export interface WriteResult {
  /** ok = 写进去了；unchanged = 要写的和现在的一样，什么都没写（不入撤销记录）。 */
  status: 'ok' | 'unchanged'
  /** 写完后这个对象的键。独立落点被分离成副本时图层编号会换，调用方用它替换手里旧的键。 */
  key?: string
  /** 要告诉用户的话（分离了独立副本、另一处的位置可能对不上……）。 */
  notes: string[]
}
export class WriteError extends Error {
  constructor(readonly status: WriteFailure, message: string) { super(message); this.name = 'WriteError' }
}
export const unchanged = (key?: string): WriteResult => ({ status: 'unchanged', ...(key ? { key } : {}), notes: [] })
export const written = (key?: string, notes: string[] = []): WriteResult => ({ status: 'ok', ...(key ? { key } : {}), notes })
