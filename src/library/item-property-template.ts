type Property = { template?: unknown }
type ItemRenderer = { _addProperty(ent: Property): unknown }

const installed = new WeakSet<ItemRenderer>()

/** 只改传给渲染器的属性模板，不改原始资料。每个小窗有自己的 Renderer。 */
export function installItemPropertyTemplates(renderer: { item: ItemRenderer }): void {
  const { item } = renderer
  if (installed.has(item)) return
  const add = item._addProperty
  item._addProperty = function (this: ItemRenderer, ent: Property) {
    const template = ent.template
    return add.call(this, typeof template === 'string' && template.includes('\\xa0')
      ? { ...ent, template: template.replaceAll('\\xa0', '\u00a0') } : ent)
  }
  installed.add(item)
}
