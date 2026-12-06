// 物品卡「活动」页签里编辑一条动作的分页与分栏（登记表）：三页 标识 / 激活 / 效果，照官方动作设置窗口 templates/activity/{identity,activation,effect}.hbs 的分法。
// 字段本身（名字、选项、各类型不同的那些）全由官方动作模型给；这里只决定「哪些字段放哪一页、哪一栏」。路径相对这条动作（「.*」= 这一组下所有能改的字段）。
// 「效果」页放所有没被前两页认领的字段：攻击 / 豁免 / 治疗 / 施法 / 召唤……各类型自己的字段不同，不为每种类型写页面。
export type ActivityPage = 'identity' | 'activation' | 'effect'
export interface ActivitySection { page: ActivityPage; title?: string; paths?: string[]; rest?: boolean; skip?: string[]; fold?: boolean }

export const ACTIVITY_PAGES: Array<{ key: ActivityPage; label: string }> = [
  { key: 'identity', label: '标识' },
  { key: 'activation', label: '激活' },
  { key: 'effect', label: '效果' },
]

export const ACTIVITY_SECTIONS: ActivitySection[] = [
  { page: 'identity', title: '动作', paths: ['name', 'img', 'description.chatFlavor', 'description.value'] },
  { page: 'identity', title: '可见性', paths: ['visibility.*'], fold: true },
  { page: 'activation', title: '时间', paths: ['activation.*'] },
  { page: 'activation', title: '持续时间', paths: ['duration.*'], fold: true },
  { page: 'activation', title: '射程', paths: ['range.*'] },
  { page: 'activation', title: '目标', paths: ['target.*'], fold: true },
  { page: 'activation', title: '消耗', paths: ['consumption.*'], fold: true },
  { page: 'activation', title: '使用次数', paths: ['uses.*'], fold: true },
  // 编号、类型、排序是官方内部用的，不摆
  { page: 'effect', rest: true, skip: ['_id', 'type', 'sort'] },
]
