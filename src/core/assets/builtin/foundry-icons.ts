// Foundry 程序自带的图标（icons/svg/…）不在任何模组包里：画的时候用 Game-icons 里相近的代替。只认这个前缀；存档里的地址一个字不改。
import { loadGameIcons } from './game-icons'

const PREFIX = /^icons\/svg\/([a-z0-9-]+)\.svg$/i
/** Foundry v14 程序里出现、Game-icons 里没有同名的。 */
export const FOUNDRY_ICON_LOOKALIKE: Readonly<Record<string, string>> = {
  angel: 'angel-wings', blind: 'blindfold', book: 'open-book', burrow: 'mole', 'card-hand': 'card-random', cave: 'cave-entrance', city: 'modern-city', combat: 'crossed-swords',
  d20: 'dice-twenty-faces-twenty', 'd20-black': 'dice-twenty-faces-twenty', 'd20-grey': 'dice-twenty-faces-twenty', 'd20-highlight': 'dice-twenty-faces-twenty', daze: 'star-swirl', deaf: 'hearing-disabled', degen: 'bleeding-wound',
  'door-closed-outline': 'closed-doors', 'door-exit': 'exit-door', 'door-locked-outline': 'locked-door', 'door-open-outline': 'open-gate', 'door-secret-outline': 'secret-door',
  down: 'arrow-dunk', downgrade: 'armor-downgrade', explosion: 'bright-explosion', eye: 'all-seeing-eye', frozen: 'frozen-body', hazard: 'hazard-sign', 'holy-shield': 'cross-shield', 'item-bag': 'knapsack', jump: 'jump-across', levels: 'stairs',
  light: 'light-bulb', 'light-off': 'light-bulb', lightning: 'lightning-arc', 'mage-shield': 'magic-shield', mountain: 'mountain-cave', 'mystery-man': 'cowled', net: 'fishing-net', paralysis: 'frozen-body', pawprint: 'paw-print', regen: 'health-increase',
  ruins: 'ancient-ruins', skull: 'skull-crossed-bones', sleep: 'night-sleep', sound: 'sound-on', statue: 'colombian-statue', sword: 'broadsword', tankard: 'beer-stein', target: 'targeting', temple: 'greek-temple', tower: 'evil-tower', trap: 'wolf-trap',
  unconscious: 'knockout', up: 'arrow-wings', video: 'video-camera', 'wall-direction': 'direction-signs', whale: 'sperm-whale', wing: 'liberty-wing',
}
export const FOUNDRY_ICON_GENERIC = 'uncertainty'
export const FOUNDRY_ICON_NOTE = 'Foundry 自带图标，用相近的代替'

export const isFoundryIcon = (src: string): boolean => PREFIX.test(src)

/** 代替图的 data: 地址（白图黑边，作者给的染色照样盖得上）；不是自带图标 = null。 */
export async function foundryIconUrl(src: string): Promise<string | null> {
  const name = PREFIX.exec(src)?.[1]?.toLowerCase()
  if (!name) return null
  const icons = await loadGameIcons()
  const svg = icons.svgOf(name) ?? icons.svgOf(FOUNDRY_ICON_LOOKALIKE[name] ?? '') ?? icons.svgOf(FOUNDRY_ICON_GENERIC)
  return svg && `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('viewBox', 'width="512" height="512" viewBox').replace('fill="currentColor"', 'fill="#fff" stroke="#000" stroke-width="14" paint-order="stroke"'))}`
}
