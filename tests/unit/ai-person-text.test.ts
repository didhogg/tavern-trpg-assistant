import { createPinia, defineStore, setActivePinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { isolatedPinia } from '../../src/ui/person/person-ai-text'

const useShared = defineStore('shared', () => ({ n: ref(1) }))
const usePerson = defineStore('person', () => ({ id: ref<string | null>(null) }))

describe('看不见的人物页：人物状态单独一份，其它共用', () => {
  it('另一份里的人物状态是新的，改它不影响你正在看的；共用的状态是同一个', () => {
    const main = createPinia()
    setActivePinia(main)
    const shared = useShared()
    usePerson().id = '你正在看的人'
    const other = isolatedPinia(main, ['person'])
    expect(useShared(other)).toBe(shared)
    const p = usePerson(other)
    expect(p.id).toBeNull()
    p.id = '后台读的人'
    expect(usePerson(main).id).toBe('你正在看的人')
  })
})
