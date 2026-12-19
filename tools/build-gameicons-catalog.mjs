// npm run assets:gameicons -- <官方仓库解压目录>：从 game-icons/icons 官方仓库（CC BY 3.0 / 部分 CC0）生成素材库「内置」图标目录。
//   取法：curl -L https://codeload.github.com/game-icons/icons/tar.gz/<提交号> | tar xz，把解压出的目录传进来（提交号写在产物头部，换版本时改 GAME_ICONS_COMMIT）。
//   产物是一个懒加载模块：每个图标 = [名字, 作者序号, SVG 内部内容]（viewBox 0 0 512 512，fill=currentColor）；作者清单来自官方 license.txt，
//   每个图标的作者 = 它所在的作者文件夹（官方做法：每个子文件夹对应一位贡献者）。整包生成，不逐个处理。
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const COMMIT = '82d948812bfe3f269ef8f731dcdb07b08160edc4'
const dir = process.argv[2]
if (!dir) throw new Error('用法：node tools/build-gameicons-catalog.mjs <game-icons 官方仓库解压目录>')
const root = fileURLToPath(new URL('../', import.meta.url))

// 官方许可清单：「- 名字, 链接」，行尾 " - CC0" 表示该作者的图是 CC0
const lic = await readFile(`${dir}/license.txt`, 'utf8')
const people = lic.split('\n').filter((l) => l.startsWith('- ')).map((l) => {
  const m = /^- (.+?)(?:, (\S+))?(?: - (CC0))?\s*$/.exec(l)
  return { name: m[1].trim(), url: m[2] ?? '', license: m[3] ?? 'CC BY 3.0' }
})
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const authors = []
const authorOf = new Map()
const unmatched = []
for (const slug of (await readdir(dir, { withFileTypes: true })).filter((e) => e.isDirectory() && !e.name.startsWith('.') && e.name !== 'badges').map((e) => e.name).sort()) {
  const k = norm(slug)
  const p = people.find((x) => norm(x.name) === k) ?? people.find((x) => k.startsWith(norm(x.name)) || norm(x.name).startsWith(k))
  if (!p) unmatched.push(slug)
  authorOf.set(slug, authors.push(p ?? { name: slug === 'various-artists' ? 'Various artists' : slug, url: '', license: 'CC BY 3.0' }) - 1)
}
const rows = []
const seen = new Set()
for (const [slug, idx] of authorOf) {
  for (const f of (await readdir(`${dir}/${slug}`)).filter((x) => x.endsWith('.svg')).sort()) {
    const svg = await readFile(`${dir}/${slug}/${f}`, 'utf8')
    const inner = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(svg)?.[1]?.replace(/<path d="M0 0h512v512H0z"\/>/, '').replace(/ fill="#fff"/g, '').trim()
    if (!inner) throw new Error(`读不出 ${slug}/${f}`)
    const base = f.replace(/\.svg$/, '')
    const name = seen.has(base) ? `${base}~${slug}` : base // 官方里不同作者偶有同名图标：后来的编号带上作者文件夹，名字显示时去掉 ~ 后面的
    seen.add(name); seen.add(base)
    rows.push([name, idx, inner])
  }
}
const out = `// 由 tools/build-gameicons-catalog.mjs 从 game-icons/icons 官方仓库（提交 ${COMMIT}）生成，不要手改。CC BY 3.0（部分作者 CC0），署名见 设置 › 关于 › 第三方资源与许可。
export const GAME_ICONS_COMMIT = ${JSON.stringify(COMMIT)}
/** [名字, 链接, 许可]：官方 license.txt 的贡献者清单；图标的作者 = 它所在的作者文件夹。 */
export const GAME_ICONS_AUTHORS: Array<[string, string, string]> = ${JSON.stringify(authors.map((a) => [a.name, a.url, a.license]))}
/** [名字, 作者序号, SVG 内部内容]（viewBox 0 0 512 512，fill=currentColor）。 */
export const GAME_ICONS: Array<[string, number, string]> = [
${rows.map((r) => `  ${JSON.stringify(r)},`).join('\n')}
]
`
await writeFile(`${root}src/core/assets/builtin/game-icons.generated.ts`, out)
console.log('写好了', rows.length, '个图标', authors.length, '位作者', unmatched.length ? `；没对上许可清单的作者文件夹：${unmatched.join('、')}` : '')
