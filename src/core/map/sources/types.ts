// 地图原件与来源记录（P8-F F1，格式勘测 v2 §7，驾驶员 12-14 批：原件表 + 来源记录两张）。
//   原件：一次导入的一组文件，字节按哈希存进资产库（blobs），这里只记原名、原相对路径、哈希。
//   来源：一个读取入口一条（一个工程 / 一个单独文件）；读法参数只记「怎么读」，不改数据；坐标系不另存（原件里有，读取器读出）。
//   读取器读出的目录、对象都在可丢弃的缓存里（cache-db.ts），不进存档。

/** 原件表的一行。path = 导入时的原相对路径（文件夹 / zip 里的位置），工程引用靠它对上。 */
import type { Georef } from '../georef'

export interface OriginalFile {
  hash: string
  name: string
  path: string
  size: number
  mime: string
  /** 资产库地址 trpg-asset/<hash>.<原扩展名>（导出存档时 collectAssetHashes 靠它把原件一起带走）。 */
  asset: string
}

/**
 * 原件用作什么：一份原件可以有多种用途（同时当底图和数据，挂在不同的图 / 层级）。
 * notes（驾驶员 12-15）：日志这类独立内容进本战役笔记库（不挂地图，没有 scene / level）；日志原件靠这个用途留在战役里。
 *   地图只「指向」笔记（要素属性 note、场景里的 FVTT 地图笔记标记），不把笔记搬进地图。
 * pack（单元 3 · B2）：模组包里没转成地图和笔记的其余资料，原样收着，不挂地图（没有 scene / level）；同包最后一张图删掉时一起删。
 * table（支线 2）：里面的列表当表看、当表改。一份来源只有一条；scene 只说明它跟着哪张图，没有 = 独立的表，不挂在任何图上。
 */
export interface SourceUse {
  as: 'base' | 'data' | 'notes' | 'table' | 'pack'
  scene?: string
  level?: string
  /** VTT 来源才写（单元 3A §5.7）：root = 整张建出来的（只有它能被覆盖）；fragment = 拆出、搬出的部分；attachment = 额外挂上来的。没写 = 早先的存档。 */
  origin?: 'root' | 'fragment' | 'attachment'
  /** 只写在 root 上：这张整图的固定编号。覆盖不换；复制到别处换新号。一栋楼由几份 UVTT 拼成的写同一个。 */
  instance?: string
  /** 只写在 fragment 上：从哪张整图拆出来、原来是哪一层（覆盖时跟着换号）。 */
  from?: { instance: string; level: string }
  /**
   * 这份来源里只有哪一部分属于这张图（FVTT 导出里的场景 _id）：同一份 FVTT 来源可以挂到好几张图（一批导入多张图），
   * 各张图只显示自己场景名下的内嵌集合（图钉、墙、灯…），不串。没写（旧导入）= 照旧，来源里全部子层都出。
   */
  part?: string
  /** 这份来源自己的位置（图片像素 ↔ 数据坐标）：只在同一层叠了几份位置不同的东西时写；没写 = 用这一层的配准。
   *  图幅像素数据（coords = pixel）上 source = user-range 的一份 = 用户挑的「上下翻过来」，views.ts 换算图幅时读。 */
  place?: Georef
  /**
   * 这张图上的子层设置（F3 收尾，驾驶员 12-14：地图用途设置默认只影响当前地图）：显示、显示名、样式、附近、位置链、名称字段、坐标解释、移除。
   * 来源记录顶层的 view 是更早写的（来源级），读的时候当这一层的默认值，不丢、不覆盖。
   */
  view?: Record<string, LayerSetting>
}

/**
 * 数据在哪里（P8-1 架构 §3 第 8 条，驾驶员 12-15 批，可选）：和格式（reader）、用途（uses）互不决定。
 *   没写 = asset：原件已在本机资产库（按哈希，原件表 files），这是现有全部来源的情况，不重复保存。
 *   url：在线文件。拿到的字节照样按哈希进资产库成原件，这里记它从哪来（刷新 / 重新下载用）；交同一个读取器读。
 *   service：在线地图服务（瓦片、按范围 / 缩放取的接口）。按需动态读，不强制下载成一个文件，原件表可以是空的。
 *   library：资料库里已安装资料的引用（包 + 条目），原件取自资料库。
 *   auth：访问凭据只记本机凭据的编号，密钥 / 临时授权本身不进存档和地图包（shareableLocation 去掉编号）。
 */
export type SourceLocation =
  | { kind: 'asset' }
  | { kind: 'url'; url: string; auth?: { ref: string } }
  | { kind: 'service'; protocol: string; url: string; auth?: { ref: string }; options?: Record<string, unknown> }
  | { kind: 'library'; pack: string; ref: string }

export interface SourceRecord {
  id: string
  /** 数据在哪里（见 SourceLocation；没写 = 本机资产库）。 */
  location?: SourceLocation
  /** 读取器登记名（registry.ts）。 */
  reader: string
  /** 入口文件（按 path 指原件表）。 */
  entry: string
  /** 入口用到的其他原件（工程引用的数据、.prj / .aux.xml 等），按 path 指原件表。 */
  deps: string[]
  /** 读法参数（只记怎么读：表名、筛选条件、CSV 经纬列…）；没有就是空。 */
  open: Record<string, unknown>
  uses: SourceUse[]
  /** 子层设置（原子层编号 → 设置），用户改了才有；原件里的默认值不抄过来。 */
  view: Record<string, LayerSetting>
}

/**
 * 一个子层的设置（F3，驾驶员 12-14 批）：显示开关和空间计算各管各的。
 *   nearby：参与附近查询；chain：参与位置链（当「所在范围」）；name：名称字段（只指一列，不改原属性和字段名）。
 *   没写 = 按默认（见 core/map/content/settings.ts）。
 */
export interface LayerSetting {
  visible?: boolean
  order?: number
  nearby?: boolean
  chain?: boolean
  name?: string
  /** 分类列（P8-5A B4）：用户指定哪一列当分类；只记列名，不改原属性。没写 = 不分类（不猜列名）。 */
  category?: string
  /** 图标列（P8-5A B4）：用户指定哪一列的值是图标图片路径 / 网址；只记列名。没写 = 不从列取图标（不猜列名）。 */
  icon?: string
  /** 用户指定的列指向（只写在来源顶层的 view 里，不分哪张图）；登记里写好的不抄进来。 */
  refs?: TableRef[]
  /** 用户给这个子层起的名字（不改原件里的名字）。 */
  label?: string
  /** 显示样式（颜色、透明度…），只管画，不进原件。 */
  style?: Record<string, unknown>
  /** 用户从这张图上删掉了这个子层（原件、其余子层、对原对象的修改、笔记挂接都不动，去掉这个标记 = 还原）。 */
  removed?: boolean
  /** 底图子层：这张是哪一张底图的备用（同一张图的另一份，不叠上去；本地缺块、级别不够时用）。指的那张不在这一层了 = 当没写。 */
  backupOf?: { source: string; item: string }
  /** 从回收站彻底删除（驾驶员 12-15 批准）：这张图上不再显示、不进回收站、不能还原。原件、同来源的其余子层、别的图、共用的修改、笔记都不动。 */
  purged?: boolean
  /**
   * 坐标怎么解释（用户明确指定，不按数值大小猜）：
   *   没写 / 'data' = 数据自己的坐标，经楼层配准换成像素（配准由图片自带、用户按范围或控制点指定）；
   *   'pixel' = 数据坐标就是这张图的场景像素（左上角原点、向下为正）。原件坐标不改。
   */
  coords?: 'data' | 'pixel'
  /** 坐标表的坐标列（设计 §9.3，三项设置）：只有「表、没有几何」的层用。横列、纵列的列名 + 坐标类型（pixel 地图像素 / lnglat 先经度后纬度 / latlng 先纬度后经度）；三项齐了每行才换成点，没选 = 只能查表。 */
  xCol?: string
  yCol?: string
  coordType?: 'pixel' | 'lnglat' | 'latlng'
}

/** 一次导入：原件表 + 由它生成的来源记录。 */
export interface SourceSet {
  files: OriginalFile[]
  sources: SourceRecord[]
}

/**
 * 这一项是什么（只由读取器报，放到哪由 content/home.ts 定）：structure 地图结构（场景、文件夹、章节）；picture 画面；article 文章；
 *   thing 东西（有没有位置另看）；foreign 和二维地图无关（角色、物品、宏、文档、三维模型）。
 */
export type What = 'structure' | 'picture' | 'article' | 'thing' | 'foreign'

/** 读取器读出的一项内容（图层 / 表 / 栅格 / 场景物件组…），原样字段放 detail。 */
export interface CatalogItem {
  /** 原子层编号（照格式自己的：gpkg 表名、QGIS 图层 id、UVTT 字段名…）。 */
  key: string
  name: string
  /** 读取器自己的种类说法（GDAL 的 vector / raster / attributes，QGIS 的图层类型…），不归并。 */
  kind: string
  what: What
  /** 对象数；栅格等没有对象的为 null。 */
  count: number | null
  /** 读取器给出的原样结构（字段和类型、坐标系、地理变换、波段、原始节点…）。 */
  detail: Record<string, unknown>
  /** 读不了的部分如实写（例如工程里 GDAL 执行不了的筛选条件），不拿整表冒充。 */
  problems?: string[]
}

export interface Catalog {
  reader: string
  readerVersion: string
  items: CatalogItem[]
  /** 整个来源级别的说明（缺依赖、未开放能力…）。 */
  problems: string[]
  /** 原样结构的顶层（例如 QGIS 工程整棵 XML 树、UVTT 顶层字段），读取器决定放什么，不删内容。 */
  root?: unknown
}

/** 缓存里的一个对象：原编号 + 读取器给出的原样内容。 */
export interface SourceObject {
  item: string
  id: string
  value: unknown
  /** 附属资料里说同一个东西的那几行（来自哪份文件、哪个列表、原样内容）。原属性不动，两边都给。 */
  extra?: RecordExtra[]
}
/** at = 是哪份文件的哪个子层的哪一行（同一批里按路径找）：有它就能找到那张表现在的值；以前读好的没有。 */
export interface RecordExtra { file: string; list: string; value: Record<string, unknown>; at?: { path: string; item: string; id: string } }
/** 用户指定的「这一列指向谁」（来源顶层 view[子层].refs）。 */
export interface TableRef { col: string; to: { source: string; item: string } }
