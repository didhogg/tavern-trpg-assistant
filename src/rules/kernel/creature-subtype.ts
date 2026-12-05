import { asData, fromAuthor, fromEntry, joined, type FrameText } from './shown'

export const cleanSubtype = (tag: string): string => tag.trim().replace(/^@(?=[a-z])/i, '')
export const subtypeKey = (tag: string): string => cleanSubtype(tag).toLowerCase()
export const splitSubtypes = (value: string): string[] => value.split(/[,;，；、]/u).map(cleanSubtype).filter(Boolean)
export const subtypeNamePath = (tag: string): string[] => ['Parser', 'MON_TAG_TO_CN', subtypeKey(tag)]

export function subtypeText(value: string): FrameText {
  return joined(splitSubtypes(value).map(tag => /[a-z]/i.test(tag)
    ? fromEntry(tag, fromAuthor(tag, subtypeNamePath(tag)))
    : asData(tag)), '、')
}
