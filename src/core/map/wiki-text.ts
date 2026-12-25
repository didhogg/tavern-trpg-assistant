// 百科的词条写法 [[目标|显示]]：认它、去掉括号给人看。原件和编辑框里的字不改。
/** 原文少写一个右括号的也认。 */
export const WIKI = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]?/g
/** 显示用：去掉括号，有显示字的用显示字。 */
export const plainWiki = (s: string): string => (s.includes('[[') ? s.replace(WIKI, (_all, to: string, show?: string) => show?.trim() || to.trim()) : s)
