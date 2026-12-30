import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
import { build as bundle } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { foundryDbBundle } from './tools/foundry-db-bundle.mjs'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8')) as { version: string }

export default defineConfig({
  plugins: [vue(), {
    // Leaflet-Geoman（UNIT 4 画图）运行时找全局 L：给它塞进插件自己那份 Leaflet，不往宿主页面挂全局 window.L（免得和别的扩展打架）。
    name: 'geoman-own-leaflet',
    enforce: 'pre',
    transform(code, id) {
      if (id.replace(/\\/g, '/').includes('/@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.js')) return { code: `import L from 'leaflet';\n${code}`, map: null }
      return null
    },
  }, {
    name: 'workspace-worker',
    apply: 'build',
    // 存档后台线程单独打包（不进主包）。
    async writeBundle(options) {
      await bundle({
        absWorkingDir: fileURLToPath(new URL('.', import.meta.url)),
        entryPoints: { 'workspace-worker': 'src/core/saves/workspace-worker.ts', 'map-reader-worker': 'src/core/map/sources/worker.ts', 'sight-worker': 'src/core/map/sight-worker.ts' },
        bundle: true, minify: true, platform: 'browser', format: 'esm', target: 'es2022', outdir: options.dir!,
        // glTF-Transform 的 NodeIO 动态引 node 模块；后台线程只用 WebIO，这两个永远不会被加载
        external: ['node:fs', 'node:path'],
        // wkx 用的 util 包（只用 util.inherits）在模块加载时读 process.env.NODE_DEBUG；后台线程里没有 process
        define: { 'process.env.NODE_DEBUG': 'false' },
      })
    },
  }, {
    name: 'foundry-db-worker',
    apply: 'build',
    // 读新版 Foundry 合集（LevelDB）的后台线程：单独一次打包，Node 模块的替身只在这里换；遇到新库才加载。
    async writeBundle(options) { await bundle({ ...foundryDbBundle(), outdir: options.dir! }) },
  }, {
    name: 'pdf-worker',
    apply: 'build',
    // PDF 地图页（P8-F B5）：pdf.js 的后台线程文件原样拷进 dist，导入 PDF 时按地址加载（src/core/map/media-read.ts）。
    writeBundle(options) {
      copyFileSync(fileURLToPath(new URL('./node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url)), `${options.dir!}/pdf.worker.min.mjs`)
    },
  }, {
    name: 'gdal-runtime',
    apply: 'build',
    // 地图原件读取（P8-F F1，D2：放插件目录、用到才加载）：GDAL 的 wasm / data 原样拷进 dist/gdal/，后台线程按地址加载。
    writeBundle(options) {
      mkdirSync(`${options.dir!}/gdal`, { recursive: true })
      for (const f of ['gdal3WebAssembly.wasm', 'gdal3WebAssembly.data']) copyFileSync(fileURLToPath(new URL(`./node_modules/gdal3.js/dist/package/${f}`, import.meta.url)), `${options.dir!}/gdal/${f}`)
      // MBTiles 瓦片包（SQLite）：sql.js 的 wasm，界面线程和后台线程按地址加载
      mkdirSync(`${options.dir!}/sql`, { recursive: true })
      copyFileSync(fileURLToPath(new URL('./node_modules/sql.js/dist/sql-wasm-browser.wasm', import.meta.url)), `${options.dir!}/sql/sql-wasm-browser.wasm`)
      // 散件对位置用的 OpenCV（P8-5-R，约 13 MB 单文件）：同样放插件目录，后台线程用到才加载
      mkdirSync(`${options.dir!}/opencv`, { recursive: true })
      copyFileSync(fileURLToPath(new URL('./node_modules/@techstark/opencv-js/dist/opencv.js', import.meta.url)), `${options.dir!}/opencv/opencv.js`)
    },
  }],
  define: { 'process.env.NODE_ENV': JSON.stringify('production'), __APP_VERSION__: JSON.stringify(pkg.version) },
  build: {
    // frame / frame-early 是作者小窗页面（vendor/<套>/frame.html）引用的两段胶水；kernel-frame 是结算小窗（vendor/foundry/frame.html）的接线。
    lib: {
      entry: { index: 'src/main.ts', frame: 'src/library/runtime/frame/main.ts', 'frame-early': 'src/library/runtime/frame/early.ts', 'kernel-frame': 'src/rules/kernel/frame/main.ts' },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
    },
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    minify: true,
    sourcemap: false,
  },
  test: { include: ['tests/unit/**/*.test.ts', 'tests/*.test.ts'], setupFiles: ['tests/helpers/setup.ts'] },
})
