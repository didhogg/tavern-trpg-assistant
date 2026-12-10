// P7-7：装书发布后只做中英配对；另一种语言还在下载就留给它，两边都装好才建，配对表按中文那套建。
import { describe, expect, it } from 'vitest'
import { pairAfterInstall, type PairDeps } from '../../../src/rules/kernel/convert-schedule'
import type { LibraryView } from '../../../src/library/revision'

function deps(installed: Record<string, boolean>, downloading: string[] = []): PairDeps & { built: string[] } {
  const built: string[] = []
  const view = { officialState: async (id: string) => (installed[id] ? { status: 'installed' } : null) } as unknown as LibraryView
  return {
    built,
    warmEnglishPairs: async (id) => { built.push(id) },
    published: async () => view,
    downloading: (id) => downloading.includes(id),
  }
}
const signal = new AbortController().signal
const noop = (): void => {}

describe('装书后配对中英', () => {
  it('英文装完、中文也装着：按中文那套建一次', async () => {
    const d = deps({ 'cn-official': true, 'en-official': true })
    expect(await pairAfterInstall(d, 'en-official', signal, noop)).toEqual({ paired: 'cn-official' })
    expect(d.built).toEqual(['cn-official'])
  })
  it('另一种语言还在下载：先不建，留给它装完时建', async () => {
    const d = deps({ 'cn-official': true, 'en-official': true }, ['en-official'])
    expect(await pairAfterInstall(d, 'cn-official', signal, noop)).toEqual({ paired: null })
    expect(d.built).toEqual([])
  })
  it('只装了一种语言：不建、不报错', async () => {
    const d = deps({ 'cn-official': true })
    expect(await pairAfterInstall(d, 'cn-official', signal, noop)).toEqual({ paired: null })
    expect(d.built).toEqual([])
  })
})
