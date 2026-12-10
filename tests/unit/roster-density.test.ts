import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { ListView } from '../../src/stores/roster'
import { reloadRosterDensity, useRosterDensity } from '../../src/stores/roster-view'

function memoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v) },
    removeItem: (k: string) => { map.delete(k) },
    clear: () => { map.clear() },
  }
}

describe('roster density persistence per category', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage())
    reloadRosterDensity()
  })

  it('defaults every category to normal', () => {
    const view = ref<ListView>('party')
    const density = useRosterDensity(() => view.value)
    expect(density.value).toBe('normal')
    view.value = 'enemy'
    expect(density.value).toBe('normal')
  })

  it('persists independently per category and survives reload', () => {
    const view = ref<ListView>('party')
    const density = useRosterDensity(() => view.value)
    density.value = 'detailed'
    view.value = 'enemy'
    density.value = 'compact'
    view.value = 'npc'
    expect(density.value).toBe('normal')

    reloadRosterDensity()
    view.value = 'party'
    expect(density.value).toBe('detailed')
    view.value = 'enemy'
    expect(density.value).toBe('compact')
    view.value = 'npc'
    expect(density.value).toBe('normal')
  })

  it('falls back to normal on corrupt storage', () => {
    localStorage.setItem('trpg-assistant:roster-density-v1', '{bad-json')
    reloadRosterDensity()
    const density = useRosterDensity(() => 'party')
    expect(density.value).toBe('normal')
  })
})
