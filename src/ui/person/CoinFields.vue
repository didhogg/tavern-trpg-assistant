<script lang="ts">
/** Parse input only; all wallet arithmetic lives in the kernel. */
export function parseCoinFields(keys: readonly string[], fields: Record<string, string>) {
  const amounts: Record<string, number> = {}, invalid: string[] = []
  for (const k of keys) {
    const text = fields[k]?.trim() ?? '', n = Number(text)
    if (!text) continue
    if (!/^\d+$/.test(text) || !Number.isSafeInteger(n)) invalid.push(k)
    else if (n) amounts[k] = n
  }
  return { amounts, invalid }
}
</script>

<script setup lang="ts">
import type { Glossary } from '../../rules/kernel/people'
import type { Coins } from '../../rules/kernel/frame/coins'
import { coinName } from './view'

defineProps<{ keys: string[]; glossary: Glossary | null; balance: Coins; invalid: string[]; disabled?: boolean }>()
const fields = defineModel<Record<string, string>>({ required: true })
function type(key: string, e: Event) { fields.value = { ...fields.value, [key]: (e.target as HTMLInputElement).value } }
</script>

<template>
  <div>
    <div class="coin-fields">
      <label v-for="key in keys" :key="key">
        <span class="coin-label">{{ coinName(glossary, key) }}</span>
        <input class="trpg-input" type="text" inputmode="numeric" autocomplete="off" :value="fields[key] ?? ''" :aria-label="coinName(glossary, key)" :aria-invalid="invalid.includes(key) || undefined" :disabled="disabled" :data-testid="`coin-input-${key}`" @input="type(key, $event)">
        <small>现有 {{ balance[key] }}</small>
      </label>
    </div>
    <p v-if="invalid.length" class="pf-error coin-error" role="alert">只能填整数</p>
  </div>
</template>
