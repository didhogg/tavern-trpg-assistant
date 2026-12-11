import { shallowRef } from 'vue'
import { bookOf, bookText, booksInSettings, chapterOutline, type BookId, type BookOutline } from '../ai/books'
import { autoKeys, blockText, KEY_PREFIX, namesLine, nameVariants, planDelivery, triggerKeys, uidOf, withCandidates, worldInfoEntry, WI_OUTLET_POSITION, type DeliveryPlan } from '../ai/delivery'
import { layout, outletOf } from '../ai/layout'
import { applyMarks, hasMarks, hasTables, type RollResults } from '../ai/roll-marks'
import { rollMarks } from '../ai/rolls'
import { entryNodeId, type SavePool } from '../ai/pool'
import type { PersonBlock } from '../ai/people-text'
import { effectiveCompact, effectiveDiceResults, effectiveRecursion, effectiveTableShow, type AiOverride, type AiSendMode, type AiSettings } from '../ai/settings'
import { compactText } from '../ai/compact'
import { composeEntry, FLUFF_KEY, partId, partTitle, type PartPlan } from '../ai/parts'
import { buildTree } from '../ai/sources'
import { AiTokens, ownText, type AiText } from '../ai/texts'
import { activePool, activeRules, effectiveMode, type AiNode, type AiTree } from '../ai/tree'
import type { Backend } from '../core/backend'
import { refKey } from '../core/saves/split'
import { AiChannelHost, entryTemplate, tokenCounter, type AiCalibration, type AiConstant, type AiSentSnapshot, type AiRunRecord } from '../host/ai-channel'
import type { EntryRef } from '../library/scopes'
import type { SystemModuleSpec } from '../rules/system-modules'
import { categoryNames } from '../ui/libview/useCategoryNames'

/**
 * AI 送达的调度（P11-1 T3）：开关表 / 存档 / 名单一变，等一会儿没新变化再整份重算，交给酒馆那一头（host/ai-channel.ts）。
 * 文字全部现场从存档与【库】生成（人物 = 作者整机导出、资料 = 作者 Markdown 导出、书 = 阅读器同一份章节），算过的按指纹缓存。
 * 开着的库候选可能上千条：先送已经导出过的，其余在后台一批一批导出，导完一批再重算一次（status.libraryPending 是还差几条）。
 */
export interface AiDeliveryStatus {
  at: number
  enabled: boolean
  constant: number
  mention: number
  names: number
  libraryPending: number
  errors: string[]
}

/** 最近一次重算的结果（给界面的统一入口 ai/view.ts 读）：树、分路、每块文字与出不来的原因。总开关关时只有树。 */
export interface AiSnapshot {
  at: number
  tree: AiTree
  /** 总开关关 = null。 */
  plan: DeliveryPlan | null
  texts: Map<string, AiText>
  /** 块编号 → 出不来文字的原因。 */
  problems: Map<string, string>
  /** 本来就没有内容的块（例：这个人没有特性、没有笔记）。 */
  empty: Set<string>
  /** 提到才送的块实际用的触发词（块编号 → 词）。 */
  keys: Map<string, string[]>
  /** 资料条目里每一块的送法与原文（P11-2 ④；块编号 → 各块）。 */
  parts: Map<string, PartPlan[]>
  /** 文字里有能掷的骰表的块（P7-12；眼睛详细设置里「骰表怎么给 AI」只对这些出现）。 */
  rollTables?: Set<string>
}

/** refresh 算好、emit 要用的一份（发送前重掷时复用，不重新导出）。 */
interface EmitState {
  n: number
  ownerKey: string
  settings: AiSettings
  tree: AiTree
  plan: DeliveryPlan
  rules: Record<string, AiSendMode>
  outlines: BookOutline[]
  /** 送出文字（去过累赘写法；骰子 / 骰表记号还在）。 */
  texts: Map<string, AiText & { names?: string[] }>
  parts: Map<string, PartPlan[]>
  problems: Map<string, string>
  empty: Set<string>
  errors: string[]
  pending: EntryRef[]
  backend: Backend
}

export interface AiDeliveryDeps {
  settings: () => AiSettings
  spec: () => SystemModuleSpec | null
  ownerKey: () => string | null
  data: () => Record<string, unknown> | null
  backend: () => Backend
  personText: (actorId: string) => Promise<PersonBlock[]>
  rosterList: (cat: string) => PersonBlock | null
}

/** 改完等多久再重算（连着点几下只算一次）。真正重算只要零点几秒，等太久 token 数就显得跟不上（统一优化：800 → 200）。 */
const DEBOUNCE_MS = 200
/** 数 token 同时发几个（真机：60 段一个个数 0.23 秒，一起数 0.06 秒）；每数完一批就更新一次。 */
const TOKEN_BATCH = 16
const LIBRARY_BATCH = 40

export function createAiDelivery(deps: AiDeliveryDeps) {
  const status = shallowRef<AiDeliveryStatus | null>(null)
  const lastRun = shallowRef<AiRunRecord | null>(null)
  const calibration = shallowRef<AiCalibration | null>(null)
  const snapshot = shallowRef<AiSnapshot | null>(null)
  /** 块编号 → token 数（酒馆当前分词器；同一段文字只数一次）。 */
  const tokens = shallowRef<Map<string, number>>(new Map())
  /** 本轮临时跳过的块（界面显示用；真发一次后酒馆那头清空，这里跟着清）。 */
  const skippedList = shallowRef<string[]>([])
  /** 本插件最近一次（预演或发送）真正送进提示词的文字。 */
  const sent = shallowRef<AiSentSnapshot | null>(null)
  let counter: AiTokens | null = null
  /** 最近一份送达里 uid → 块编号（界面「这一轮触发了哪些」用）。 */
  const uids = new Map<number, string>()
  let current: Promise<void> = Promise.resolve()
  let timer: ReturnType<typeof setTimeout> | undefined
  let seq = 0
  let warming = false
  const books = new Map<string, Promise<BookOutline>>()

  const host = new AiChannelHost({
    ready: () => current,
    // 每次真正生成前（预演也算）：用最近一份文字重掷一轮，「本次骰出」每次都是新的
    beforeSend: async () => { if (last && last.n === seq && deps.settings().enabled) await emit(last) },
    onRun: (run) => { lastRun.value = run },
    onCalibrate: (c) => { calibration.value = c; skippedList.value = host.skippedBlocks() },
    onSent: (p) => { sent.value = p },
  })

  function schedule(): void {
    if (timer !== undefined) clearTimeout(timer)
    timer = setTimeout(() => { timer = undefined; current = kick() }, DEBOUNCE_MS)
  }

  /**
   * 同一时间只算一轮：正在算时又有变化，记一笔，这一轮算完再补算一次（不并排开好几轮抢小窗、重复导出）。
   * 返回的是「包括这次变化在内」都算完的那一刻。
   */
  let running: Promise<void> | null = null
  let again = false
  function kick(): Promise<void> {
    if (running) { again = true; return running }
    running = (async () => {
      try {
        do { again = false; await safeRefresh() } while (again)
      } finally { running = null }
    })()
    return running
  }

  /** 一本书的章节（读一次留着；读失败下次再读）。 */
  function outlineOf(id: BookId, backend: Backend = deps.backend()): Promise<BookOutline> {
    const key = `${id.set}:${id.prop}:${id.id}`
    let p = books.get(key)
    if (!p) { p = backend.ai.book(id); books.set(key, p); p.catch(() => books.delete(key)) }
    return p
  }

  async function bookOutlines(settings: AiSettings, backend: Backend): Promise<BookOutline[]> {
    const out: BookOutline[] = []
    for (const id of booksInSettings(settings.overrides)) {
      try { out.push(await outlineOf(id, backend)) } catch (e) { console.warn(`[trpg-assistant] AI 送达：书 ${id.set}:${id.prop}:${id.id} 读不出来`, e) }
    }
    return out
  }

  /**
   * 书的一块（不管送不送）：标题 + 纯文字 + token（书籍管理器右栏预览、整章常驻前的确认用；T7）。
   * 和送达同一套出字（bookText）；算过的留着（同一本书的正文不会在插件里改）。token 数不出来（酒馆没就绪）= null。
   */
  const peeked = new Map<string, Promise<{ title: string; text: string; tokens: number | null }>>()
  function peekBook(blockId: string): Promise<{ title: string; text: string; tokens: number | null }> {
    // 和送达同一口径：要去累赘写法就预览去过的（token 也按去过的数）
    const compact = effectiveCompact(deps.settings())
    const cacheKey = `${blockId}|${compact ? 1 : 0}`
    let p = peeked.get(cacheKey)
    if (p) return p
    p = (async () => {
      const id = bookOf(blockId)
      if (!id) throw new Error(`不是书的编号：${blockId}`)
      const backend = deps.backend()
      const outline = await outlineOf(id, backend)
      const blk = outline.chapters.flatMap((c) => c.blocks).find((b) => b.nodeId === blockId)
      if (!blk) throw new Error(`这本书里没有这一块：${blockId}`)
      const raw = await bookText(outline, blk, (entries) => backend.ai.renderEntries(outline.set, entries))
      const t = compact ? { ...raw, text: compactText(raw.text) } : raw
      const count = tokenCounter()
      if (count) counter ??= new AiTokens(count)
      return { title: t.title, text: t.text, tokens: counter ? await counter.of(blockText(t.title, t.text)) : null }
    })()
    peeked.set(cacheKey, p)
    p.catch(() => peeked.delete(cacheKey))
    return p
  }

  /** 书 / 章合起来约多少 token（整章常驻前的确认）；数不出来 = null。 */
  async function measureBook(nodeId: string): Promise<number | null> {
    const id = bookOf(nodeId)
    if (!id) return null
    const outline = await outlineOf(id)
    const blocks = outline.chapters.flatMap((c) => c.blocks).filter((b) => b.nodeId === nodeId || b.nodeId.startsWith(`${nodeId}/`))
    let sum = 0
    for (const b of blocks) {
      const t = (await peekBook(b.nodeId)).tokens
      if (t === null) return null
      sum += t
    }
    return sum
  }

  async function refresh(): Promise<void> {
    const n = ++seq
    const settings = deps.settings()
    const spec = deps.spec()
    const ownerKey = deps.ownerKey()
    const data = deps.data()
    if (!spec?.ai || !ownerKey || !data) {
      host.clear()
      uids.clear()
      snapshot.value = null
      status.value = { at: Date.now(), enabled: false, constant: 0, mention: 0, names: 0, libraryPending: 0, errors: [] }
      return
    }
    const backend = deps.backend()
    const errors: string[] = []
    const ai = spec.ai
    const rules = activeRules(settings, ai)
    const active = activePool(settings, ai)
    const pool: SavePool = await backend.ai.pool(ownerKey, data)
    const outlines = await bookOutlines(settings, backend)
    let tree: AiTree = buildTree(data, spec, { pool, active, overrides: settings.overrides }, outlines)
    const libraryKinds = active && active.pool !== 'save' ? active.kinds : []
    const candidates = libraryKinds.length ? await backend.ai.library(ownerKey, libraryKinds) : []
    tree = withCandidates(tree, candidates.map((c) => ({ nodeId: entryNodeId(c.ref), prop: c.prop, label: c.name })))
    if (n !== seq) return
    if (!settings.enabled) {
      host.clear()
      uids.clear()
      snapshot.value = { at: Date.now(), tree, plan: null, texts: new Map(), problems: new Map(), empty: new Set(), keys: new Map(), parts: new Map() }
      status.value = { at: Date.now(), enabled: false, constant: 0, mention: 0, names: 0, libraryPending: 0, errors: [] }
      return
    }
    const plan = planDelivery(tree, settings, rules)

    // 每块的文字（标题 + 正文）与额外叫法
    const texts = new Map<string, AiText & { names?: string[] }>()
    const problems = new Map<string, string>()
    const empty = new Set<string>()
    const fail = (b: { id: string; label: string }, why: string): void => { problems.set(b.id, why); errors.push(`${b.label}：${why}`) }
    const wanted = [...plan.constant, ...plan.mention]
    const refsById = new Map<string, EntryRef>()
    for (const e of pool.entries) refsById.set(e.nodeId, { set: e.ref.set, prop: e.ref.prop, hash: e.ref.hash })
    for (const c of candidates) refsById.set(entryNodeId(c.ref), c.ref)
    const people = new Map<string, Promise<PersonBlock[]>>()
    // 持有者等级（P11-2 ④）：存档池记下每个持有者身上对应的那一件，问体系它在几级；几个人共用取最高
    const actorDocs = new Map<string, Record<string, unknown>>()
    const kernel = data.kernel && typeof data.kernel === 'object' ? data.kernel as { actors?: unknown } : {}
    for (const a of Array.isArray(kernel.actors) ? kernel.actors : []) {
      if (a && typeof a === 'object' && typeof (a as { id?: unknown }).id === 'string' && (a as { doc?: unknown }).doc && typeof (a as { doc?: unknown }).doc === 'object') actorDocs.set((a as { id: string }).id, (a as { doc: Record<string, unknown> }).doc)
    }
    const poolById = new Map(pool.entries.map((e) => [e.nodeId, e]))
    const holderOf = (id: string): number | null => {
      const e = poolById.get(id)
      if (!e || !ai.holderLevel) return null
      let best: number | null = null
      for (const h of e.held) {
        const doc = actorDocs.get(h.actorId)
        const lv = doc ? ai.holderLevel(doc, h.itemId) : null
        if (lv !== null && (best === null || lv > best)) best = lv
      }
      return best
    }
    const parts = new Map<string, PartPlan[]>()
    const candidateIds = new Set(candidates.map((c) => entryNodeId(c.ref)))
    const entryRefs: EntryRef[] = []
    const lazyRefs: EntryRef[] = []
    for (const b of wanted) {
      const id = b.id
      if (id.startsWith('ref:')) {
        const ref = refsById.get(id) ?? refFromId(id)
        if (ref) (candidateIds.has(id) && !(id in settings.overrides) && !pool.entries.some((e) => e.nodeId === id) ? lazyRefs : entryRefs).push(ref)
      }
    }
    const aiTexts = backend.ai.texts(ownerKey)
    const entryTexts = new Map([...(await aiTexts.entries(entryRefs)), ...(await aiTexts.peek(lazyRefs))])
    const pending = lazyRefs.filter((r) => !entryTexts.has(refKey(r)))
    for (const b of wanted) {
      const id = b.id
      try {
        if (id.startsWith('ref:')) {
          const ref = refsById.get(id) ?? refFromId(id)
          const got = ref ? entryTexts.get(refKey(ref)) : undefined
          if (got?.ok) {
            const c = composeEntry(got.text, got.split, { settings, ai, holder: holderOf(id), override: settings.overrides[id] })
            texts.set(id, { title: got.title, text: c.text, names: got.names })
            if (c.parts.length) parts.set(id, c.parts)
          }
          else if (got) fail(b, got.reason)
          else if (ref && lazyRefs.includes(ref)) problems.set(id, '开着的库条目，后台导出中')
        } else if (id.startsWith('roster/')) {
          const block = deps.rosterList(id.slice('roster/'.length))
          if (block) texts.set(id, { title: block.title, text: block.text })
          else empty.add(id)
        } else if (id.includes('/own/')) {
          const own = pool.own.find((o) => o.nodeId === id)
          if (own) texts.set(id, ownText(own))
        } else if (id.startsWith('actor/')) {
          const [, actorId, zone] = id.split('/')
          let p = people.get(actorId)
          if (!p) { p = deps.personText(actorId); people.set(actorId, p) }
          const block = (await p).find((x) => x.zone === zone)
          if (block) texts.set(id, { title: block.title, text: block.text })
          else empty.add(id)
        } else if (id.startsWith('book/')) {
          const outline = outlines.find((o) => id.startsWith(`${o.nodeId}/`))
          const blk = outline?.chapters.flatMap((c) => c.blocks).find((x) => x.nodeId === id)
          if (outline && blk) texts.set(id, { ...(await bookText(outline, blk, (entries) => backend.ai.renderEntries(outline.set, entries))), names: [blk.nodeId.endsWith('/_intro') ? outline.chapters[blk.chapter].name : blk.name] })
        }
      } catch (e) {
        fail(b, e instanceof Error ? e.message : String(e))
      }
    }
    if (n !== seq) return
    // 去累赘写法（P11-2 ③）：送出去、数 token、界面看到的都是同一份
    if (effectiveCompact(settings)) {
      for (const [id, t] of texts) texts.set(id, { ...t, text: compactText(t.text) })
      for (const [id, list] of parts) parts.set(id, list.map((p) => ({ ...p, text: compactText(p.text) })))
    }
    const state: EmitState = { n, ownerKey, settings, tree, plan, rules, outlines, texts, parts, problems, empty, errors, pending, backend }
    last = state
    await emit(state)
    if (n !== seq) return
    if (errors.length) console.warn('[trpg-assistant] AI 送达：有几块没出文字', errors)
    if (pending.length) void warmLibrary(ownerKey, pending)
  }

  /**
   * 掷骰 → 排版 → 交给酒馆（P7-12 ④）。文字（含骰子 / 骰表记号）在 refresh 里算好；这一步每次真正生成前都再跑一遍（host beforeSend），
   * 所以「本次骰出」每次发送都是新掷的。不重新导出、不重新取存档。
   */
  let last: EmitState | null = null
  async function emit(state: EmitState): Promise<void> {
    const { n, settings, tree, plan, rules, outlines, backend } = state
    const problems = new Map(state.problems)
    const errors = [...state.errors]
    const fail = (b: { id: string; label: string }, why: string): void => { problems.set(b.id, why); errors.push(`${b.label}：${why}`) }

    // 骰子 / 骰表：这一轮要送的文字里有记号就按记号掷（掷不成就只去掉记号，表格整张送，不丢内容）
    const raw = [...state.texts.values()].map((t) => t.text).concat([...state.parts.values()].flatMap((list) => list.map((p) => p.text)))
    let rolled: RollResults | null = null
    if (raw.some(hasMarks)) {
      try { rolled = await rollMarks(raw, (set, dice, tables) => backend.ai.rolls(set, dice, tables)) } catch (e) { console.warn('[trpg-assistant] AI 送达：发送前掷骰失败，骰式不跟结果', e) }
    }
    if (n !== seq) return
    const withDice = effectiveDiceResults(settings)
    const apply = (id: string, text: string): string => applyMarks(text, rolled, { dice: withDice, table: effectiveTableShow(settings, settings.overrides[id]) })
    const texts = new Map<string, AiText & { names?: string[] }>()
    for (const [id, t] of state.texts) texts.set(id, { ...t, text: apply(id, t.text) })
    const parts = new Map<string, PartPlan[]>()
    for (const [id, list] of state.parts) parts.set(id, list.map((p) => ({ ...p, text: apply(id, p.text) })))

    // 常驻块与只给名字的行（书 = 每章一行目录大纲）
    const constantTexts = new Map<string, string>()
    for (const b of plan.constant) {
      const t = texts.get(b.id)
      if (t) constantTexts.set(b.id, blockText(t.title, t.text))
    }
    const names: Array<{ id: string; group: string; text: string }> = []
    // 类名要开作者小窗取（刷新后第一次约 2 秒）：只有资料分类的名单行用得上，用不上就不取
    const props = [...plan.names.keys()].some((g) => g.startsWith('entry/'))
      ? await categoryNames(backend.texts).catch(() => ({} as Record<string, string>))
      : {} as Record<string, string>
    for (const [group, items] of plan.names) {
      const node = tree.byId.get(group)
      if (!node) continue
      if (group.startsWith('book/')) {
        const outline = outlines.find((o) => o.nodeId === group)
        for (const ch of items) {
          const ci = outline?.chapters.findIndex((c) => c.nodeId === ch.id) ?? -1
          if (!outline || ci < 0) continue
          const sections = outline.chapters[ci].blocks.filter((blk) => !blk.nodeId.endsWith('/_intro') && effectiveMode(tree.byId.get(blk.nodeId)!, settings, rules).mode === 'names').map((blk) => blk.name)
          names.push({ id: `names/${ch.id}`, group: ch.id, text: `【书（只给目录）】${chapterOutline(outline, ci, sections)}` })
        }
        continue
      }
      const prop = group.split('/')[2]
      const label = group.startsWith('entry/') && prop ? props[prop] ?? node.label : node.label
      names.push({ id: `names/${group}`, group, text: namesLine(label, items.map((i) => i.label)) })
    }

    // 提到才送：虚拟世界书条目，放进各自的出口（人 → 他那一格；资料 → 资料区；书 → 书）
    const template = await entryTemplate()
    const recursion = effectiveRecursion(settings)
    const entries: Array<Record<string, unknown>> = []
    const outlets = new Set<string>()
    uids.clear()
    const keyMap = new Map<string, string[]>()
    const push = (b: AiNode, id: string, text: string, keys: string[], override?: AiOverride): void => {
      const outlet = outletOf(id)
      outlets.add(outlet)
      entries.push({ ...worldInfoEntry(template, { ...b, id }, text, keys, settings.channel, recursion, override), position: WI_OUTLET_POSITION, outletName: outlet })
    }
    for (const b of plan.mention) {
      const t = texts.get(b.id)
      if (!t) continue
      const override = settings.overrides[b.id]
      const keys = b.id.startsWith('book/') ? (override?.keys?.length ? override.keys : autoKeys((t.names ?? []).flatMap(nameVariants), settings.bannedKeys)) : triggerKeys(tree, b, override, t.names ?? [], settings.bannedKeys)
      if (!keys.length) { fail(b, '没有触发词（可手填；或看看是不是都在「不当触发词」名单里）'); continue }
      keyMap.set(b.id, keys)
      push(b, b.id, blockText(t.title, t.text), keys, override)
      uids.set(uidOf(b.id), b.id)
    }
    // 资料条目里「提到才送」的块：各自一条，用块名触发（描述用条目的叫法）
    for (const b of [...plan.constant, ...plan.mention]) {
      const t = texts.get(b.id)
      for (const p of parts.get(b.id) ?? []) {
        if (!t || p.mode !== 'mention') continue
        const id = partId(b.id, p.key)
        const keys = autoKeys(p.key === FLUFF_KEY ? (t.names ?? []).flatMap(nameVariants) : nameVariants(p.name), settings.bannedKeys)
        if (!keys.length) { fail({ id, label: `${b.label}·${p.name}` }, '没有触发词（可手填；或看看是不是都在「不当触发词」名单里）'); continue }
        keyMap.set(id, keys)
        push(b, id, blockText(partTitle(t.title, p.name), p.text), keys)
        uids.set(uidOf(id), b.id)
      }
    }

    // 排版：开头说明 → 持久数据 → 触发资料；一格一个常驻键，键名带序号（酒馆按键名排序）
    const slots = layout({ tree, plan, constants: constantTexts, names, outlets, withDice: withDice && !!rolled?.dice.size })
    const constants: AiConstant[] = slots.map((slot, i) => {
      const key = `${KEY_PREFIX}${String(i).padStart(4, '0')}|${slot.id}`
      return slot.kind === 'text'
        ? { key, id: slot.id, text: slot.text, scan: false }
        : { key, id: slot.id, text: `{{outlet::${slot.outlet}}}`, scan: false, macro: true }
    })
    if (n !== seq) return
    host.apply({ constants, entries, channel: settings.channel })
    const rollTables = new Set<string>()
    for (const [id, t] of state.texts) if (hasTables(t.text) || (state.parts.get(id) ?? []).some((p) => hasTables(p.text))) rollTables.add(id)
    snapshot.value = { at: Date.now(), tree, plan, texts, problems, empty: state.empty, keys: keyMap, parts, rollTables }
    void countTokens(texts, constants, parts)
    status.value = { at: Date.now(), enabled: true, constant: constants.filter((c) => !c.macro && !c.id.startsWith('head/')).length, mention: entries.length, names: plan.names.size, libraryPending: state.pending.length, errors }
  }

  /** 数各块 token（不挡送达）：数过的先给，其余一批批一起数，每数完一批换一份新表，界面跟着更新。 */
  let tokenRun = 0
  async function countTokens(texts: Map<string, AiText>, constants: AiConstant[], parts: Map<string, PartPlan[]> = new Map()): Promise<void> {
    const count = tokenCounter()
    if (!count) return
    counter ??= new AiTokens(count)
    const c = counter
    const run = ++tokenRun
    const all: Array<[string, string]> = [...texts].map(([id, t]) => [id, blockText(t.title, t.text)])
    // 资料条目里的每一块（提到才送时就是单独送出去的那段）也数，界面按块显示
    for (const [id, list] of parts) {
      const t = texts.get(id)
      if (t) for (const p of list) all.push([partId(id, p.key), blockText(partTitle(t.title, p.name), p.text)])
    }
    // 只给名字的一行（names/<组>）也是常驻送出去的字，一样要数
    for (const k of constants) {
      if (k.id.startsWith('names/') || k.id.startsWith('head/')) all.push([k.id, k.text])
    }
    const next = new Map<string, number>()
    const todo: Array<[string, string]> = []
    for (const [id, text] of all) {
      const n = c.known(text)
      if (n === undefined) todo.push([id, text])
      else next.set(id, n)
    }
    tokens.value = new Map(next)
    for (let i = 0; i < todo.length; i += TOKEN_BATCH) {
      try {
        const got = await Promise.all(todo.slice(i, i + TOKEN_BATCH).map(async ([id, text]) => [id, await c.of(text)] as const))
        if (run !== tokenRun) return
        for (const [id, n] of got) next.set(id, n)
        tokens.value = new Map(next)
      } catch (e) { console.warn('[trpg-assistant] AI 送达：数 token 失败', e); return }
    }
  }

  /** 整份重算出错：记进状态，酒馆里保留上一份（不清空，免得一次读档失败让 AI 突然什么都看不到）。 */
  async function safeRefresh(): Promise<void> {
    try { await refresh() } catch (e) {
      const message = e instanceof Error ? e.message : String(e)
      console.warn('[trpg-assistant] AI 送达重算失败，保留上一份', e)
      status.value = { ...(status.value ?? { at: 0, enabled: true, constant: 0, mention: 0, names: 0, libraryPending: 0, errors: [] }), at: Date.now(), errors: [`重算失败：${message}`] }
    }
  }

  /** 后台把还没导出过的库候选一批一批导出；导完一批就重算一次。 */
  async function warmLibrary(ownerKey: string, refs: EntryRef[]): Promise<void> {
    if (warming) return
    warming = true
    try {
      const aiTexts = deps.backend().ai.texts(ownerKey)
      for (let i = 0; i < refs.length; i += LIBRARY_BATCH) {
        if (deps.ownerKey() !== ownerKey || !deps.settings().enabled) return
        await aiTexts.entries(refs.slice(i, i + LIBRARY_BATCH))
        schedule()
      }
    } catch (e) {
      console.warn('[trpg-assistant] AI 送达：开着的库候选后台导出失败', e)
    } finally { warming = false }
  }

  return {
    status, lastRun, calibration, snapshot, tokens, skippedList, sent,
    /** 一本书的章节（阅读器之外的地方要列章节时用，例如书籍管理器）。 */
    outline: (id: BookId) => outlineOf(id),
    peekBook,
    measureBook,
    /** 插件启动时挂上酒馆事件。 */
    attach: () => host.attach(),
    detach: () => host.detach(),
    schedule,
    /** 立刻重算（不等防抖），返回算完。 */
    refreshNow: () => { if (timer !== undefined) { clearTimeout(timer); timer = undefined } current = kick(); return current },
    /** 先立刻重算，再让酒馆预演一次（不发送），刷新这一轮的触发记录。 */
    preview: async () => {
      if (timer !== undefined) { clearTimeout(timer); timer = undefined }
      current = safeRefresh()
      await current
      await host.preview()
    },
    /** 这一轮触发的条目编号 → 块编号。 */
    blockOfUid: (uid: number) => uids.get(uid) ?? null,
    /** 本轮临时跳过（只影响下一次真发送；发完自动恢复）。 */
    skipOnce: (blockIds: readonly string[]) => { host.skipOnce(blockIds); skippedList.value = host.skippedBlocks() },
  }
}

/** ref:<库>|<类别>|<编号> → 引用。 */
function refFromId(id: string): EntryRef | null {
  const [set, prop, hash] = id.slice(4).split('|')
  return set && prop && hash ? { set, prop, hash } : null
}

export type AiDelivery = ReturnType<typeof createAiDelivery>
