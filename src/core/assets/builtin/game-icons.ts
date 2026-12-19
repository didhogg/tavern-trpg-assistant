// 内置图标包 Game-icons（game-icons.net，官方仓库整包，CC BY 3.0 / 部分 CC0）：随插件带，离线可用；目录是懒加载模块，用到才加载，不进首屏。
//   每个图标的作者 = 官方仓库里它所在的作者文件夹（官方做法）；作者清单与许可见官方 license.txt，集中展示在 设置 › 关于 › 第三方资源与许可。
export const GAME_ICONS_PACK = 'game-icons'

export interface GameIconAuthor { name: string; url: string; license: string }
export interface GameIconsCatalog {
  names: string[]
  svgOf(name: string): string | null
  authorOf(name: string): GameIconAuthor | null
  authors: GameIconAuthor[]
  commit: string
}

let loading: Promise<GameIconsCatalog> | null = null
/** 加载目录（只加载一次；失败不缓存，下次再试）。名字里 ~ 后面是同名图标的作者文件夹，显示时去掉。 */
export function loadGameIcons(): Promise<GameIconsCatalog> {
  loading ??= import('./game-icons.generated').then((m) => {
    const authors = m.GAME_ICONS_AUTHORS.map(([name, url, license]): GameIconAuthor => ({ name, url, license }))
    const by = new Map(m.GAME_ICONS.map((r) => [r[0], r] as const))
    return {
      names: m.GAME_ICONS.map((r) => r[0]), authors, commit: m.GAME_ICONS_COMMIT,
      svgOf: (name) => { const r = by.get(name); return r ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="currentColor">${r[2]}</svg>` : null },
      authorOf: (name) => { const r = by.get(name); return r ? authors[r[1]] ?? null : null },
    }
  }, (e: unknown) => { loading = null; throw e })
  return loading
}
export const gameIconLabel = (name: string): string => name.replace(/~.*$/, '')
