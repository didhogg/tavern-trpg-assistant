// 人物表格的登记（照搬 Tidy5e：列 = registry/features/columns.ts，哪页哪组显示哪些列、顺序 = registry/partitions/columns.ts；窄了不收列，让列左右滑（驾驶员 12-07），
// 每行按钮 = registry/partitions/row-actions.ts）。表格组件只按这里画，各页不再各自接列。列名是界面文字；每列读什么见 Cell.vue。
export type Domain = 'action' | 'inventory' | 'spell' | 'feature' | 'effect'
export type ColKey = 'charges' | 'uses' | 'roll' | 'formula' | 'range' | 'target' | 'time' | 'recovery' | 'featureSource' | 'price' | 'quantity' | 'weight'
  | 'capacity' | 'components' | 'school' | 'source' | 'duration'

/** 列：名字 · 宽度（rem，Tidy5e widthRems）。 */
export const COLUMNS: Record<ColKey, { label: string; rem: number }> = {
  charges: { label: '次数', rem: 5.5 }, uses: { label: '次数', rem: 5.5 }, roll: { label: '命中', rem: 3.5 }, formula: { label: '公式', rem: 5.5 },
  range: { label: '射程', rem: 5 }, target: { label: '目标', rem: 5 }, time: { label: '时间', rem: 4 }, recovery: { label: '恢复', rem: 6.25 },
  featureSource: { label: '来源', rem: 6.25 }, price: { label: '价格', rem: 5.5 }, quantity: { label: '数量', rem: 6 }, weight: { label: '重量', rem: 5 },
  capacity: { label: '容量', rem: 7 }, components: { label: '成分', rem: 5.625 }, school: { label: '学派', rem: 2.5 }, source: { label: '来源', rem: 8 },
  duration: { label: '持续', rem: 6 },
}

type Part = Partial<Record<ColKey, number>>
/** 分区：domain → 组的物品类型（或 default）→ 列（数字 = 顺序，小的靠左）。 */
const P = (o: Record<string, number>): Part => o
export const PARTITIONS: Record<Domain, Record<string, Part>> = {
  action: { default: P({ charges: 100, roll: 200, formula: 300, range: 400, target: 500, time: 600 }) },
  feature: { default: P({ uses: 100, time: 200, recovery: 400, featureSource: 500 }) },
  // 背包：动作的「时间」列照常保留（驾驶员 12-06：要在背包里看动作）；列放不下时左右滑，不再收列（驾驶员 12-07）
  inventory: {
    consumable: P({ uses: 100, time: 200, price: 300, quantity: 400, weight: 500 }),
    container: P({ capacity: 100 }),
    // 容器里面的东西（Tidy5e containerContents 分区）
    contents: P({ price: 100, quantity: 200, weight: 300 }),
    loot: P({ price: 100, quantity: 200, weight: 300 }),
    weapon: P({ charges: 100, time: 200, roll: 300, formula: 400, price: 500, quantity: 600, weight: 700 }),
    default: P({ uses: 100, time: 200, price: 300, quantity: 400, weight: 500 }),
  },
  spell: { default: P({ uses: 100, components: 100, school: 200, time: 300, target: 400, range: 500, roll: 600 }) },
  effect: { default: P({ source: 100, duration: 200 }) },
}

/** 一组的列（按顺序排）。 */
export function columnsFor(domain: Domain, groupType: string | null): ColKey[] {
  const part = (groupType && PARTITIONS[domain][groupType]) || PARTITIONS[domain].default
  const keys = Object.keys(part) as ColKey[]
  return [...keys].sort((a, b) => part[a]! - part[b]!)
}
/** 背包一组里混着几类东西时：取各类的栏并在一起，顺序固定按武器那一排（次数 时间 命中 公式 价格 数量 重量）；
 *  次数（charges / uses）只占一栏；混着别的类时容器的容量不单开一栏（写在容器名字下面）。别的页仍按 columnsFor 不变。 */
export function columnsForGroup(domain: Domain, groupTypes: Array<string | null | undefined>): ColKey[] {
  const types = [...new Set(groupTypes.map((t) => t ?? '').filter(Boolean))]
  if (domain !== 'inventory' || types.length <= 1) return columnsFor(domain, types[0] ?? null)
  const raw = types.flatMap((t) => columnsFor(domain, t))
  const family = (k: ColKey): string => COLUMNS[k].label
  const byFamily = new Map<string, ColKey>()
  for (const k of raw) {
    if (k === 'capacity') continue
    const f = family(k)
    // 同一显示栏（次数）：武器带 charges 时保留 charges，其余行用同一个格照样能看重数
    if (!byFamily.has(f) || k === 'charges') byFamily.set(f, k)
  }
  const order = columnsFor('inventory', 'weapon').map(family)
  const rank = (k: ColKey): number => {
    const i = order.indexOf(family(k))
    return i >= 0 ? i : order.length + raw.indexOf(k)
  }
  return [...byFamily.values()].sort((a, b) => rank(a) - rank(b))
}
/** 名字列至少留多宽（含首字小方块；驾驶员 12-07：名字不能被「…」吃掉，列多了让列左右滑，不挤名字）。 */
export const NAME_MIN_REM = 13
/** 两头钉住（左边名字、右边按钮）最多占窗口多宽：名字列的最小宽度不超过这个比例，剩下的留给能滑动的列（驾驶员 12-07：窄了几乎看不到滑动区）。 */
export const NAME_MAX_SHARE = 42
/** 窗口窄到这个宽度（rem）以下，右边的行按钮不再钉住（跟着列一起滑），只钉名字，保证中间有地方看列。 */
export const PIN_ACTS_MIN_REM = 34
/** 表头和每一行共用的列模板：名字（宽度由整张表统一定，见 tableRuler）· 各列固定宽 · 空位 · 行按钮（最后一格）。
 *  表头和行用同一份，所以对得齐；名字列整张表一样宽，所以各分类对得齐。fixedRem = 名字列以外这一组占的宽度。 */
export function gridOf(cols: ColKey[], actsRem: number, grow?: ColKey): { template: string; fixedRem: number } {
  const growing = !!grow && cols.includes(grow)
  const rem = (k: ColKey): number => (growing && k === grow ? Math.max(COLUMNS[k].rem, GROW_MIN_REM) : COLUMNS[k].rem)
  const fixed = cols.reduce((n, k) => n + rem(k), 0)
  // 吃剩余宽度的那一列用 minmax(最小宽, 1fr)，不再留空位列；没登记的页照旧（名字列吃剩余宽度，列右靠）
  return { template: ['var(--dt-name)', ...cols.map((k) => (growing && k === grow ? `minmax(${rem(k)}rem, 1fr)` : `${rem(k)}rem`)), ...(growing ? [] : ['minmax(0, 1fr)']), `${actsRem}rem`].join(' '), fixedRem: fixed + actsRem }
}
/** 登记：这一页哪一列吃剩余宽度（名字列只留到够用，列紧贴名字，驾驶员 12-08：特性页四列离标题太远）。没登记的页不变（行动 / 背包 / 法术）。 */
export const GROW_COL: Partial<Record<Domain, ColKey>> = { feature: 'featureSource', effect: 'source' }
/** 吃剩余宽度的列最窄多宽（rem；来源文字放得下一行）。 */
export const GROW_MIN_REM = 9
/** 名字列宽（rem）：本表最长名字 × 字宽 + 首字方块与边距，至少 NAME_MIN_REM；上限在 tableRuler 里按窗口比例封顶。 */
export const nameRemFor = (longest: number): number => Math.max(NAME_MIN_REM, Math.ceil(longest * 1.05) + 4)
/** 整张表的尺子（所有组、所有层共用一把）：fixedRem = 各组里名字列以外最宽的那个；extraRem = 组头里最多要给名字列加的宽度（法术位圆点）。
 *  名字列 = 窗口宽 − 最宽那组的其余部分（宽窗口时名字吃掉多出来的空位，窄了就停在最小宽度，整张表一起左右滑）。 */
export function tableRuler(groups: Array<{ fixedRem: number; extraRem: number }>, nameRem?: number, innerBorderPx = 0): Record<string, string> {
  const fixed = Math.max(0, ...groups.map((g) => g.fixedRem))
  const extra = Math.max(0, ...groups.map((g) => g.extraRem))
  const border = innerBorderPx ? ` - ${innerBorderPx}px` : ''
  return {
    '--dt-name-min': `min(${(nameRem ?? NAME_MIN_REM) + extra}rem, ${NAME_MAX_SHARE}cqw)`,
    // 登记了吃宽度的列（GROW_COL）：名字列就是够用的宽度，剩下的归那一列；没登记：名字列吃剩余宽度
    '--dt-name': nameRem === undefined ? `max(var(--dt-name-min), calc(100cqw - ${fixed}rem${border}))` : 'var(--dt-name-min)',
    minWidth: `calc(var(--dt-name-min) + ${fixed}rem)`,
  }
}

/** 每行按钮（Tidy5e row-actions 分区里平时（锁定模式）就显示的那些：状态开关 + ⋯；编辑 / 删除在 Tidy5e 解锁时才出现，
 *  我们放在 ⋯ 菜单里随时可用——驾驶员 11-15 定不做锁定模式，插件窗口窄，省下的宽度留给列）。 */
export type RowAction = 'use' | 'favorite' | 'prepare' | 'attune' | 'equip' | 'expand' | 'toggle' | 'menu'
/** 行上的按钮（行动 / 法术 / 特性 / 背包共用）：[用]/[施] · ★ 收藏 · 状态开关（同调 / 装备 / 准备）· 📖 展开 · ⋯。 */
export const ROW_ACTIONS: Record<Domain, RowAction[]> = {
  action: ['use', 'favorite', 'expand', 'menu'],
  feature: ['use', 'favorite', 'expand', 'menu'],
  inventory: ['attune', 'use', 'favorite', 'equip', 'expand', 'menu'],
  spell: ['prepare', 'use', 'favorite', 'expand', 'menu'],
  // 效果：开关（专注效果是「打断专注」按钮）由效果页通过插槽给，不是官方物品那几个按钮
  effect: ['toggle', 'expand', 'menu'],
}

/** 展开里要不要列这件物品带的动作（背包也列：驾驶员 12-06 要在背包里查看、调整物品的动作）。 */
export const DETAIL_ACTIVITIES: Record<Domain, boolean> = { action: true, feature: true, spell: true, inventory: true, effect: false }

/** 工具条里某一页要藏起来的官方筛选键（登记表；现在没有要藏的，背包的 动作 / 附赠动作 / 反应 筛选已还原）。 */
export const HIDDEN_FILTERS: Record<string, string[]> = { inventory: ['equipped', 'mgc'] }

/** 某类东西的 ⋯ 菜单里不出现的项（登记；键 = item-menu.ts 的菜单项键）。官方 canDuplicate 对法术放行，但法术栏里同一条出现两份没有意义
 *  （要另一份改过的，去库里「复制成我的」再加进来；驾驶员 12-07）；职业 / 子职业也不能复制（官方一样）。 */
export const MENU_OFF: Record<string, string[]> = { class: ['duplicate'], subclass: ['duplicate'], spell: ['duplicate'] }
