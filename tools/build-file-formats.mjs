// npm run assets:formats：重新生成 src/core/assets/registry/foundry-file-formats.ts（官方 Foundry 升级后跑一次）。
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extractFileFormats, renderFileFormats } from './lib/foundry-file-formats.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = await readFile(`${root}vendor/foundry/scripts/foundry.mjs`, 'utf8')
const out = `${root}src/core/assets/registry/foundry-file-formats.ts`
await writeFile(out, renderFileFormats(extractFileFormats(source)))
console.log('写好了', out)
