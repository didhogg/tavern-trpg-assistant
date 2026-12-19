<script setup lang="ts">
// 清理没用到的文件 A08（设计 §11.5.2）。①核对谁在用（逐类显示进度，可取消）→ ②列清单：可以清理 / 保留及原因 / 在线素材的离线副本。
//   真实清理（删文件）还没有获驾驶员批准：批准前页底只写「可以清掉约 N MB」，不放 [清理] 按钮（不放无效按钮）；批准后同一页出现 [清理 N 个]（红）+ 取消，点了再核一遍、刚被用上的跳过。
//   [只清离线副本] 不动任何本机文件，只清在线 / 资料库素材的缓存（以后用到会重新取），这一页就能用。任何一类没查成 → 不给清单。
import { computed, onMounted, ref } from 'vue'
import { clearOfflineCopies, planCleanup, REAL_RECLAIM_APPROVED, runCleanup, type CleanupPlan } from '../../core/assets/cleanup'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useToastStore } from '../../stores/toast'
import { askConfirm } from '../kit/confirm'
import { kb } from './asset-lib'

const props = defineProps<{ onChanged?: () => void }>()
const app = useAppStore()
const campaign = useCampaignStore()
const toast = useToastStore()
const svc = app.svc()
const plan = ref<CleanupPlan | null>(null)
const progress = ref<{ stage: string; done: number; total: number }[]>([])
const error = ref('')
const busy = ref(false)
const cancelled = ref(false)
const showList = ref(false)
const showKept = ref(false)
const result = ref('')
const readOnly = computed(() => campaign.readOnly)

async function scan(keepResult = false): Promise<void> {
  plan.value = null; error.value = ''; if (!keepResult) result.value = ''; cancelled.value = false; progress.value = []
  busy.value = true
  try {
    const p = await planCleanup(svc.db, { now: svc.now, heldForUndo: svc.assetCenter.store.heldForUndo(), progress: (x) => {
      const i = progress.value.findIndex((r) => r.stage === x.stage)
      if (i < 0) progress.value.push({ ...x }); else progress.value[i] = { ...x }
      if (cancelled.value) throw new Error('已取消')
    } })
    plan.value = p
  } catch (e) { error.value = cancelled.value ? '已取消核对，什么都没动。' : `没能核对完：${e instanceof Error ? e.message : String(e)}。为安全起见这次不列清单，什么都没动。` } finally { busy.value = false }
}
onMounted(scan)

async function clearCopies(): Promise<void> {
  if (!plan.value || readOnly.value) return
  const ok = await askConfirm({ title: '只清离线副本', message: `清掉 ${kb(plan.value.offlineBytes)} 离线副本，断网时这些在线图会看不到。你的本机文件不会动。`, confirmLabel: '清掉离线副本', danger: true })
  if (!ok) return
  busy.value = true
  try {
    const r = await clearOfflineCopies(svc.db, { now: svc.now })
    result.value = `已清掉 ${r.cards} 张在线素材的离线副本，腾出 ${kb(r.freed)}${r.keptInUse ? `；有 ${r.keptInUse} 个副本还被别处用着，已保留` : ''}`
    toast.success(result.value)
    props.onChanged?.()
    await scan(true)
  } catch (e) { error.value = `没清成：${e instanceof Error ? e.message : String(e)}。已清的不会回来，没清的照旧。` } finally { busy.value = false }
}
async function reclaim(): Promise<void> {
  if (!plan.value || !REAL_RECLAIM_APPROVED || readOnly.value) return
  const hashes = plan.value.removable.map((f) => f.hash)
  const ok = await askConfirm({ title: '清理没用到的文件', message: `清理 ${hashes.length} 个文件，共 ${kb(plan.value.removableBytes)}。清理后不能撤销。`, confirmLabel: `清理 ${hashes.length} 个`, danger: true })
  if (!ok) return
  busy.value = true
  try {
    const r = await runCleanup(svc.db, hashes, { approved: REAL_RECLAIM_APPROVED, heldForUndo: svc.assetCenter.store.heldForUndo() })
    result.value = `已清理 ${r.removed.length} 个文件，腾出 ${kb(r.freed)}${r.skipped.length ? `；${r.skipped.length} 个文件刚被用上，已跳过` : ''}`
    toast.success(result.value)
    props.onChanged?.()
    await scan(true)
  } catch (e) { error.value = `没清完：${e instanceof Error ? e.message : String(e)}。已清的不会回来，没清的照旧。` } finally { busy.value = false }
}
</script>

<template>
  <div class="as-clean" data-testid="asset-cleanup">
    <section v-if="busy && !plan" class="as-clean__sec" data-testid="cleanup-scanning">
      <p><strong>正在核对谁在用……</strong></p>
      <ul class="as-clean__prog"><li v-for="r in progress" :key="r.stage"><span>{{ r.stage }}</span><small>{{ r.done >= r.total ? '✓' : `${r.done}/${r.total}` }}</small></li></ul>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="cleanup-cancel-scan" @click="cancelled = true">取消</button>
    </section>
    <p v-if="error" class="as-edit__error" role="alert" data-testid="cleanup-error">{{ error }}<button class="trpg-btn trpg-btn--small" type="button" @click="scan()">重新核对</button></p>
    <template v-if="plan">
      <section class="as-clean__sec" data-testid="cleanup-done">
        <p><strong>核对完成</strong><small> · {{ new Date(plan.at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) }}</small></p>
        <p data-testid="cleanup-removable">可以清理 {{ plan.removable.length }} 个文件，共 {{ kb(plan.removableBytes) }}<button v-if="plan.removable.length" class="mn-link as-clean__toggle" type="button" data-testid="cleanup-toggle-list" @click="showList = !showList">{{ showList ? '收起' : '看清单' }}</button></p>
        <ul v-if="showList" class="as-clean__list"><li v-for="f in plan.removable" :key="f.hash"><span>{{ f.mime }}</span><span>{{ kb(f.size) }}</span><small>不在任何地方使用</small></li></ul>
        <p data-testid="cleanup-kept">保留 {{ plan.kept.length }} 个<button v-if="plan.kept.length" class="mn-link as-clean__toggle" type="button" data-testid="cleanup-toggle-kept" @click="showKept = !showKept">{{ showKept ? '收起' : '看原因' }}</button></p>
        <ul v-if="showKept" class="as-clean__list"><li v-for="f in plan.kept" :key="f.hash"><small>{{ f.why }}</small><span>{{ kb(f.size) }}</span></li></ul>
      </section>
      <section class="as-clean__sec" data-testid="cleanup-offline">
        <p>在线素材的离线副本 {{ kb(plan.offlineBytes) }}（{{ plan.offline.length }} 个）<small class="as-edit__hint"> 不是你的文件，清掉以后用到时会重新取</small></p>
        <button class="trpg-btn" type="button" :disabled="busy || readOnly || !plan.offline.length" :title="readOnly ? '这个窗口只能查看，不能清理' : !plan.offline.length ? '没有离线副本' : ''" data-testid="cleanup-offline-btn" @click="clearCopies">只清离线副本</button>
      </section>
      <p v-if="result" class="as-edit__hint" role="status" data-testid="cleanup-result">{{ result }}</p>
      <footer class="as-clean__foot">
        <p v-if="!REAL_RECLAIM_APPROVED" class="as-edit__hint" data-testid="cleanup-pending-note">可以清掉约 {{ kb(plan.removableBytes) }}。真正清理文件的功能还没有开放（要先经过你的批准），现在只能看清单。</p>
        <template v-else>
          <button class="trpg-btn" type="button" @click="scan()">重新核对</button>
          <button class="trpg-btn trpg-btn--danger" type="button" :disabled="busy || readOnly || !plan.removable.length" data-testid="cleanup-go" @click="reclaim">清理 {{ plan.removable.length }} 个</button>
        </template>
      </footer>
    </template>
  </div>
</template>
