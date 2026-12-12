// 地图导入登记表（P8-1；决定 F：导入按本质五类归并，P8-0 报告 §9.3）。每种格式登记一项：认不认得、怎么读、读出合同里的哪几块。
// P8-1 只登记「甲 单张底图」的图片；P8-2 起往这里加瓦片包 / GeoJSON 家族 / 互动地图包，P8-6 加 VTT 场景——界面只认登记表，不写死格式。
import { isImageFile, readImageInfo } from './image-read'

/** 甲类：一张底图。src = 存好的图片地址（图片表 trpg-asset/… 或原链接）。 */
export interface ImageImport { kind: 'image'; name: string; width: number; height: number; src: string; bytes: number; type: string }
export type MapImport = ImageImport

export interface ImportContext {
  /** 把图片字节存进图片表，交回地址；类型不认 = null。 */
  storeBytes(bytes: Uint8Array, mime: string): Promise<string | null>
}

/** 导入前给弹窗预览的信息（不存任何东西）。 */
export interface ImportPreview { name: string; width: number; height: number; bytes: number; type: string }

export interface MapImporter {
  id: string
  /** 给人看的格式名（导入弹窗「认出：…」）。 */
  label: string
  /** 认得这个文件吗（只看名字和类型，不读内容）。 */
  accepts(file: { name: string; type: string }): boolean
  /** 读出预览信息（尺寸等），不存图片：用户取消就什么都没留下。 */
  inspect(file: Blob & { name: string }): Promise<ImportPreview>
  /** 真正导入：存好图片，交回合同要的东西。 */
  read(file: Blob & { name: string }, ctx: ImportContext): Promise<MapImport>
}

const baseName = (name: string): string => name.replace(/\.[^.]+$/, '') || name

export const MAP_IMPORTERS: readonly MapImporter[] = [
  {
    id: 'image',
    label: '图片',
    accepts: (f) => isImageFile(f.name, f.type),
    async inspect(file) {
      const info = await readImageInfo(file, file.name)
      return { name: baseName(file.name), width: info.width, height: info.height, bytes: info.bytes, type: info.type }
    },
    async read(file, ctx) {
      const info = await readImageInfo(file, file.name)
      const src = await ctx.storeBytes(new Uint8Array(await file.arrayBuffer()), info.type)
      if (!src) throw new Error(`这个图片类型还不能导入：${info.type || file.name}`)
      return { kind: 'image', name: baseName(file.name), width: info.width, height: info.height, src, bytes: info.bytes, type: info.type }
    },
  },
]

/** 找认得这个文件的导入项；都不认 = null（界面显示「这个格式还不能导入」）。 */
export function importerFor(file: { name: string; type: string }): MapImporter | null {
  return MAP_IMPORTERS.find((i) => i.accepts(file)) ?? null
}
