// 模拟酒馆的 /scripts/world-info.js（只给 e2e 用）：插件只取这里的新条目模板。字段名照 T0 真机读出的
// newWorldInfoEntryTemplate（docs/handoff/P11-1_AI可见性_接口调研与执行文档.md §8 T0 试1）。
export const newWorldInfoEntryTemplate = {
  key: [], keysecondary: [], comment: '', content: '', constant: false, vectorized: false, selective: true, selectiveLogic: 0,
  addMemo: false, order: 100, position: 0, disable: false, ignoreBudget: false, excludeRecursion: false, preventRecursion: false,
  matchPersonaDescription: false, matchCharacterDescription: false, matchCharacterPersonality: false, matchCharacterDepthPrompt: false,
  matchScenario: false, matchCreatorNotes: false, delayUntilRecursion: 0, probability: 100, useProbability: true, depth: 4,
  outletName: '', group: '', groupOverride: false, groupWeight: 100, scanDepth: null, caseSensitive: null, matchWholeWords: null,
  useGroupScoring: null, automationId: '', role: null, sticky: null, cooldown: null, delay: null, triggers: [],
}
