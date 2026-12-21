// 七种起稿示例（P8-5E E2，规划 §2.2、设计 E05）：一次生成可改的普通内容（标题、列表、清单、表格），之后和手写的没有区别；
//   改示例不回写已建的笔记，用户可以删掉任何部分、继续组合，没有模板管理后台。没有执行模块时，用正文、链接、手填表和勾选就能模拟。
//   只用 note-doc.ts 认得的块，所以编辑器里全部可编辑、存回去无损。纯数据，不含任何规则体系的字段（5e 专属的由体系登记后再给）。
type Row = Record<string, unknown>
const sec = (name: string, ...entries: unknown[]): Row => ({ type: 'entries', name, entries })
const list = (...items: string[]): Row => ({ type: 'list', items })
const check = (...items: string[]): Row => ({ type: 'list', style: 'trpgChecklist', items: items.map((entry) => ({ type: 'item', entry, checked: false })) })
const table = (colLabels: string[], ...rows: string[][]): Row => ({ type: 'table', colLabels, rows })

export interface NoteTemplate { id: string; label: string; hint: string; entries: () => unknown[] }
export const NOTE_TEMPLATES: readonly NoteTemplate[] = [
  { id: 'person', label: '人物', hint: '姓名、动机、关系', entries: () => [
    sec('他是谁', '姓名、外貌、一句话印象。'),
    sec('想要什么', '动机、秘密、怕什么。'),
    sec('和谁有关', list('朋友 / 仇人：', '住在哪、常去哪：')),
  ] },
  { id: 'place', label: '地点', hint: '描述、在此的人', entries: () => [
    sec('一眼看去', '用感官写：看到、听到、闻到。'),
    sec('在这里的人', list('常驻：', '路过：')),
    sec('可以做的事', check('四处看看', '和人搭话', '查看异常之处')),
  ] },
  { id: 'quest', label: '任务', hint: '委托、目标、奖励', entries: () => [
    sec('委托', '谁、为了什么、期限。'),
    sec('目标', check('目标一', '目标二')),
    sec('奖励', '金钱、物品、人情。'),
  ] },
  { id: 'encounter', label: '遭遇', hint: '敌人、数量、检定', entries: () => [
    sec('场面', '在哪里、发生了什么。'),
    sec('对手', table(['对手', '数量'], ['', ''], ['', ''])),
    sec('检定与应对', table(['情形', '检定', '难度'], ['', '', ''])),
    sec('结束之后', '胜负后的变化、可得之物。'),
  ] },
  { id: 'shop', label: '商店', hint: '店主、商品、价格', entries: () => [
    sec('店主与氛围', '店主是谁、店里什么样。'),
    sec('商品', table(['商品', '价格', '库存'], ['', '', ''], ['', '', ''])),
    sec('补货', '多久补一次、怎么补。'),
  ] },
  { id: 'loot', label: '战利品', hint: '宝箱、清单、开锁', entries: () => [
    sec('宝箱', '放在哪、什么样、怎么打开。'),
    sec('里面有', check('物品一', '物品二')),
    sec('开锁与陷阱', table(['手段', '检定', '难度'], ['', '', ''])),
  ] },
  { id: 'gallery', label: '图片展示', hint: '图片、标题、说明', entries: () => [
    '在这里插入图片：行首输入 / 选「图片」，图下面写标题和说明。',
  ] },
]
export const templateById = (id: string): NoteTemplate | undefined => NOTE_TEMPLATES.find((t) => t.id === id)
