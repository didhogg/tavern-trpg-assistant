import { onMounted, shallowRef } from 'vue'
import { distinctNames } from '../../library/entry-kinds'
import type { TextService } from '../../library/texts'
import { useAppStore } from '../../stores/app'
import { CATEGORY_ORDER } from './registry'

const pending = new WeakMap<TextService, Promise<Record<string, string>>>()

async function loadNames(texts: TextService): Promise<Record<string, string>> {
  const labels = (await texts.values('cn', [CATEGORY_ORDER], 'category'))[0] ?? {}
  const categories = Object.entries(labels).map(([prop, name]) => ({ prop, name }))
  const repeated = categories.filter(({ name }) => categories.filter((row) => row.name === name).length > 1).map(({ prop }) => prop)
  const other = repeated.length ? (await texts.values('en', [repeated], 'category').catch(() => []))[0] ?? {} : {}
  return Object.fromEntries(distinctNames(categories, (prop) => other[prop] && Object.values(other).filter(name => name === other[prop]).length === 1 ? other[prop] : undefined)
    .map(({ prop, name }) => [prop, name]))
}

/** 类别编号 → 作者中文类名（同一个库只取一次；界面与 AI 送达共用）。 */
export async function categoryNames(service: TextService): Promise<Record<string, string>> {
  let promise = pending.get(service)
  if (!promise) {
    promise = loadNames(service)
    pending.set(service, promise)
  }
  try { return await promise } catch (error) {
    if (pending.get(service) === promise) pending.delete(service)
    throw error
  }
}

/** 中文界面的类名全从作者中文资料程序取，同一个库只取一次。 */
export function useCategoryNames() {
  const app = useAppStore()
  const names = shallowRef<Record<string, string>>({})
  onMounted(async () => {
    try { names.value = await categoryNames(app.svc().backend.texts) } catch (error) {
      console.warn('[trpg-assistant] 作者的中文类别名没取到', error)
    }
  })
  return (prop: string): string => names.value[prop] ?? prop
}
