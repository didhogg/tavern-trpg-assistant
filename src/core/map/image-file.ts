// 一张图片当底图（P8-F3 数据地基修复）：ImageImport = 落地时交给场景写入口的底图（导入放置算出来的：content/import.ts placementOf）。
//   src = 资产库地址；georef = 文件自带的地理配准。读图片走统一导入（sources/registry 登记的图片读取器），这里只剩类型。
export interface ImageImport { kind: 'image'; name: string; width: number; height: number; src: string; bytes: number; type: string; georef?: import('./georef').Georef }
