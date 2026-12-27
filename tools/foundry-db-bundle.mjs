// 读新版 Foundry 合集的后台线程怎么打包（vite.config.ts 和测试共用这一份）。Node 模块的替身只在这一次打包里换，别的包不受影响。
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('..', import.meta.url)), at = (f) => `${root}src/core/map/sources/foundry-db/${f}`
export const foundryDbBundle = () => ({
  absWorkingDir: root,
  entryPoints: { 'foundry-db-worker': at('worker.ts') },
  bundle: true, minify: true, platform: 'browser', format: 'esm', target: 'es2022',
  inject: [at('node/globals.ts')],
  alias: { 'node:fs': at('node/fs.ts'), 'node:path': at('node/path.ts'), 'node:zlib': at('node/zlib.ts'), 'node:os': at('node/none.ts'), 'node:module': at('node/none.ts'), 'node:worker_threads': at('node/none.ts') },
})
