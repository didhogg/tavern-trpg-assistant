// 属性窗口的分栏（驾驶员 12-06）：属性组 · 检定组 · 豁免组 · 攻击组（FieldEditor 分栏声明；字段按路径结尾认，名字取官方 / 登记表）。
// 属性窗口有两个入口：页头属性卡「高级选项」摆全部四组；豁免卡的小齿轮只摆「豁免组」（驾驶员 12-06，数据改动共通：同一批官方字段）。
export const ABILITY_SECTIONS = [
  { title: '属性组', paths: ['value', 'max'] },
  { title: '检定组', paths: ['check.roll.bonus', 'check.roll.min', 'check.roll.max', 'check.roll.mode'] },
  { title: '豁免组', paths: ['proficient', 'save.roll.bonus', 'save.roll.min', 'save.roll.max', 'save.roll.mode'] },
  { title: '攻击组', paths: ['attack.roll.bonus', 'attack.roll.min', 'attack.roll.max', 'attack.roll.mode'] },
]
/** 豁免卡小齿轮：只摆 ABILITY_SECTIONS 里的「豁免组」，不另写一份字段名单。 */
export const SAVE_SECTIONS = ABILITY_SECTIONS.filter((s) => s.title === '豁免组')
