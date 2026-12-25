// 一张表上掷出来的那几条（稿 §5.4.15）：[掷] 换一批、[再掷] 换最后一条、[＋再抽一条] 往下加、[接着掷] 接在那一条下面。
import { ref, shallowRef } from 'vue'
import { commentFromLine } from '../../rules/dice/format'
import { resultTitle } from '../../library/table-roll-text'
import { useRollTablesStore, type DrawOptions, type Drawn, type DrawnRoll, type Done, type NextRef, type TableRef } from '../../stores/roll-tables'

export interface Ask { drawn: Extract<Drawn, { status: 'choose' | 'needs-input' }>; run: (opts: DrawOptions) => void }

export function createRollSession(current: () => TableRef | null) {
  const store = useRollTablesStore()
  const list = shallowRef<Done[]>([]), ask = shallowRef<Ask | null>(null), message = ref(''), busy = ref(false)
  /** 这一条是怎么掷的（选的骰式、填的数）：再掷、再抽一条照着来，不重问。 */
  const asked = new WeakMap<Done, DrawOptions>()

  async function go(table: TableRef, opts: DrawOptions, put: (d: Done) => void): Promise<void> {
    if (busy.value) return
    busy.value = true; message.value = ''; ask.value = null
    try {
      const d = await store.draw(table, opts)
      if (d.status === 'done') { asked.set(d, opts); put(d) }
      else if (d.status === 'stop') message.value = d.message
      else ask.value = { drawn: d, run: (more) => void go(table, { ...opts, ...more }, put) }
    } catch (e) { console.error('[trpg-assistant] 掷表失败', e); message.value = `这次没掷成：${e instanceof Error ? e.message : String(e)}` }
    finally { busy.value = false }
  }
  function first(): void { const t = current(); if (t) void go(t, {}, (d) => { list.value = [d] }) }
  function again(): void {
    const last = list.value.at(-1), t = current() ?? last?.ref
    if (!last || !t || busy.value) return
    store.putBack(last)
    void go(t, asked.get(last) ?? {}, (d) => { list.value = [...list.value.slice(0, -1), d] })
  }
  function more(): void { const last = list.value.at(-1), t = current() ?? last?.ref; if (t) void go(t, (last && asked.get(last)) ?? {}, (d) => { list.value = [...list.value, d] }) }
  function next(owner: Done, n: NextRef): void { void go(n.ref, { auto: owner.auto }, (d) => { owner.subs.push(d); owner.next = owner.next.filter((x) => x !== n); list.value = [...list.value] }) }
  /** 这张表都抽过了。 */
  const usedUp = (): boolean => { const t = current() ?? list.value.at(-1)?.ref; return !!t && store.usedUp(t) }
  function close(): void { list.value = []; ask.value = null; message.value = '' }
  return { list, ask, message, busy, usedUp, first, again, more, next, close }
}
export type RollSession = ReturnType<typeof createRollSession>

/** [复制文字] 和 [填入酒馆输入框] 给的那一份字：所有条带子表，格式照骰盘。 */
export function commentOf(parts: ReadonlyArray<{ done: Done; roll: DrawnRoll; text: string }>): string {
  const groups = new Map<Done, Array<{ roll: DrawnRoll; text: string }>>()
  for (const p of parts) { const g = groups.get(p.done); if (g) g.push(p); else groups.set(p.done, [p]) }
  const said = [...groups].map(([done, l]) => `${resultTitle(done.name)}掷出${done.rolls.length === 1 ? ` ${l[0]!.roll.total}` : ''}：${l.map((x) => `${x.roll.column ? `${x.roll.column}：` : ''}${x.text}`).join('；')}`)
  return commentFromLine(parts.map((p) => `${p.roll.formula} = ${p.roll.total}`).join('，'), said.join('；'))
}
