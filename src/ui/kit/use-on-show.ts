// 页面「打开时读一次」（P7-7 ⑦）：插件窗口画过就留着（收起只是隐藏），所以页面画好时读一次、之后每次重新打开窗口再读一次，
// 和以前「每次打开都重画」看到的数据一样新。
import { onMounted, watch } from 'vue'
import { useUiStore } from '../../stores/ui'

export function useOnShow(run: () => void): void {
  const ui = useUiStore()
  onMounted(() => { if (ui.windowOpen) run() })
  watch(() => ui.windowOpen, (open) => { if (open) run() })
}
