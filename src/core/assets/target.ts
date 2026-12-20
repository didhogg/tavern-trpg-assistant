// 统一添加 / 移动写入（返修 §0.3-5）：单张、多张、网址、拖入、资料库另存、内置另存、选择器顺带存入，都走这一套「目标解析 → 预览 → 校验 → 写入」。
//   默认落点依次：① 用户明确选的用途 + 分类 ② 当前所在的有效入口（点父类就存父类，不猜子类）③ 有真实数据依据的登记建议（体系 suggest）④ 未分类。
//   只读来源（资料库 / 内置）当前入口没有个人目标，直接落到 ③ / ④；绝不把书号当个人分类。
//   批量先预览、可改，确认才写；取消 = 零写入；目标写入前再校验一次（分类中途被删 / 隐藏了）：失效的那项不写、保留草稿；重复和失败逐项报告，成功的项不重复存。
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex } from '@noble/hashes/utils.js'
import type { AssetCatalog, CatalogItem } from './catalog'
import { parseNode } from './catalog/path'
import type { AssetCenter } from './center'
import type { IncomingFile } from './card-store'
import type { AssetManager, BatchResult } from './manage'
import type { AssetCard, AssetSource, AssetUse, AuthorHref } from './records'
import { systemCategoryId } from './registry/categories'
import { acceptCheck, defaultSettings, useDef, type UseId } from './registry/uses'
import { formatOf } from './registry/formats'
import { sniffFile } from './registry/sniff'

/** 用户现在在哪里点的「添加」：用途页签 + 节点（只有我的素材的节点才是个人目标）。 */
export interface AddContext {
  scope?: 'mine' | 'library' | 'builtin'
  use?: 'all' | UseId
  nodeId?: string | null
  system?: string
}
export interface Target { use: UseId; category: string | null }
export type TargetBasis = 'explicit' | 'current' | 'suggested' | 'none'
export interface ResolvedTarget extends Target { basis: TargetBasis; /** 「生物 › 龙」这样的路径文字。 */ label: string }
/** 资料库图自带的、能依据的信息（登记建议用）。 */
export interface DraftHints { prop?: string; creatureType?: string }

export interface DraftItem {
  /** 草稿内编号（界面 v-for 的 key，预览和写入对得上）。 */
  id: string
  name: string
  source: AssetSource
  file?: IncomingFile
  format?: string
  /** 明确选定的用途与分类；没给的用途按默认落点解析。 */
  uses?: Array<{ use: UseId; category?: string | null; /** 单张存入页里调过的设置（取景、占格…）；没给就用这个用途的默认设置。 */ settings?: Record<string, unknown> }>
  hints?: DraftHints
  /** 界面显示用（存入页缩略图 / 取景）：预览地址候选、本机文件的临时地址、是否单色 SVG。后端不读。 */
  srcs?: string[]
  previewUrl?: string
  monochrome?: boolean
}
export interface DraftIssue { kind: 'format' | 'target' | 'duplicate'; use?: string; why: string }
export interface PreviewItem { id: string; name: string; targets: ResolvedTarget[]; issues: DraftIssue[]; duplicateOf?: string[] }
export interface CommitItemResult { id: string; status: 'saved' | 'skipped-duplicate' | 'invalid-target' | 'failed'; card?: AssetCard; why?: string; copyFailed?: string }

export class AssetTargets {
  constructor(private readonly deps: { catalog: AssetCatalog; center: AssetCenter; manager: AssetManager }) {}

  /** 这个用途下有没有这个分类（可写：存在，且不是被隐藏的——旧分类仍可写）。 */
  async validate(use: string, category: string | null, system?: string): Promise<{ ok: true; label: string } | { ok: false; why: string }> {
    if (!useDef(use)) return { ok: false, why: '这个用途还不能用' }
    if (category === null) return { ok: true, label: '未分类' }
    const nodes = await this.deps.catalog.categoryNodes(use, system ? { system } : {})
    const id = this.deps.catalog.canon(category)
    const n = nodes.find((x) => x.id === id)
    if (!n) return { ok: false, why: '这个分类已经不在了' }
    if (n.hidden) return { ok: false, why: `分类「${n.name}」已隐藏` }
    const up = n.parent ? nodes.find((x) => x.id === n.parent) : null
    return { ok: true, label: up ? `${up.name} › ${n.name}` : n.name }
  }

  /** 依据体系登记里的建议（条目类别 → 分类），对得上才给。 */
  async suggest(use: string, hints: DraftHints | undefined, system?: string): Promise<string | null> {
    if (!hints?.prop) return null
    const sys = this.deps.catalog.resolveSystem(system)
    const rule = sys?.suggest?.find((s) => s.uses.includes(use) && s.props.includes(hints.prop!))
    if (!sys || !rule) return null
    const main = systemCategoryId(sys.family, use, rule.category)
    if (rule.typeFrom === 'creatureType' && hints.creatureType) {
      const nodes = await this.deps.catalog.categoryNodes(use, { system: sys.family })
      const t = hints.creatureType.toLowerCase()
      const hit = nodes.find((n) => n.parent === main && decodeURIComponent(n.id.split(':').pop() ?? '').toLowerCase() === t)
      if (hit) return hit.id
    }
    return (await this.validate(use, main, sys.family)).ok ? main : null
  }

  /** 一个用途的默认落点：①明确 ②当前入口 ③建议 ④未分类。 */
  async resolve(use: UseId, ctx: AddContext, o: { explicit?: string | null; hints?: DraftHints } = {}): Promise<ResolvedTarget> {
    const sys = ctx.system
    const done = async (category: string | null, basis: TargetBasis): Promise<ResolvedTarget> => {
      const v = await this.validate(use, category, sys)
      return v.ok ? { use, category: category ? this.deps.catalog.canon(category) : null, basis, label: v.label } : { use, category: null, basis: 'none', label: '未分类' }
    }
    if (o.explicit !== undefined) {
      const v = await this.validate(use, o.explicit, sys)
      if (v.ok) return { use, category: o.explicit ? this.deps.catalog.canon(o.explicit) : null, basis: 'explicit', label: v.label }
    }
    if ((ctx.scope ?? 'mine') === 'mine') {
      const p = parseNode(ctx.nodeId)
      if (p.use === use) {
        if (p.category) { const r = await done(p.category, 'current'); if (r.basis === 'current') return r }
        else if (p.none) return { use, category: null, basis: 'current', label: '未分类' }
      }
    }
    const sug = await this.suggest(use, o.hints, sys)
    if (sug) { const r = await done(sug, 'suggested'); if (r.basis === 'suggested') return r }
    return { use, category: null, basis: 'none', label: '未分类' }
  }

  /** 这一项的格式：草稿写了就用，没写就看文件内容（认不出的文件在写入时由素材库报错）。 */
  private formatOf(it: DraftItem): string {
    return it.format ?? (it.file ? sniffFile(it.file.bytes, { ...(it.file.name ? { name: it.file.name } : {}), ...(it.file.mime ? { mime: it.file.mime } : {}) }).format : 'image')
  }

  /** 当前入口要用的用途：点在某个用途节点里 = 这个用途；全部页的根或未定用途 = 没有（由界面让用户选）。 */
  usesFor(ctx: AddContext, wanted?: readonly UseId[]): UseId[] {
    if (wanted) return wanted.filter((u) => useDef(u)?.active) // 明确给了（哪怕是空 = 未定用途）就照给的；停用的用途不再接新素材
    const p = parseNode(ctx.nodeId)
    const u = p.use ?? (ctx.use && ctx.use !== 'all' ? ctx.use : null)
    return u && useDef(u)?.active ? [u as UseId] : []
  }

  /**
   * 目录里的一格 → 存入草稿（资料库导入、本战役在用里直接使用的资料库图「存到我的素材…」共用）。
   * 默认用途：从具体用途入口进 = 那个用途；从「全部」进 = 按作者角色（棋子图→棋子，肖像→头像，插图→未定用途，即不选用途）。
   * 内置图标是虚拟卡不用存；没有可存来源的（本机文件、读不到来历的）交回 null。
   */
  draftFrom(item: CatalogItem, ctx: AddContext): DraftItem | null {
    const o = item.origin
    let source: AssetSource | null = null
    let role: string | undefined
    if (item.input.kind === 'library') {
      const i = item.input
      source = { kind: 'library', set: i.set, prop: i.prop, entry: i.entry, href: i.href, role: i.role, candidates: i.candidates, ...(i.title ? { title: i.title } : {}), ...(i.credit ? { credit: i.credit } : {}) }
      role = i.role
    } else if (o?.kind === 'library' && o.set && o.prop && o.entry) {
      source = { kind: 'library', set: o.set, prop: o.prop, entry: o.entry, href: (o.href ?? '') as AuthorHref, role: o.role ?? 'art', candidates: o.candidates ?? [] }
      role = o.role
    }
    if (!source) return null
    const fromRole: UseId[] = role === 'token' ? ['token'] : role === 'portrait' ? ['portrait'] : []
    const picked = this.usesFor(ctx)
    return { id: item.key, name: item.name, source, ...(item.hints ? { hints: item.hints } : {}), uses: (picked.length ? picked : fromRole).map((use) => ({ use })) }
  }

  /**
   * 「本战役在用 / 本图自带」里的一格 → 存入草稿（draftFrom 之外再认已在本机的文件和网址图：图块、图标这类直接用过、没建过卡的素材）。
   * 本机文件要把字节带上（同一个事务写入）；读不到字节 = null，由界面如实说「本机找不到这个文件」。
   */
  async draftFromStored(item: CatalogItem, ctx: AddContext, settings?: Record<string, unknown>): Promise<DraftItem | null> {
    const viaLib = this.draftFrom(item, ctx)
    if (viaLib) return viaLib
    if (item.input.kind !== 'stored') return null
    const src = item.input.src
    const uses = this.usesFor(ctx).map((use) => ({ use, ...(settings && use === ctx.use ? { settings } : {}) }))
    if (/^https?:/.test(src)) return { id: item.key, name: item.name, source: { kind: 'online', url: src }, srcs: [src], uses }
    const blob = await this.deps.center.blobOf(item.input.copy ?? src)
    if (!blob) return null
    return { id: item.key, name: item.name, source: { kind: 'local', fileName: item.name }, file: { bytes: blob.bytes, mime: blob.mime, name: item.name }, srcs: [item.input.copy ?? src], uses }
  }

  /** 批量预览：每一项的最终落点、格式、重复情况。不写任何东西。 */
  async preview(items: readonly DraftItem[], ctx: AddContext): Promise<PreviewItem[]> {
    const out: PreviewItem[] = []
    const seen = new Map<string, string>()
    for (const it of items) {
      const issues: DraftIssue[] = []
      const wanted = it.uses?.map((u) => u.use)
      const useIds = this.usesFor(ctx, wanted)
      const targets: ResolvedTarget[] = []
      const fmt = this.formatOf(it)
      for (const use of useIds) {
        const ex = it.uses?.find((u) => u.use === use)
        targets.push(await this.resolve(use, ctx, { ...(ex && ex.category !== undefined ? { explicit: ex.category } : {}), ...(it.hints ? { hints: it.hints } : {}) }))
        const ck = acceptCheck(use, fmt as never, (id) => formatOf(id as never).label)
        if (!ck.ok) issues.push({ kind: 'format', use, why: ck.why })
        if (ex && ex.category && (await this.validate(use, ex.category, ctx.system)).ok === false) issues.push({ kind: 'target', use, why: '选的分类已经不在了，换到了默认位置' })
      }
      const hash = it.file ? bytesToHex(sha256(it.file.bytes)) : undefined
      const dup = await this.deps.center.findSaved(it.source, hash)
      const key = hash ?? JSON.stringify(it.source)
      if (dup.length) issues.push({ kind: 'duplicate', why: `已经存过 ${dup.length} 张一样的` })
      else if (seen.has(key)) issues.push({ kind: 'duplicate', why: `和这批里的「${seen.get(key)}」一样` })
      seen.set(key, seen.get(key) ?? it.name)
      out.push({ id: it.id, name: it.name, targets, issues, ...(dup.length ? { duplicateOf: dup.map((c) => c.id) } : {}) })
    }
    return out
  }

  /**
   * 确认后写入。每项独立：目标失效（分类中途被删 / 隐藏）的不写、报 invalid-target，界面保留草稿让用户重选；
   * 重复默认跳过（allowDuplicate 才再存一张）；失败的不影响别项；成功的项交回卡，重试时界面只传没成功的。
   */
  async commit(items: readonly DraftItem[], ctx: AddContext, o: { allowDuplicate?: boolean; signal?: AbortSignal } = {}): Promise<CommitItemResult[]> {
    const out: CommitItemResult[] = []
    const batchSeen = new Set<string>()
    for (const it of items) {
      if (o.signal?.aborted) break
      try {
        const useIds = this.usesFor(ctx, it.uses?.map((u) => u.use))
        const uses: AssetUse[] = []
        let bad: string | null = null
        const fmt = this.formatOf(it)
        const unfit = useIds.map((u) => ({ u, ck: acceptCheck(u, fmt as never, (id) => formatOf(id as never).label) })).find((x) => !x.ck.ok)
        if (unfit && !unfit.ck.ok) { out.push({ id: it.id, status: 'failed', why: unfit.ck.why }); continue }
        for (const use of useIds) {
          const ex = it.uses?.find((u) => u.use === use)
          if (ex && ex.category) {
            const v = await this.validate(use, ex.category, ctx.system)
            if (!v.ok) { bad = `${useDef(use)?.label ?? use}：${v.why}`; break } // 明确选的分类失效：不悄悄换，让用户重选
          }
          const t = await this.resolve(use, ctx, { ...(ex && ex.category !== undefined ? { explicit: ex.category } : {}), ...(it.hints ? { hints: it.hints } : {}) })
          uses.push({ use, category: t.category, settings: { ...defaultSettings(use), ...(ex?.settings ?? {}) } })
        }
        if (bad) { out.push({ id: it.id, status: 'invalid-target', why: bad }); continue }
        const hash = it.file ? bytesToHex(sha256(it.file.bytes)) : undefined
        const key = hash ?? JSON.stringify(it.source)
        if (!o.allowDuplicate && (batchSeen.has(key) || (await this.deps.center.findSaved(it.source, hash)).length)) { out.push({ id: it.id, status: 'skipped-duplicate', why: '已经存过一样的' }); continue }
        const r = await this.deps.center.saveToMine({ name: it.name, source: it.source, uses, ...(it.file ? { file: it.file } : {}), ...(it.format ? { format: it.format } : {}) })
        batchSeen.add(key)
        out.push({ id: it.id, status: 'saved', card: r.card, ...(r.copyFailed ? { copyFailed: r.copyFailed } : {}) })
      } catch (e) { out.push({ id: it.id, status: 'failed', why: e instanceof Error ? e.message : String(e) }) }
    }
    return out
  }

  /** 批量移动：只改这个用途的分类（别的用途的设置不动）；目标写入前校验。 */
  async move(ids: readonly string[], use: UseId, category: string | null, system?: string): Promise<BatchResult | { error: string }> {
    const v = await this.validate(use, category, system)
    if (!v.ok) return { error: v.why }
    return this.deps.manager.moveToCategory(ids, use, category ? this.deps.catalog.canon(category) : null)
  }
}
