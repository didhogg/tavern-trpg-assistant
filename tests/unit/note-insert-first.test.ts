// 打 / 以后先指着哪一条：打“/表格”回车要出一张空表，不是去资料库里挑。
import { expect, it } from 'vitest'
import { firstFor, insertItems } from '../../src/ui/map-next/notes/insert-items'
it('名字正好是打的字的先指着，其次开头是的，再不然第一条', () => {
  // 打了字以后，两层的（表格 → 空表格 / 资料表…）直接列里面那几样
  const all = insertItems(null).flatMap((i) => i.sub ?? [i]), named = (q: string, l = all.filter((i) => `${i.label} ${i.hint ?? ''} ${i.also ?? ''}`.includes(q))): string | undefined => l[firstFor(l, q)]?.id
  expect(named('表格')).toBe('table'); expect(named('表')).toBe('table'); expect(named('随机表')).toBe('roll-table'); expect(named('资料库')).toBe('ref-library')
  expect(firstFor(all, '')).toBe(0); expect(firstFor([{ label: '图片…' }], '插图')).toBe(0)
})
