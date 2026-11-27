// 酒馆和本机结算助手共同使用同一个库、作者加载器与换算入口。
import { libraryDataVersion } from '../library/kernel-check'
import type { LibraryDatabase } from '../library/db'
import type { LibraryRevisionStore } from '../library/revision'
import type { FileProvider } from '../library/files'
import { libraryHandlers } from '../library/runtime/handlers'
import { startAuthorFrame } from '../library/runtime/host'
import { LibraryService, type FrameContext } from '../library/service'
import { ScopedLibrary } from '../library/scoped'
import { KernelPrecompute } from '../rules/kernel/precompute'

export function localAuthorFrame(db: LibraryDatabase, files: FileProvider, pluginRoot: URL, container: () => HTMLElement) {
  return (codeSet: string, ctx: FrameContext = {}) => startAuthorFrame({
    codeSet, pluginRoot, container: container(), signal: ctx.signal,
    handlers: libraryHandlers({ codeSet, db, files, allowNetwork: () => false, ...ctx }),
  })
}

export function makePrecompute(opts: {
  db: LibraryDatabase; revisions: LibraryRevisionStore; files: FileProvider
  pluginRoot: URL; container: () => HTMLElement
  service?: LibraryService; scoped?: ScopedLibrary; rule?: string
}) {
  const { db, revisions, files, pluginRoot, container } = opts
  const service = opts.service ?? new LibraryService({ db, revisions, pluginRoot, openFrame: localAuthorFrame(db, files, pluginRoot, container) })
  return new KernelPrecompute({ ...opts, service, scoped: opts.scoped ?? new ScopedLibrary(service, db), dataVersion: libraryDataVersion(revisions, service) })
}
