// UNIT 7 笔记往外壳登记（执行文档 P8-U7_笔记关联 §2）：左栏 [笔记] 标签、插入栏通用按钮、[@引用] 通用来源、正文里地图链接的认法。
// 外壳不改：只往登记表加。数据、计算在 stores/map.ts 与 core/map/journal.ts。详情 [笔记] 标签在 features/register.ts 换成 NoteHeldTab。
import { markRaw } from 'vue'
import { useAppStore } from '../../../stores/app'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { featureName } from '../../../core/map/layers'
import { matchNote } from '../../../core/map/journal'
import { imageEntry } from '../../../core/map/ref-images'
import { MAP_LEFT_PANELS } from '../panels'
import { MAP_SEARCH_SOURCES } from '../../../core/map/search-registry'
import { INLINE_TAG_HOOKS } from '../../libview/inline-hooks'
import { NEW_BLOCKS } from '../../libview/entry-blocks'
import NotePanel from './NotePanel.vue'
import NotePanelActions from './NotePanelActions.vue'
import DiceBubble from './DiceBubble.vue'
import { openNote, pickImage, pickRef } from './actions'
import { NOTE_INSERTS, NOTE_REF_SOURCES, PILL_ICONS, areaTag, parseArea, parseTrpgLink, systemNotes, trpgLinkTag } from './registry'

// ───── 左栏 [笔记]（骨架 §7.8.2：标签栏右侧 [＋][⋯]） ─────
MAP_LEFT_PANELS.push({ id: 'notes', label: '笔记', component: markRaw(NotePanel), actions: markRaw(NotePanelActions), search: '搜笔记标题或正文…', removed: 'note' })

// ───── 插入栏通用按钮（检定、[＋块▾] 库数值摘要由体系的地图模块交来，见 systems/*.ts notes） ─────
const TABLE_MD = NEW_BLOCKS.find((b) => b.key === 'table')?.md
NOTE_INSERTS.push(
  { id: 'dice', label: '骰式', icon: 'dice-five', order: 10, bubble: markRaw(DiceBubble) },
  {
    id: 'table', label: '骰表', icon: 'table', order: 30,
    // 作者写法的表格（第一列是骰子时表头能掷，P7 现成）；起稿交作者转换器，不在这里写结构。插进来是渲染块，点 [改] 在块里改单元格
    run: async (ctx) => {
      if (!TABLE_MD) throw new Error('找不到表格起稿')
      ctx.addBlocks(await useAppStore().svc().backend.library.custom.markdownBlocks(ctx.codeSet, TABLE_MD))
    },
  },
  {
    id: 'image', label: '图片', icon: 'image', order: 35,
    run: async (ctx) => {
      const r = await pickImage(ctx.noteId, ctx.holder)
      if (!r) return
      ctx.addBlocks([imageEntry(r.image)])
      if (r.collect) await useMapStore().collectNoteImage(ctx.noteId, r.image)
    },
  },
  { id: 'ref', label: '@引用', icon: 'at', order: 40, run: async (ctx) => { const a = await pickRef(); if (a?.kind === 'inline') ctx.insert(a.tag); else if (a) ctx.addBlocks([a.block]) } },
)

// ───── [@引用] 通用来源：地图 · 地点要素 · 笔记（人物、库资料由体系交来） ─────
const hit = (q: string, ...texts: string[]) => !q || texts.some((t) => t.toLowerCase().includes(q.toLowerCase()))
NOTE_REF_SOURCES.push(
  {
    id: 'maps', label: '地图', icon: 'map-trifold', order: 30,
    search: (q) => useMapStore().scenes.filter((s) => hit(q, s.name)).map((s) => ({ key: s._id, label: s.name, icon: 'map-trifold', badge: useMapStore().atlasName(useMapStore().atlasOf(s)), tag: trpgLinkTag(s.name, 'map', s._id) })),
  },
  {
    id: 'features', label: '地点/要素', icon: 'map-pin', order: 40, scoped: true,
    search: (q, scope) => {
      const m = useMapStore()
      const names = new Map(m.scenes.map((s) => [s._id, s.name]))
      const layers = scope === 'scene' && m.current ? m.allLayers.filter((l) => l.scene === m.current!._id) : m.allLayers
      return layers.flatMap((l) => l.features.map((f) => ({ l, f, name: featureName(l, f) })))
        .filter((x) => hit(q, x.name)).slice(0, 200)
        .map(({ l, f, name }) => ({ key: `${l.id}/${f.id}`, label: name, icon: 'map-pin', badge: `${names.get(l.scene) ?? ''} · ${l.name}`, tag: areaTag(name, `${l.id}/${f.id}`) }))
    },
  },
  {
    id: 'notes', label: '笔记', icon: 'scroll', order: 50,
    search: (q) => useMapStore().notes.filter((n) => matchNote(n, q)).slice(0, 200).map((n) => ({ key: n.id, label: n.name || '（无标题）', icon: 'scroll', tag: trpgLinkTag(n.name || '笔记', 'note', n.id) })),
  },
)

// ───── 药丸图标（通用：地图链接、地点、骰子；检定 / 库条目由体系给） ─────
PILL_ICONS.push((tag, content) => {
  if (tag === 'area') return 'map-pin'
  if (tag === 'dice' || tag === 'damage') return 'dice-five'
  if (tag === 'link') { const l = parseTrpgLink(content); return l ? ({ map: 'map-trifold', note: 'scroll', person: 'user' } as const)[l.kind] : null }
  return null
})

// ───── 正文里的链接：{@area 显示字|要素键}（5etools 冒险写法）、{@link 名字|trpg:…}（驾驶员 12-13 §0-1） ─────
INLINE_TAG_HOOKS.push({
  id: 'map-area',
  match: (tag, content) => {
    if (tag !== 'area') return null
    const a = parseArea(content)
    if (!a) return null
    const m = useMapStore()
    // 认法：我们自己写的 = 要素键「图层/要素」；UNIT 2b 导 5etools 冒险后要素会带作者区块编号（properties.area），同一个口接上（留接线）
    const found = m.featureAnywhere(a.id) ?? m.allLayers.flatMap((l) => l.features.filter((f) => f.properties.area === a.id).map((f) => ({ layer: l, feature: f }))).at(0) ?? null
    if (!found) return null
    const key = `${found.layer.id}/${found.feature.id}`
    return { label: a.name || featureName(found.layer, found.feature), title: `地图上的东西：${featureName(found.layer, found.feature)}`, run: () => m.goToFeature(key) }
  },
})
INLINE_TAG_HOOKS.push({
  id: 'trpg-link',
  match: (tag, content) => {
    if (tag !== 'link') return null
    const l = parseTrpgLink(content)
    if (!l) return null
    const m = useMapStore()
    if (l.kind === 'map') {
      const s = m.scenes.find((x) => x._id === l.id)
      return s ? { label: l.name || s.name, title: `地图：${s.name}`, run: () => m.open(s._id) } : { label: `${l.name}（地图已删除）`, missing: true, run: () => {} }
    }
    if (l.kind === 'note') {
      const n = m.noteById.get(l.id)
      return n ? { label: l.name || n.name, title: `笔记：${n.name}`, run: () => openNote(n.id) } : { label: `${l.name}（笔记已删除）`, missing: true, run: () => {} }
    }
    const p = systemNotes.person
    const name = p?.name(l.id)
    if (!p) return { label: l.name, title: '这个战役的规则体系没有人物', missing: true, run: () => {} }
    return name ? { label: l.name || name, title: `人物：${name}`, run: () => p.open(l.id) } : { label: `${l.name}（人物已删除）`, missing: true, run: () => useToastStore().push('error', '这个人物已经不在了') }
  },
})

// ───── 顶栏「搜这张图」也搜笔记（7b ⑨ UNIT 3 旧账）：只搜挂在这张图上的（图上地点的笔记 + 这张图的说明笔记），点了开笔记大窗 ─────
MAP_SEARCH_SOURCES.push({
  id: 'notes', label: '笔记',
  items: (scene) => {
    const m = useMapStore()
    const out = new Map<string, string>()
    for (const [id, hs] of m.holders) for (const h of hs) {
      if (h.kind === 'scene' && h.scene === scene._id) out.set(id, '这张图的说明')
      else if (h.kind === 'feature' && h.scene === scene._id && !out.has(id)) out.set(id, `挂于 ${featureName(h.layer, h.layer.features.find((f) => f.id === h.featureId)!) }`)
    }
    return [...out].flatMap(([id, where]) => { const n = m.noteById.get(id); return n ? [{ id: `n:${id}`, label: n.name || '（无标题）', badge: `笔记 · ${where}`, run: () => openNote(id, null) }] : [] })
  },
})
