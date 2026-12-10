// 编辑窗的格子名与下拉选项（驾驶员 2026-12-10 选 A）：让 dnd5e 官方编辑窗在小窗内存里把整页拼出来（不打开、不挂到页面上），
// 按每个控件的 name（= 字段路径）读出官方给的名字和选项。官方编辑窗里很多选项不在字段定义里、也不在「准备数据」里，
// 是拼页面时由模板填进去的（伤害类型、攻击属性默认项……），所以要拼整页才拿得全；不再照着官方窗口一格一格抄选项表。
//   物品：物品自己登记的官方编辑窗（ItemSheet5e）；动作：这条动作官方模型登记的编辑窗（metadata.sheetClass）。
//   模板随 vendor（tools/vendor-sheet-templates.mjs）；某一部分拼不出来只记警告，其余照常。
/* eslint-disable @typescript-eslint/no-explicit-any -- Foundry / dnd5e 程序窗口与文档没有类型声明。 */

const g = globalThis as any

export interface FormCell {
  /** 这一格在官方页面上的名字（已是小窗语言）。 */
  label: string | null
  /** 下拉 / 多选的选项：[值, 名字]；没有 = 不是选项控件。 */
  options: Array<[string, string]> | null
}
export type OfficialForm = Map<string, FormCell>

const text = (el: Element | null | undefined): string | null => {
  const t = el?.textContent?.replace(/\s+/g, ' ').trim()
  return t ? t : null
}

const isCheck = (c: Element): boolean => /checkbox/i.test(c.tagName + (c.getAttribute('type') ?? ''))

/** 一个控件的官方名字：所在表单组的标签 / 分组标题；单个勾选框用它自己的标签。 */
function labelOf(c: Element): string | null {
  const id = c.getAttribute('id')
  const root = c.getRootNode() as ParentNode
  const own = (id ? root.querySelector?.(`label[for="${CSS.escape(id)}"]`) : null) ?? c.closest('label')
  if (own && isCheck(c)) return text(own)
  const group = c.closest('.form-group, fieldset')
  return text(group?.querySelector(':scope > label, :scope > legend')) ?? text(own)
}

/** 拼出这个官方窗口的全部部分（不显示），按控件 name 收名字与选项；prefix = 控件 name 前面要补的路径（动作 = system.activities.<编号>.）。 */
async function harvest(Cls: any, document: any, prefix: string, out: OfficialForm): Promise<void> {
  if (!Cls) return
  const O = (x: object): any => Object.setPrototypeOf(x, g.Object.prototype)
  const app = new Cls(O({ document }))
  const parts = Object.keys(Cls.PARTS ?? {})
  const options = O({ parts, isFirstRender: true, force: true })
  app._configureRenderOptions(options)
  const context = await app._prepareContext(options)
  // 官方在「渲染前」这一步按各部分登记的模板（连同部分里引用的小模板）一次装好
  await app._preRender(context, options)
  const boxes = new Map<string, { label: string | null; options: Array<[string, string]> }>()
  for (const part of parts) {
    let html: Record<string, HTMLElement>
    try { html = await app._renderHTML(context, O({ ...options, parts: [part] })) } catch (e) { console.warn(`[trpg-assistant] 官方编辑窗「${Cls.name}」的 ${part} 部分拼不出来，这部分的格子名 / 选项照字段定义`, e); continue }
    for (const el of Object.values(html)) {
      for (const c of el?.querySelectorAll?.('[name]') ?? []) {
        const name = c.getAttribute('name')
        if (!name) continue
        const opts = [...c.querySelectorAll('option')].map((o: any): [string, string] => [String(o.value), text(o) ?? ''])
        const key = `${prefix}${name}`
        const had = out.get(key)
        out.set(key, { label: had?.label ?? labelOf(c), options: had?.options ?? (opts.length ? opts : null) })
        // 多选画成一排勾选框（官方 formField 的 checkboxes：system.properties.<键> 各一个）：收进上一层的选项，名字 = 勾选框自己的标签
        if (isCheck(c) && key.includes('.')) {
          const parent = key.slice(0, key.lastIndexOf('.'))
          const group = boxes.get(parent) ?? { label: text(c.closest('.form-group, fieldset')?.querySelector(':scope > label, :scope > legend')), options: [] }
          group.options.push([key.slice(parent.length + 1), labelOf(c) ?? key.slice(parent.length + 1)])
          boxes.set(parent, group)
        }
      }
    }
  }
  for (const [parent, group] of boxes) if (!out.has(parent) && group.options.length > 1) out.set(parent, group)
}

/** 这件物品（或其中一条动作）的官方编辑窗格子表。activityId 给了 = 只拼这条动作的窗口。 */
export async function officialForm(item: any, activityId?: string | null): Promise<OfficialForm> {
  const out: OfficialForm = new Map()
  try {
    if (activityId) {
      const act = item.system?.activities?.get?.(activityId)
      if (act) await harvest(act.constructor?.metadata?.sheetClass, act, `system.activities.${activityId}.`, out)
    } else await harvest(item._getSheetClass?.() ?? g.dnd5e?.applications?.item?.ItemSheet5e, item, '', out)
  } catch (e) { console.warn('[trpg-assistant] 官方编辑窗没拼出来，格子名 / 选项照字段定义', e) }
  return out
}

/** 一行一条的数组里某个键在官方页面上的格子：先找第 0 行（damage.parts.0.types），再找官方新建行模板（_.types）。 */
export function recordCell(form: OfficialForm, arrayPath: string, key: string): FormCell | undefined {
  return form.get(`${arrayPath}.0.${key}`) ?? form.get(`_.${key}`) ?? [...form.entries()].find(([n]) => n.endsWith(`._.${key}`))?.[1]
}
