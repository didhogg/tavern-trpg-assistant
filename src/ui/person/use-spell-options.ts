// 加法术窗口的“能学哪些法术”只读取数：同一人物、职业等级没变、库没变就用上次结果，不重算；算时界面先列全部。
import { ref, watch } from 'vue'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useLibViewStore } from '../../stores/libview'
import { usePersonStore } from '../../stores/person'
import type { Displayed } from '../../rules/kernel/shown'
import type { SpellOptions } from '../../stores/person-reads'

const cache = new Map<string, Displayed<SpellOptions>>()

/** 缓存钥匙只含会影响“可学清单”的东西：哪个人、职业/子职业物品编号与等级/来源编号、战役资料库设置与库版本。 */
function optionsKey(personId: string, ownerKey: string, items: unknown[], library: unknown, generation: number): string {
  const classes = (items ?? []).filter((row) => {
    const it = row as { type?: unknown }
    return it?.type === 'class' || it?.type === 'subclass'
  }).map((row) => {
    const it = row as { id?: unknown; type?: unknown; system?: Record<string, unknown>; flags?: { plutonium?: Record<string, unknown> } }
    const sc = it.system ?? {}, pl = it.flags?.plutonium ?? {}
    return [it.id, it.type, sc.identifier ?? null, sc.levels ?? null, sc.classIdentifier ?? null, pl.source ?? null, pl.hash ?? null]
  })
  return JSON.stringify([ownerKey, personId, library ?? null, generation, classes])
}

export function useSpellOptions(enabled: () => boolean) {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const libView = useLibViewStore()
  const person = usePersonStore()
  const options = ref<Displayed<SpellOptions> | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  let seq = 0
  const key = (): string => {
    if (!enabled() || !person.id || !person.sheet) return ''
    return optionsKey(person.id, campaign.owner?.ownerKey ?? '', person.sheet.items ?? [], libView.campaignLib, Number(app.svc().backend.library.service.generation ?? 0))
  }
  async function reload(): Promise<void> {
    const k = key(), n = ++seq // 先占号：换了人或有现成结果时，还在路上的旧结果作废
    if (!k) { options.value = null; loading.value = false; error.value = null; return }
    const hit = cache.get(k)
    if (hit) { options.value = hit; loading.value = false; error.value = null; return }
    loading.value = true
    error.value = null
    try {
      const out = await person.spellOptions()
      if (n !== seq) return
      if (!out) throw new Error('没算出能学哪些法术')
      if (cache.size > 40) cache.clear()
      cache.set(k, out)
      options.value = out
    } catch (e) {
      if (n !== seq) return
      options.value = null
      error.value = e instanceof Error ? e.message : String(e)
    } finally {
      if (n === seq) loading.value = false
    }
  }
  watch(key, () => { void reload() }, { immediate: true })
  return { options, loading, error, reload }
}
