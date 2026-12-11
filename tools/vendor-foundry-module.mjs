// 往结算小窗原件里「只加一个 Foundry 模组」（驾驶员 2026-12-11 选 A）：从模组原包原样拷进 vendor/foundry/modules/<编号>/，在清单登记启用。
// 为什么不整套重录：原件是五道工序叠出来的，演示站已从录制时的 Foundry 14.365 升到 14.371，整套重录会换掉 Foundry 本体
// （详见 docs/handoff/P11-1_AI可见性_接口调研与执行文档.md §8 T2c「查清」）。和 vendor-sheet-templates.mjs 一样：只补，不重录。
//
// 拷哪些文件不手列：模组清单 module.json 登记的 esmodules / scripts / languages，加上从 esmodules 起顺着相对 import（静态与动态）走到的全部脚本，
// 再加许可证。模组代码一个字不改。中文语言文件 lang/zh.json 是 gen:kernel-lang 生成的，保留不动——拷完要再跑一次 npm run gen:kernel-lang。
//
// 用法：node tools/vendor-foundry-module.mjs <模组原包目录>
//   例：node tools/vendor-foundry-module.mjs work/ref-extra/gg-sheet-export
//   原包放 work/ref-extra/<编号>（参考库只读，先原样复制出来），同时在 tests/e2e/kernel/assets.mjs 的 moduleRoots 登记，以后整套重录（B）也带上它。
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const from = resolve(process.argv[2] ?? '')
if (!process.argv[2]) { console.error('用法：node tools/vendor-foundry-module.mjs <模组原包目录>'); process.exit(1) }
const module = JSON.parse(await readFile(join(from, 'module.json'), 'utf8'))
const id = module.id
if (!id || !module.version) throw Error(`module.json 缺 id 或 version：${from}`)
const out = join(root, 'vendor/foundry/modules', id)
const KEEP = new Set(['lang/zh.json'])

/** 从入口脚本顺着相对 import 走，收集用到的全部脚本（相对模组根目录）。 */
async function scriptGraph(entries) {
  const seen = new Set()
  const queue = [...entries]
  while (queue.length) {
    const rel = queue.shift()
    if (seen.has(rel)) continue
    seen.add(rel)
    const text = await readFile(join(from, rel), 'utf8')
    for (const m of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["'](\.{1,2}\/[^"']+)["']/g)) {
      const next = relative(from, resolve(dirname(join(from, rel)), m[1])).split(sep).join('/')
      if (next.startsWith('..')) throw Error(`${rel} 引用了模组目录外的文件：${m[1]}`)
      queue.push(next)
    }
  }
  return [...seen]
}

const files = new Set(['module.json'])
for (const path of await scriptGraph(module.esmodules ?? [])) files.add(path)
for (const path of module.scripts ?? []) files.add(path)
for (const l of module.languages ?? []) files.add(l.path)
for (const name of await readdir(from)) if (/^LICEN[CS]E(\.\w+)?$/i.test(name)) files.add(name)

// 旧的拷贝整个换掉（保留生成的中文语言文件）
const kept = new Map()
for (const k of KEEP) { try { kept.set(k, await readFile(join(out, k))) } catch (e) { if (e.code !== 'ENOENT') throw e } }
await rm(out, { recursive: true, force: true })
for (const path of [...files].sort()) {
  const dest = resolve(out, path)
  if (!dest.startsWith(out + sep)) throw Error(`Path escaped: ${path}`)
  await mkdir(dirname(dest), { recursive: true })
  await cp(join(from, path), dest)
}
for (const [k, body] of kept) { await mkdir(dirname(join(out, k)), { recursive: true }); await writeFile(join(out, k), body) }

// 清单：启用模组（小窗按 modules 加载）+ 记来源（不混进录制的 files）
const manifestPath = join(root, 'vendor/foundry/manifest.json')
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
manifest.modules = { ...manifest.modules, [id]: module.version }
manifest.addedModules = {
  note: 'Modules added without re-recording the demo boot; written by tools/vendor-foundry-module.mjs, do not edit by hand.',
  ...(manifest.addedModules ?? {}),
  [id]: { version: module.version, license: module.license ?? null, files: [...files].sort() },
}
await writeFile(manifestPath, JSON.stringify(manifest, null, 1) + '\n')
console.log(`vendor/foundry/modules/${id}: ${files.size} 个文件（${module.version}）；清单已登记。接着跑 npm run gen:kernel-lang`)
