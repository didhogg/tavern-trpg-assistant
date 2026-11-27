// 独立浏览器跑原有作者流程。只在回环地址接收同一份插件发来的任务。
import { createServer } from 'node:http'
import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { mkdtemp, realpath, rename, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { extname, join, resolve, sep } from 'node:path'
import { Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'
import { webkit } from 'playwright-core'

const configName = 'precompute-companion.local.json'
const life = 20 * 60 * 1000
const sizeLimit = 2 ** 31
const mime = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.html': 'text/html', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' }

export async function startCompanion({ root, origin, port = 47348, jobRunner }) {
  root = await realpath(root)
  const token = randomBytes(32).toString('hex')
  const proof = Buffer.from(`Bearer ${token}`)
  const browser = await webkit.launch()
  const temp = await mkdtemp(join(tmpdir(), 'trpg-precompute-'))
  let job
  let local
  function discard(entry) {
    if (entry.cleanup) return entry.cleanup
    entry.cleanup = (async () => {
      clearTimeout(entry.timer)
      await entry.context?.close()
      await rm(entry.dir, { recursive: true, force: true })
    })().finally(() => { if (job === entry) job = undefined })
    return entry.cleanup
  }
  const json = (res, data) => res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(data))
  const fail = (res, status, message) => res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }).end(message)
  async function writeBody(entry, req, path) {
    if (entry.writing) throw new Error('同一个任务只能依次传送资料')
    entry.writing = true
    entry.bytes ??= 0
    try { await pipeline(req, new Transform({
      transform(chunk, _encoding, cb) {
        entry.bytes += chunk.length
        if (entry.bytes > sizeLimit) cb(new Error('资料快照超过 2 GiB'))
        else cb(null, chunk)
      },
    }), createWriteStream(path, { flags: 'a', mode: 0o600 })) } finally { entry.writing = false }
  }

  async function run(entry) {
    try {
      const context = await browser.newContext({ serviceWorkers: 'block' })
      if (entry.cleanup) { await context.close(); return }
      entry.context = context
      await context.route((url) => url.origin !== local, route => route.abort())
      const page = await context.newPage()
      await page.exposeFunction('companionProgress', progress => { entry.progress = progress })
      await page.goto(local, { waitUntil: 'domcontentloaded' })
      const args = { path: `/job/${entry.id}`, token, job: entry.options }
      const report = jobRunner
        ? await jobRunner(page, args)
        : await page.evaluate(async args => {
          const { runJob } = await import('/dist/precompute-runner.js')
          return runJob({ ...args, progress: window.companionProgress })
        }, args)
      await entry.context.close()
      entry.report = report
    } catch (e) {
      if (!entry.cleanup) entry.error = e instanceof Error ? e.message : String(e)
      await entry.context?.close().catch(e => console.warn(e.message))
    }
  }

  const server = createServer((req, res) => {
    void handle(req, res).catch(e => {
      if (!res.headersSent && !res.destroyed) fail(res, 500, e.message)
      else res.destroy(e)
    })
  })

  async function handle(req, res) {
    if (req.headers.host !== new URL(local).host) return fail(res, 403, '本机助手只接收回环地址')
    const caller = req.headers.origin
    if (caller && caller !== origin && caller !== local) return fail(res, 403, '这不是已配置的酒馆来源')
    const url = new URL(req.url, local)
    if (caller) res.setHeader('Access-Control-Allow-Origin', caller)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Cache-Control', 'no-store')
    if (req.method === 'OPTIONS') {
      return res.writeHead(204, {
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Allow-Private-Network': 'true',
      }).end()
    }
    if (!url.pathname.startsWith('/job')) {
      if (req.method !== 'GET' || caller && caller !== local) return fail(res, 403, '助手文件仅供自己加载')
      if (url.pathname === '/') return res.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html><meta charset="utf-8"><title>TRPG precompute</title>')
      const name = decodeURIComponent(url.pathname)
      if (!/^\/(dist|vendor)\//.test(name) || name.split('/').some(p => p === '..' || p === 'private')) return fail(res, 404, '文件不存在')
      const file = await realpath(join(root, name)).catch(() => null)
      if (!file || !file.startsWith(root + sep) || file.slice(root.length).split(sep).includes('private') || !(await stat(file)).isFile()) return fail(res, 404, '文件不存在')
      res.setHeader('Content-Type', mime[extname(file)] ?? 'application/octet-stream')
      return pipeline(createReadStream(file), res)
    }

    const auth = Buffer.from(req.headers.authorization ?? '')
    if (auth.length !== proof.length || !timingSafeEqual(auth, proof)) return fail(res, 401, '本机助手已重启，请重试')
    if (url.pathname === '/job' && req.method === 'POST') {
      if (job) return fail(res, 409, '已有资料正在准备结算，稍后重试')
      let body = ''
      for await (const chunk of req) {
        body += chunk.toString()
        if (body.length > 8192) return fail(res, 413, '任务参数过大')
      }
      const options = JSON.parse(body)
      if (![options.codeSet, options.revision, options.rule, options.fingerprint].every(s => typeof s === 'string' && s.length > 0 && s.length < 256)
        || !['full', 'changed'].includes(options.mode)) return fail(res, 400, '任务参数无效')
      if (job) return fail(res, 409, '已有资料正在准备结算，稍后重试')
      const entry = { id: randomUUID(), options, upload: false }
      job = entry
      try {
        entry.dir = await mkdtemp(join(temp, 'job-'))
        entry.timer = setTimeout(() => { void discard(entry).catch(console.warn) }, life)
        return json(res, { id: entry.id })
      } catch (e) { job = undefined; throw e }
    }
    const [, , id, part] = url.pathname.split('/')
    const entry = job
    if (!entry || id !== entry.id || entry.cleanup || !entry.dir) return fail(res, 404, '本机助手任务已经结束')
    if (part === 'status') {
      if (req.method === 'GET') return json(res, { progress: entry.progress, report: entry.report, error: entry.error })
      if (req.method === 'DELETE') { await discard(entry); return res.writeHead(204).end() }
    }
    if (!['input', 'output'].includes(part)) return fail(res, 404, '任务步骤不存在')
    const file = join(entry.dir, part)
    if (req.method === 'PUT') {
      if (part === 'input' && entry.upload) return fail(res, 409, '资料已传送')
      if (part === 'output' && caller && caller !== local) return fail(res, 403, '只接受助手浏览器的换算结果')
      await writeBody(entry, req, file)
      return res.writeHead(204).end()
    }
    if (part === 'input' && req.method === 'POST' && !entry.upload && !entry.writing) {
      entry.upload = true
      res.writeHead(204).end()
      void run(entry)
      return
    }
    if (req.method === 'GET' && (part === 'input' ? (!caller || caller === local) && entry.upload : entry.report)) {
      const length = await stat(file).then(info => info.size, e => { if (e.code === 'ENOENT' && part === 'output') return 0; throw e })
      res.setHeader('Content-Length', length)
      res.setHeader('Content-Type', 'application/octet-stream')
      if (!length) return res.end()
      return pipeline(createReadStream(file), res)
    }
    return fail(res, 404, '任务文件还未就绪')
  }

  async function close() {
    if (job) await discard(job)
    await Promise.all([browser.close(), new Promise(resolve => server.close(resolve))])
    await rm(temp, { recursive: true, force: true })
  }
  try {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve) })
    port = server.address().port
    local = `http://127.0.0.1:${port}`
    return { config: { port, token }, close }
  } catch (e) { await close(); throw e }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { plugin: { type: 'string' }, origin: { type: 'string', default: 'tauri://localhost' } } })
  if (!values.plugin) throw new Error('用法：node tools/run-precompute-companion.mjs --plugin "/已安装插件目录"')
  const path = join(await realpath(values.plugin), configName)
  const companion = await startCompanion({ root: values.plugin, origin: values.origin })
  try {
    const scratch = `${path}.${process.pid}`
    await writeFile(scratch, JSON.stringify(companion.config), { mode: 0o600, flag: 'wx' })
    await rename(scratch, path)
  } catch (e) { await companion.close(); throw e }
  console.log('TRPG 本机结算助手已启动，可回酒馆安装资料。按 Ctrl+C 退出。')
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
    void companion.close().finally(() => { process.exit() })
  })
}
