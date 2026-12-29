// 支线 IMP-1：墙体数据仓库锁在固定提交，不跟着上游 main 走。
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import registry from '../../src/library/sources.json'
import { SCENE_DATA_URL } from '../../src/rules/kernel/input'

describe('版本锁定', () => {
  it('三个仓库都是完整的提交号；墙体地址带提交号', () => {
    for (const c of [registry.codeSets.cn.commit, registry.codeSets.en.commit, registry.plutoniumScenes.commit]) expect(c).toMatch(/^[0-9a-f]{40}$/)
    expect(SCENE_DATA_URL).toBe(`https://raw.githubusercontent.com/TheGiddyLimit/plutonium-scenes/${registry.plutoniumScenes.commit}`)
  })
  it('作者程序和登记表是同一版', () => {
    for (const [id, set] of Object.entries(registry.codeSets)) expect(JSON.parse(readFileSync(`vendor/${id}/manifest.json`, 'utf8'))).toMatchObject({ commit: set.commit, version: set.version })
  })
})
