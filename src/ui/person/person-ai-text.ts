import { createPinia, type Pinia, type StoreGeneric } from 'pinia'
import { createApp, nextTick } from 'vue'
import type { SystemPeopleSpec } from '../../rules/system-modules'
import { usePersonStore } from '../../stores/person'
import PersonPage from './PersonPage.vue'

/**
 * 5e 人物给 AI 的文字（P11-1 T2c，D1 / D16，驾驶员 12-11 选「看不见处打开人物页读字」）：
 * 在看不见的地方真的打开一次人物页，按体系登记的页头 + 各分页逐页点开，读页面上的字——和界面一字不差，人物页以后怎么改文字跟着变，不另写一套。
 *
 * 不碰你正在看的人物页：另开一份界面，人物状态单独一份，其它状态（存档、名单、库……）共用。
 */
export interface PersonZoneText {
  zone: string
  label: string
  text: string
  /** 页面上标了数据出处的格子（data-path）：以后 MVU 写回用的对照，本批只生成。 */
  lines: Array<{ value: string; path: string }>
}

type PiniaInternal = Pinia & { _s: Map<string, StoreGeneric> }

/** 另一份 pinia：除 isolate 列的状态各开新的，其余共用同一个实例（同一份数据、同一个后端）。 */
export function isolatedPinia(main: Pinia, isolate: readonly string[]): Pinia {
  const next = createPinia() as PiniaInternal
  for (const [id, store] of (main as PiniaInternal)._s) if (!isolate.includes(id)) next._s.set(id, store)
  return next
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

async function until(ok: () => boolean, timeoutMs: number, what: string): Promise<void> {
  const end = Date.now() + timeoutMs
  while (!ok()) {
    if (Date.now() > end) throw new Error(`读人物页超时：${what}`)
    await sleep(50)
  }
}

/** 页面上的字：读的是排版后看得见的字（innerText），空行压成一行。 */
const visibleText = (el: Element | null): string => ((el as HTMLElement | null)?.innerText ?? '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()

/** 等这一块的字不再变（分页里还有各自后读的部分）。 */
async function settled(read: () => string, timeoutMs: number): Promise<string> {
  const end = Date.now() + timeoutMs
  let last = read()
  for (;;) {
    await sleep(200)
    const now = read()
    if (now === last && now) return now
    if (Date.now() > end) return now
    last = now
  }
}

const linesOf = (el: Element | null): PersonZoneText['lines'] =>
  [...(el?.querySelectorAll<HTMLElement>('[data-path]') ?? [])].map((x) => ({ value: x.innerText.trim(), path: x.dataset.path ?? '' })).filter((l) => l.path)

/**
 * 读一个人物的整页：页头一块 + 每个分页一块（分区编号照体系登记）。
 * mountIn = 插件自己的界面里（同一套样式）；读完拆掉。
 */
export async function readPersonPage(main: Pinia, mountIn: HTMLElement, actorId: string, people: SystemPeopleSpec, timeoutMs = 30000): Promise<{ name: string; zones: PersonZoneText[] }> {
  const pinia = isolatedPinia(main, ['person'])
  const own = new Set((main as PiniaInternal)._s.keys())
  const box = document.createElement('div')
  box.setAttribute('aria-hidden', 'true')
  box.dataset.aiOffscreen = ''
  // 放在屏幕外但照常排版（innerText 要排版后才有换行；visibility:hidden 读不到字）
  box.style.cssText = 'position:fixed;left:-30000px;top:0;width:960px;pointer-events:none;contain:layout paint'
  mountIn.appendChild(box)
  const app = createApp(PersonPage).use(pinia)
  try {
    app.mount(box)
    const person = usePersonStore(pinia)
    person.open(actorId)
    await until(() => !!person.sheet && !person.loading, timeoutMs, '人物')
    if (person.error) throw new Error(person.error)
    await nextTick()
    const zones: PersonZoneText[] = []
    const head = box.querySelector('[data-testid="ps-head"]')
    zones.push({ zone: people.header.id, label: people.header.label, text: await settled(() => visibleText(head), timeoutMs), lines: linesOf(head) })
    for (const tab of people.tabs) {
      box.querySelector<HTMLElement>(`[data-testid="ps-tab-${tab.id}"]`)?.click()
      await until(() => person.partsReady || !!person.partsError, timeoutMs, tab.label)
      if (person.partsError) throw new Error(`${tab.label}：${person.partsError}`)
      await nextTick()
      const panel = (): Element | null => box.querySelector(`[data-testid="ps-panel-${tab.id}"]`)
      zones.push({ zone: tab.id, label: tab.label, text: await settled(() => visibleText(panel()), Math.min(timeoutMs, 5000)), lines: linesOf(panel()) })
    }
    return { name: person.sheet?.name ?? actorId, zones }
  } finally {
    app.unmount()
    box.remove()
    for (const [id, store] of (pinia as PiniaInternal)._s) if (!own.has(id)) store.$dispose()
  }
}
