// 地图 store 的笔记段（UNIT 7；整改时从 stores/map.ts 拆出来，执行文档 P8-U7_笔记关联 §1）：存放处 C = map.journal[]（官方 JournalEntry）+ 笔记文件夹，
// 加上参考图（ref-images.ts：要素 properties.images / 地图 Scene flags / 没挂接的笔记自己）。只在 useMapStore 的 setup 里调用一次，交回的动作并进 map store。
import { computed, type ComputedRef } from 'vue'
import { MAP_FLAG, type SceneData } from '../core/map/data'
import { featureName, findFeature, type MapLayer } from '../core/map/layers'
import { setFeatureProps } from '../core/map/content/write'
import { addFolder, replaceFolder } from '../core/map/atlas'
import { withSceneFlag } from '../core/map/ops'
import { docId } from '../core/map/ids'
import {
  NOTE_FOLDER_TYPE, canMoveFolder, deleteNoteFolderIn, deleteNoteIn, fileNote, findFolderPath, moveNote, newFolderData, newNoteData, noteHolders, noteRefs,
  readNoteFolders, readNotes, renameNote, setNoteFlags, setPageEntries, sourceFolderPlan, type SourceFolderRule,
} from '../core/map/journal'
import { imagesInEntries, mergeRefImages, readRefImages, removeRefImage, type RefImage } from '../core/map/ref-images'
import type { MapFolderOp } from '../rules/kernel/frame/commands-map'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export interface MapNotesDeps {
  raw: ComputedRef<unknown>
  readOnly: ComputedRef<boolean>
  allLayers: ComputedRef<MapLayer[]>
  scenes: ComputedRef<SceneData[]>
  write: (fn: (map: unknown) => Row) => void
  /** 改一张图的原样对象（交官方 Scene 类洗）。 */
  edit: (id: string, change: (scene: Row) => Row) => Promise<void>
  kernelFolder: (op: MapFolderOp) => Promise<Row>
  /** 交结算小窗官方 JournalEntry 类洗。 */
  kernelJournal: (data: Row) => Promise<Row>
  storeBytes: (bytes: Uint8Array, type: string) => Promise<string | null>
}

export function useMapNotes(d: MapNotesDeps) {
  const rawMap = (): Row => (isObject(d.raw.value) ? d.raw.value : {})
  const rawJournal = computed(() => rawMap().journal)
  /** 全部笔记（所有图共用一份）。 */
  const notes = computed(() => readNotes(rawJournal.value))
  const noteById = computed(() => new Map(notes.value.map((n) => [n.id, n])))
  /** 笔记文件夹（官方 type = JournalEntry）。 */
  const noteFolders = computed(() => readNoteFolders(rawMap().folders))
  /** 每条笔记挂在哪（反链，现算）。 */
  const holders = computed(() => noteHolders(d.allLayers.value, d.scenes.value as { _id: string; journal?: unknown }[]))
  const noteOrThrow = (id: string) => { const n = noteById.value.get(id); if (!n) throw new Error('笔记不存在'); return n }
  const guard = () => { if (d.readOnly.value) throw new Error('只读，不能改') }
  const writeJournal = (fn: (journal: unknown[]) => unknown[]) => {
    guard()
    const j = rawJournal.value
    if (j !== undefined && !Array.isArray(j)) throw new Error('笔记目录损坏')
    d.write((map) => ({ ...(map as Row), journal: fn(Array.isArray(j) ? j : []) }))
  }
  const featureAnywhere = (key: string) => findFeature(d.allLayers.value, key)
  const featureOrThrow = (key: string) => { const h = featureAnywhere(key); if (!h) throw new Error('这个东西已经不在图上了'); return h }
  const featureLabel = (key: string): string | null => { const h = featureAnywhere(key); return h ? featureName(h.layer, h.feature) : null }

  // ───── 参考图 ─────
  const featureImages = (key: string): RefImage[] => readRefImages(featureAnywhere(key)?.feature.properties.images)
  const sceneImages = (id: string): RefImage[] => {
    const s = d.scenes.value.find((x) => x._id === id) as Row | undefined
    const f = s && isObject(s.flags) ? s.flags[MAP_FLAG] : null
    return readRefImages(isObject(f) ? f.images : null)
  }
  function setFeatureImages(key: string, images: RefImage[]): void {
    guard()
    const h = featureOrThrow(key)
    d.write((map) => setFeatureProps(map, h.layer.id, [h.feature.id], { images: images.length ? images : undefined }))
  }
  async function setSceneImages(id: string, images: RefImage[]): Promise<void> {
    guard()
    await d.edit(id, (sc) => withSceneFlag(sc, 'images', images.length ? images : undefined))
  }
  const addFeatureImages = (key: string, add: RefImage[]) => { const next = mergeRefImages(featureImages(key), add); if (next.length !== featureImages(key).length) setFeatureImages(key, next) }
  const removeFeatureImage = (key: string, src: string) => setFeatureImages(key, removeRefImage(featureImages(key), src))
  /** 一条笔记带着的图（自己的 + 正文里用到的）：挂到实体上时一起收进实体的参考图（驾驶员 12-13）。 */
  const noteImages = (id: string): RefImage[] => { const n = noteOrThrow(id); return mergeRefImages(n.images, n.pages.flatMap((p) => imagesInEntries(p.entries ?? []))) }
  /**
   * 正文插了一张图，要不要收进参考图（插图抽屉的勾选）：挂着 = 收进每个挂接处（要素 / 地图）；没挂 = 收在笔记自己身上。
   */
  async function collectNoteImage(id: string, img: RefImage): Promise<void> {
    const held = holders.value.get(id) ?? []
    if (!held.length) { const n = noteOrThrow(id); writeJournal((j) => setNoteFlags(j, id, { images: mergeRefImages(n.images, [img]) })); return }
    for (const h of held) {
      if (h.kind === 'feature') addFeatureImages(h.key, [img])
      else await setSceneImages(h.scene, mergeRefImages(sceneImages(h.scene), [img]))
    }
  }

  // ───── 笔记 ─────
  /** 新建一条笔记；attach = 同时挂到这个要素上。交回编号。 */
  async function createNote(input: { name?: string; folder?: string | null; attach?: string } = {}): Promise<string> {
    guard()
    if (input.folder && !noteFolders.value.some((f) => f.id === input.folder)) throw new Error('文件夹不存在')
    const hit = input.attach ? featureOrThrow(input.attach) : null
    const id = docId()
    // 官方 JournalEntry 要有名字：没给 = 地点名 / 「新笔记」（界面上全选好，直接打字就换掉）
    const name = input.name?.trim() || (hit ? featureName(hit.layer, hit.feature) : '新笔记')
    const entry = await d.kernelJournal(newNoteData(id, docId(), name, { folder: input.folder ?? null }))
    d.write((map) => {
      const m = map as Row
      const base = hit ? setFeatureProps(m, hit.layer.id, [hit.feature.id], { note: [...noteRefs(hit.feature.properties.note), id] }) : m
      const j = base.journal
      if (j !== undefined && !Array.isArray(j)) throw new Error('笔记目录损坏')
      return { ...base, journal: [...(Array.isArray(j) ? j : []), entry] }
    })
    return id
  }
  /** 挂到要素上（③）：这条笔记的图一起收进那个要素的参考图。 */
  function attachNote(featureKey: string, id: string): void {
    guard()
    const imgs = noteImages(id)
    const h = featureOrThrow(featureKey)
    const refs = noteRefs(h.feature.properties.note)
    const images = mergeRefImages(readRefImages(h.feature.properties.images), imgs)
    d.write((map) => setFeatureProps(map, h.layer.id, [h.feature.id], { note: refs.includes(id) ? refs : [...refs, id], ...(images.length ? { images } : {}) }))
  }
  /** 取消挂接（不删笔记本身）。 */
  function detachNote(featureKey: string, id: string): void {
    guard()
    const h = featureOrThrow(featureKey)
    const rest = noteRefs(h.feature.properties.note).filter((x) => x !== id)
    d.write((map) => setFeatureProps(map, h.layer.id, [h.feature.id], { note: rest.length ? rest : undefined }))
  }
  /** 地图的说明笔记（②，官方 Scene.journal 只放一条）：挂上时图一起收进地图的参考图。 */
  async function setSceneNote(sceneId: string, id: string | null): Promise<void> {
    guard()
    const imgs = id ? noteImages(id) : []
    await d.edit(sceneId, (sc) => {
      const f = isObject(sc.flags) ? sc.flags[MAP_FLAG] : null
      const images = mergeRefImages(readRefImages(isObject(f) ? f.images : null), imgs)
      const next = { ...sc, journal: id, journalEntryPage: null }
      return images.length ? withSceneFlag(next, 'images', images) : next
    })
  }
  function renameNoteAt(id: string, name: string): void { writeJournal((j) => renameNote(j, id, name)) }
  function moveNoteTo(id: string, folder: string | null): void {
    if (folder && !noteFolders.value.some((f) => f.id === folder)) throw new Error('文件夹不存在')
    writeJournal((j) => moveNote(j, id, folder))
  }
  function setNoteTags(id: string, tags: string[]): void { writeJournal((j) => setNoteFlags(j, id, { tags })) }
  function setNotePinned(id: string, pinned: boolean): void { writeJournal((j) => setNoteFlags(j, id, { pinned })) }
  function setNoteGroup(id: string, group: string | null): void { writeJournal((j) => setNoteFlags(j, id, { group })) }
  function setNotePage(id: string, pageId: string, entries: unknown[]): void { writeJournal((j) => setPageEntries(j, id, pageId, entries)) }
  /** 彻底删除：同时从所有要素和地图上摘掉（参考图不动）。 */
  function deleteNote(id: string): void { guard(); noteOrThrow(id); d.write((map) => deleteNoteIn(map as Row, id)) }

  // ───── 文件夹 ─────
  const noteFolderRaw = (id: string): Row => {
    const f = (Array.isArray(rawMap().folders) ? rawMap().folders as unknown[] : []).find((x) => isObject(x) && x._id === id && x.type === NOTE_FOLDER_TYPE)
    if (!f) throw new Error('文件夹不存在')
    return f as Row
  }
  async function createNoteFolder(name: string, parent: string | null = null): Promise<string> {
    guard()
    const n = name.trim()
    if (!n) throw new Error('文件夹名字不能为空')
    if (parent && !noteFolders.value.some((f) => f.id === parent)) throw new Error('上级文件夹不存在')
    const id = docId()
    const top = Math.max(0, ...noteFolders.value.filter((f) => f.parent === parent).map((f) => f.sort))
    const folder = await d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data: newFolderData(id, n, parent, top + 100) })
    d.write((map) => addFolder(map, folder))
    return id
  }
  async function editNoteFolder(id: string, change: { name?: string; parent?: string | null }): Promise<void> {
    guard()
    if (change.name !== undefined && !change.name.trim()) throw new Error('文件夹名字不能为空')
    if (change.parent !== undefined && !canMoveFolder(noteFolders.value, id, change.parent)) throw new Error('不能挪到自己或自己的下级里')
    const before = noteFolderRaw(id)
    const folder = await d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data: { ...structuredClone(before), ...(change.name !== undefined ? { name: change.name.trim() } : {}), ...(change.parent !== undefined ? { folder: change.parent } : {}) } })
    d.write((map) => replaceFolder(map, folder))
  }
  /** 删文件夹：里面的东西移到上一级，不删笔记。 */
  function deleteNoteFolder(id: string): void { guard(); d.write((map) => deleteNoteFolderIn(map as Row, id)) }

  /**
   * 来源笔记归档（驾驶员 12-13：真文件夹）：还没归过档的来源笔记按登记的规则（体系登记在前，通用「来源 · 地图名」兜底）收进文件夹，缺的文件夹交官方 Folder 类洗后建出来。
   * 归过的记上 filed，用户之后挪走不再挪回。交回归档了几条。
   */
  let filing: Promise<number> | null = null
  function fileSourceNotes(rules: readonly SourceFolderRule[]): Promise<number> {
    if (d.readOnly.value) return Promise.resolve(0)
    filing ??= (async () => {
      const sceneName = (id: string) => d.scenes.value.find((s) => s._id === id)?.name ?? ''
      const plan = sourceFolderPlan(notes.value, d.allLayers.value, sceneName, rules)
      if (!plan.length) return 0
      const target = new Map<string, string>()
      for (const { path } of plan) {
        const k = JSON.stringify(path)
        if (target.has(k)) continue
        const found = findFolderPath(noteFolders.value, path)
        let parent = found.parent
        for (const name of found.missing) parent = await createNoteFolder(name, parent)
        if (parent) target.set(k, parent)
      }
      writeJournal((j) => plan.reduce((acc, p) => { const f = target.get(JSON.stringify(p.path)); return f ? fileNote(acc, p.id, f) : acc }, j))
      return plan.length
    })().finally(() => { filing = null })
    return filing
  }

  /**
   * 导入 FVTT 日志（.json，FVTT 日志右键「导出数据」的文件；7b ⑩，U7 决定 3）：一条或一组 JournalEntry 原样收进来（多页、页权限、秘密段原样存），
   * 交官方 JournalEntry 类洗；编号撞了换新编号，放最外层，来源记「FVTT 日志」。v9 老格式（正文在 content、没有 pages）原样收成一页。交回导入了几条。
   * from：从单一导入入口来时，日志原件所在的来源记录编号，记在插件扩展字段 sourceDoc 上（原件留在那条来源里，以后存进全局笔记库时一起带走）。
   */
  async function importFvttJournal(text: string, from?: string): Promise<number> { return (await importJournal(text, from)).count }
  /** 同上，交回「原编号 → 落地编号」（编号撞了换新编号时，场景里的 FVTT 地图笔记标记要跟着改指，见 stores/map-import.ts）。 */
  async function importJournal(text: string, from?: string): Promise<{ count: number; ids: Record<string, string> }> {
    guard()
    let data: unknown
    try { data = JSON.parse(text) } catch { throw new Error('不是 JSON 文件') }
    const list = (Array.isArray(data) ? data : [data]).filter(isObject)
    const entries = list.filter((j) => typeof j.name === 'string' && (Array.isArray(j.pages) || typeof j.content === 'string'))
    if (!entries.length) throw new Error('文件里没有 FVTT 日志（要有 name 和 pages）')
    const taken = new Set(notes.value.map((n) => n.id))
    const out: Row[] = []
    const ids: Record<string, string> = {}
    for (const j of entries) {
      const pages = Array.isArray(j.pages) ? j.pages : [{ _id: docId(), name: j.name, type: 'text', text: { content: j.content, format: 1 } }]
      const id = typeof j._id === 'string' && j._id && !taken.has(j._id) ? j._id : docId()
      taken.add(id)
      ids[typeof j._id === 'string' && j._id ? j._id : id] = id
      const flags = isObject(j.flags) ? j.flags : {}
      const mine = isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Row : {}
      const { content: _c, folder: _f, ...rest } = j
      void _c; void _f
      out.push(await d.kernelJournal({ ...rest, _id: id, folder: null, pages, flags: { ...flags, [MAP_FLAG]: { ...mine, source: 'FVTT 日志', ...(from ? { sourceDoc: from } : {}) } } }))
    }
    writeJournal((jn) => [...jn, ...out])
    return { count: out.length, ids }
  }

  /** 本机图片存进存档图片库（参考图、正文里的图），交回 trpg-asset/… 编号。 */
  async function storeImage(file: File): Promise<string> {
    if (!file.type.startsWith('image/')) throw new Error('这不是图片文件')
    const src = await d.storeBytes(new Uint8Array(await file.arrayBuffer()), file.type)
    if (!src) throw new Error('图片没存上（存档图片库不可用）')
    return src
  }

  return {
    notes, noteById, noteFolders, holders, createNote, attachNote, detachNote, setSceneNote, renameNoteAt, moveNoteTo, setNoteTags, setNotePinned, setNoteGroup, setNotePage, deleteNote,
    createNoteFolder, editNoteFolder, deleteNoteFolder, fileSourceNotes, importFvttJournal, importJournal, featureAnywhere, featureLabel, storeImage,
    featureImages, sceneImages, setFeatureImages, setSceneImages, removeFeatureImage, noteImages, collectNoteImage,
  }
}
