// 关页面那一下没来得及写进磁盘的改动：记下差在哪，下次打开对得上才补。
import { describe, expect, it } from 'vitest'
import { applyChanges, changesOf, dropLastWords, keepLastWords, recoverLastWords } from '../../src/core/saves/last-words'
import type { Workspace } from '../../src/schemas/campaign'

const shelf = (): Storage => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } as never }
const ws = (data: unknown, at: number, more = {}): Workspace => ({ ownerKey: 'o', data, updatedAt: at, ...more }) as never

describe('差在哪、补回去', () => {
  it('改一处只记一处，别的不带', () => {
    const pages = Array.from({ length: 400 }, (_, i) => ({ _id: `p${i}`, entries: ['x'.repeat(2000)] })), a = { map: { journal: [{ _id: 'n', pages }] }, kernel: { big: 'y'.repeat(9000) } }
    const next = { ...a, map: { journal: [{ ...a.map.journal[0]!, pages: pages.map((p, i) => (i === 7 ? { ...p, entries: ['改了'] } : p)) }] } }
    const c = changesOf(a, next); expect(JSON.stringify(c)).toBe('[{"p":["map","journal",0,"pages",7,"entries",0],"v":"改了"}]'); expect(applyChanges(a, c)).toEqual(next)
  })
  it('加、删、数组变长变短、换了种类，乱改五百次都补得回来，原来那份不动', () => {
    let seed = 5; const rnd = (n: number): number => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) % n }
    const leaf = (): unknown => [1, 'a', null, true, { k: 1 }, [1, 2], []][rnd(7)]
    const edit = (v: unknown, d = 0): unknown => {
      if (Array.isArray(v)) { const l = [...v]; const o = rnd(4); if (o === 0) l.push(leaf()); else if (o === 1) l.splice(rnd(l.length + 1), 1); else if (o === 2) l.unshift(leaf()); else if (l.length) { const i = rnd(l.length); l[i] = d < 5 ? edit(l[i], d + 1) : leaf() } return l }
      if (v && typeof v === 'object') { const o = { ...(v as Record<string, unknown>) }, ks = Object.keys(o), k = ks[rnd(ks.length || 1)] ?? 'n'; const w = rnd(4); if (w === 0) o[`n${rnd(9)}`] = leaf(); else if (w === 1) delete o[k]; else o[k] = d < 5 ? edit(o[k], d + 1) : leaf(); return o }
      return leaf()
    }
    let now: unknown = { a: [1, { b: 2 }], c: { d: [] } }
    for (let i = 0; i < 500; i++) { const was = now, text = JSON.stringify(was); for (let j = 0; j <= rnd(3); j++) now = edit(now); const c = JSON.parse(JSON.stringify(changesOf(was, now))) as never; expect(applyChanges(was, c)).toEqual(now); expect(JSON.stringify(was)).toBe(text) }
  })
})

describe('下次打开', () => {
  it('磁盘上还是那一份：补上；已经是新的（那次写成了）：不补，记的那条删掉', () => {
    const s = shelf(), disk = ws({ a: 1 }, 100), now = ws({ a: 2 }, 100)
    expect(keepLastWords(now, [disk], s)).toBe(true); expect(recoverLastWords(disk, s)!.data).toEqual({ a: 2 })
    expect(recoverLastWords(disk, s)!.data).toEqual({ a: 2 }) // 写进磁盘以前一直留着
    expect(recoverLastWords(ws({ a: 2 }, 101), s)).toBeNull(); expect(recoverLastWords(disk, s)).toBeNull()
  })
  it('走的时候还有一份在路上：磁盘上最后是哪一份都补得对', () => {
    const s = shelf(), disk = ws({ a: 1, b: 1 }, 100), flying = ws({ a: 2, b: 1 }, 101), now = ws({ a: 1, b: 2 }, 100)
    for (const last of [disk, flying]) { keepLastWords(now, [disk, flying], s); expect(recoverLastWords(last, s)!.data).toEqual({ a: 1, b: 2 }) }
  })
  it('没记过、记坏了、放不下：都不耽误打开', () => {
    const s = shelf(); expect(recoverLastWords(ws({}, 1), s)).toBeNull(); s.setItem('trpg-assistant:last-words:o', '{坏的'); expect(recoverLastWords(ws({}, 1), s)).toBeNull(); expect(s.getItem('trpg-assistant:last-words:o')).toBeNull()
    expect(keepLastWords(ws({ a: 1 }, 1), [ws({}, 1)], { ...s, setItem: () => { throw new Error('满了') } } as never)).toBe(false); dropLastWords('o', null)
  })
})
