// UNIT 7 笔记往外壳登记（执行文档 P8-U7_笔记关联 §2）：左栏 [笔记] 标签、插入栏通用按钮、[@引用] 通用来源、正文里地图链接的认法。
// 外壳不改：只往登记表加。数据、计算在 stores/map.ts 与 core/map/journal.ts。详情 [📝 笔记] 标签在 features/register.ts 换成 NoteHeldTab。
import { markRaw } from 'vue'
import { useAppStore } from '../../../stores/app'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { featureName } from '../../../core/map/layers'
import { matchNote } from '../../../core/map/journal'
import { MAP_LEFT_PANELS } from '../panels'
import { INLINE_TAG_HOOKS } from '../../libview/inline-hooks'
import { NEW_BLOCKS } from '../../libview/entry-blocks'
import NotePanel from './NotePanel.vue'
import NotePanelHead from './NotePanelHead.vue'
import DiceBubble from './DiceBubble.vue'
import { openNote, pickRef } from './actions'
import { NOTE_INSERTS, NOTE_REF_SOURCES, areaTag, parseArea, parseTrpgLink, systemNotes, trpgLinkTag } from './registry'

// ───── 左栏 [笔记]（骨架 §7.8.3） ─────
MAP_LEFT_PANELS.push({ id: 'notes', label: '笔记', component: markRaw(NotePanel), head: markRaw(NotePanelHead), search: '搜笔记标题或正文…' })

// ───── 插入栏通用按钮（检定由体系的地图模块交来，见 systems/*.ts notes） ─────
const TABLE_MD = NEW_BLOCKS.find((b) => b.key === 'table')?.md
NOTE_INSERTS.push(
  { id: 'dice', label: '骰式', icon: 'dice-five', order: 10, bubble: markRaw(DiceBubble) },
  {
    id: 'table', label: '骰表', icon: 'table', order: 30,
    // 作者写法的表格（第一列是骰子时表头能掷，P7 现成）；起稿交作者转换器，不在这里写结构
    run: async (ctx) => {
      if (!TABLE_MD) throw new Error('找不到表格起稿')
      ctx.addBlocks(await useAppStore().svc().backend.library.custom.markdownBlocks(ctx.codeSet, TABLE_MD))
    },
  },
  { id: 'ref', label: '@引用', icon: 'bookmark-simple', order: 40, run: async (ctx) => { const tag = await pickRef(); if (tag) ctx.insert(tag) } },
)

// ───── [@引用] 通用来源：地图 · 地图上的东西 · 笔记（人物、库内容由体系交来） ─────
const hit = (q: string, ...texts: string[]) => !q || texts.some((t) => t.toLowerCase().includes(q.toLowerCase()))
NOTE_REF_SOURCES.push(
  {
    id: 'maps', label: '地图', order: 30,
    search: (q) => useMapStore().scenes.filter((s) => hit(q, s.name)).map((s) => ({ key: s._id, label: `🗺 ${s.name}`, badge: useMapStore().atlasName(useMapStore().atlasOf(s)), tag: trpgLinkTag(s.name, 'map', s._id) })),
  },
  {
    id: 'features', label: '地图上的东西', order: 40,
    search: (q) => {
      const m = useMapStore()
      const names = new Map(m.scenes.map((s) => [s._id, s.name]))
      return m.allLayers.flatMap((l) => l.features.map((f) => ({ l, f, name: featureName(l, f) })))
        .filter((x) => hit(q, x.name)).slice(0, 200)
        .map(({ l, f, name }) => ({ key: `${l.id}/${f.id}`, label: `📍 ${name}`, badge: `${names.get(l.scene) ?? ''} · ${l.name}`, tag: areaTag(name, `${l.id}/${f.id}`) }))
    },
  },
  {
    id: 'notes', label: '笔记', order: 50,
    search: (q) => useMapStore().notes.filter((n) => matchNote(n, q)).map((n) => ({ key: n.id, label: `📄 ${n.name || '（无标题）'}`, tag: trpgLinkTag(n.name || '笔记', 'note', n.id) })),
  },
)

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
