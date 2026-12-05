// 成长列表（每一级）的折叠 / 展开：全局通用，所有显示「按级成长」的地方共用（驾驶员 2026-12-05 定）。
//   · 每一级自己可以点开 / 收起；
//   · 「全部展开 / 全部收起」一键切换所有级，并记住（下次打开、换页、换人物都按这个来；存在本机浏览器里，读写失败就只在这次有效）；
//   · 单独点开 / 收起某一级只影响这一次显示，不改记住的那个全局状态。
import { reactive, ref, type Ref } from 'vue'

const KEY = 'trpg-assistant:growth-fold'
function read(): boolean {
  try { return localStorage.getItem(KEY) !== 'closed' } catch (error) { console.warn('[trpg-assistant] 读取成长折叠记忆失败', error); return true }
}
function write(open: boolean): void {
  try { localStorage.setItem(KEY, open ? 'open' : 'closed') } catch (error) { console.warn('[trpg-assistant] 保存成长折叠记忆失败', error) }
}
/** 记住的全局状态（所有成长列表共用同一个）。默认全部展开。 */
const allOpen: Ref<boolean> = ref(read())

export function useGrowthFold() {
  /** 这个列表里被单独点开 / 收起的级（没有 = 跟全局）。 */
  const own = reactive(new Map<number, boolean>())
  const isOpen = (level: number): boolean => own.get(level) ?? allOpen.value
  const toggle = (level: number): void => { own.set(level, !isOpen(level)) }
  /** 一键切换：现在每一级都展开着 → 全部收起；否则全部展开。结果记住。 */
  function setAll(open: boolean): void {
    own.clear()
    allOpen.value = open
    write(open)
  }
  return { isOpen, toggle, setAll, allOpen }
}
