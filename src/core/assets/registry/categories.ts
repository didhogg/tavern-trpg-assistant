// 默认分类登记（返修 §0.3-3，替代设计 §9.3.4 / §9.3.5 里「队伍 / NPC / 敌人」的写法）。
//   默认分类不再从人物界面取，也不再由某个用途固定一套：它们是登记表的数据——
//     · 通用（任何体系都有）：音乐音效 = 音乐 / 环境音 / 音效；地图图标 = 按地图用途的分组（下面 ICON_GROUPS）。
//     · 体系提供（rules/system-modules.ts 每个体系的 assets 登记）：dnd5e 的头像 / 棋子 = 生物（再按体系的生物类型分）/ 载具 / 物件。
//   子分类里「按资料读」的（生物类型）由登记里写的提供方名字在 services 里接上（AssetCatalog.dynamic），没有资料就没有子分类，不编。
//   分类编号：通用默认 = default:<用途>:<分类>[:<子类>]；体系默认 = sys:<体系>:<用途>:<分类>[:<子类>]，不同体系的同名分类不会串号。
//   用户改过的（改名 / 隐藏 / 排序 / 往下加子类）只记差别在 assetCategories 同编号一行，默认表以后改了不会弄丢用户的整理。
//   旧默认编号（default:头像|棋子:party|npc|enemy|other[:类型]）仍然认：能确定等价的映射到新分类（敌人下的生物类型 = 生物下的同一类型），
//   其余按「旧分类」继续显示（只在有素材在用或用户改过它时才出现），不改写用户的素材记录，也不批量扔进未分类。
import type { AssetCategory } from '../records'

export interface CategoryDef {
  id: string
  name: string
  children?: readonly CategoryDef[]
  /** 子分类由哪个提供方按资料读（生物类型等）；提供方在 services 里接，没资料就没有子分类。 */
  dynamic?: string
  /** 内置图标按名字 / 英文标签里的关键词归到这个分类（声明式，不逐个图标登记）。 */
  match?: readonly string[]
  /** 内置包自带分类整类映射到这个分类（如 Phosphor 的 games → 游戏与娱乐）。 */
  native?: readonly string[]
  /** 名字词序自由的包（Game-icons）里，名字中任一个词等于它就算。 */
  words?: readonly string[]
}

/** 一个规则体系的素材登记（rules/system-modules.ts 的体系登记里写；family = 体系编号如 dnd5e）。 */
export interface SystemAssets {
  family: string
  label: string
  /** 这个体系读的作者资料格式（library/sources.json 的 codeSets[].format）。 */
  formats: readonly string[]
  /** 每个用途的默认分类。 */
  categories: Readonly<Record<string, readonly CategoryDef[]>>
  /** 种族类别以外的规则 id：生物类型提供方要从这个体系的哪个规则读资料格式表（默认取体系里第一个规则）。 */
  ruleFor?: string
  /**
   * 存到我的素材时「有真实数据依据」的默认分类建议（返修 §0.3-5 第 3 级）：作者的条目类别 → 用途下的分类。
   * typeFrom = 'creatureType' 时再按条目的生物类型细到子分类（那个类型在资料里能对上才细，对不上就停在父分类，不猜）。
   */
  suggest?: ReadonlyArray<{ props: readonly string[]; uses: readonly string[]; category: string; typeFrom?: 'creatureType' }>
  /** 旧默认分类 → 新分类的确定等价关系：正则匹配旧编号，to 里 $1 $2 引用捕获组。 */
  legacy?: ReadonlyArray<{ from: string; to: string }>
}

// ───────── 通用默认分类 ─────────
/**
 * 地图图标的 18 个互斥内容分类（设计 §R8.1；一个图标只落一组，不重复）。落位优先级（驾驶员 12-19 批准的修正，placeIcon）：
 *   ① 用户自己指定的分类（用户改动差别，不在这里）→ ② 名称 / 语义关键词 / 官方标签（本表 match、words，按组序命中第一组）
 *   → ③ 资源包自带分类的整类映射（native，只留内容单一、可靠的分类）→ ④ 没有可靠依据 = 未分类（不硬塞）。
 *   match：图标名 = 关键词、或以「关键词-」开头（名词在前的包，如 Phosphor：computer-tower 不会因为含 tower 进建筑），或官方英文标签整条相等。
 *   words：名字里任一个词等于它（名字词序自由的包，如 Game-icons：stone-tower、crossed-swords）；名词在前的包不用，免得 shield-check 这种安全图标进武器。
 *   一律整词，不做子串匹配。关键词参照 Foundry JournalEntry.noteIcons 的概念，不复制图形；全按登记表批量落位，不逐个图标处理。
 */
export const ICON_GROUPS: readonly CategoryDef[] = [
  { id: 'settlement', name: '城镇与聚落', match: ['city', 'town', 'village', 'house', 'houses', 'buildings', 'castle', 'tent', 'campfire', 'tipi', 'windmill'], words: ['city', 'town', 'village', 'castle', 'fortress', 'citadel', 'tent', 'campfire', 'camp', 'palace', 'cabin', 'hut', 'houses', 'watchtower', 'house', 'home', 'village-hall'] },
  { id: 'building', name: '建筑与设施', match: ['building', 'bank', 'church', 'mosque', 'synagogue', 'barn', 'factory', 'warehouse', 'storefront', 'lighthouse', 'tower', 'temple', 'door', 'hospital', 'garage'], words: ['tower', 'temple', 'church', 'door', 'gate', 'portcullis', 'fountain', 'well', 'bridge-gate', 'altar', 'tomb', 'tombstone', 'pyramid', 'lighthouse', 'windmill', 'barn', 'forge', 'anvil', 'stable', 'shop', 'tavern', 'prison', 'dungeon', 'ruins', 'obelisk', 'colosseum', 'stairs', 'ladder', 'wall', 'walls', 'fence', 'fort', 'ruin', 'monument', 'statue'] },
  { id: 'terrain', name: '自然与地形', match: ['mountains', 'tree', 'trees', 'plant', 'leaf', 'flower', 'cactus', 'waves', 'water', 'drop', 'island', 'cloud', 'sun', 'moon', 'snowflake', 'volcano'], words: ['mountain', 'mountains', 'tree', 'trees', 'forest', 'leaf', 'flower', 'cactus', 'wave', 'waves', 'water', 'island', 'cloud', 'sun', 'moon', 'snow', 'snowflake', 'volcano', 'cave', 'river', 'lake', 'desert', 'swamp', 'rock', 'stone', 'grass', 'oak', 'pine', 'palm', 'mushroom', 'hill', 'cliff', 'beach', 'waterfall', 'star', 'rainbow', 'wind', 'tornado', 'tsunami', 'meteor', 'comet', 'planet', 'earth', 'sea', 'ocean', 'ice', 'frozen', 'sand', 'dust', 'mud', 'coral', 'seaweed', 'branch', 'branches', 'vine', 'wood-log', 'bamboo'] },
  { id: 'route', name: '道路与通行', match: ['road', 'bridge', 'path', 'signpost', 'compass', 'map-trifold', 'boat', 'sailboat', 'horse', 'train', 'cart', 'car', 'airplane', 'bus', 'bicycle', 'ambulance'], words: ['road', 'bridge', 'path', 'signpost', 'compass', 'boat', 'ship', 'sailboat', 'galleon', 'horse', 'cart', 'carriage', 'wagon', 'train', 'anchor', 'raft', 'canoe', 'sled', 'caravan', 'crossroad', 'crossroads', 'milestone', 'paved', 'truck', 'traffic', 'road-sign', 'sign-post', 'trail', 'footprint', 'footprints', 'bus', 'taxi', 'subway', 'tram', 'plane', 'airplane', 'rocket-ship', 'ufo'] },
  { id: 'explore', name: '探索与冒险', match: ['flag', 'map-pin', 'target', 'binoculars', 'treasure', 'key', 'scroll', 'book', 'books', 'backpack', 'lantern'], words: ['flag', 'banner', 'treasure', 'chest', 'key', 'keys', 'scroll', 'map', 'telescope', 'binoculars', 'backpack', 'lantern', 'torch', 'compass-rose', 'quest', 'trophy', 'coin-pouch', 'treasure-map', 'spyglass', 'meeple', 'target', 'bullseye', 'finish', 'start', 'goal', 'journey', 'quest-scroll', 'hourglass-quest'] },
  { id: 'danger', name: '危险与事件', match: ['warning', 'skull', 'bomb', 'fire', 'lightning', 'siren', 'prohibit', 'trap', 'biohazard', 'radioactive', 'flame', 'fallout-shelter'], words: ['skull', 'skulls', 'bomb', 'fire', 'flame', 'lightning', 'trap', 'danger', 'poison', 'skeleton', 'bones', 'death', 'grave', 'explosion', 'acid', 'spikes', 'skull-crossed-bones', 'cursed', 'curse', 'warning', 'blood', 'bleeding', 'bolt', 'burning', 'explosive', 'nuclear', 'radioactive', 'toxic', 'virus', 'wound', 'wounded', 'shock', 'electric-shock', 'spiky', 'thorny', 'spikes', 'falling'] },
  { id: 'people', name: '人物与生物', match: ['user', 'users', 'person', 'baby', 'paw-print', 'bird', 'cat', 'dog', 'fish', 'bug', 'butterfly', 'ghost', 'alien', 'robot', 'detective'], words: ['dragon', 'wolf', 'bear', 'horse-head', 'bird', 'cat', 'dog', 'fish', 'snake', 'spider', 'bat', 'rat', 'ghost', 'goblin', 'orc', 'elf', 'dwarf', 'knight', 'wizard', 'witch', 'king', 'queen', 'monk', 'ninja', 'pirate', 'viking', 'soldier', 'archer', 'person', 'people', 'human', 'face', 'head', 'beast', 'monster', 'demon', 'angel', 'vampire', 'zombie', 'troll', 'giant', 'unicorn', 'griffin', 'phoenix', 'kraken', 'hydra', 'lizard', 'frog', 'owl', 'eagle', 'raven', 'crow', 'lion', 'tiger', 'boar', 'deer', 'fox', 'rabbit', 'cow', 'pig', 'sheep', 'goat', 'insect', 'ant', 'bee', 'scorpion', 'crab', 'octopus', 'squid', 'shark', 'whale', 'dinosaur', 'skeleton-warrior', 'barbarian', 'druid', 'cleric', 'rogue', 'bard', 'paladin', 'assassin', 'thief', 'jester', 'gnome', 'halfling', 'centaur', 'mermaid', 'minotaur', 'golem', 'imp', 'wraith', 'lich', 'mummy', 'werewolf', 'yeti', 'wing', 'wings', 'tentacle', 'tentacles', 'claw', 'egg', 'eggs', 'eye-monster', 'beetle', 'worm', 'hive', 'mouth', 'tail', 'paw', 'bull', 'mouse', 'dove', 'chicken', 'bone', 'fighter', 'man', 'body', 'dress-person'], native: ['people'] },
  { id: 'weapon', name: '武器与战斗', match: ['sword', 'axe', 'bow', 'crossbow', 'dagger', 'knife', 'spear', 'helmet', 'baseball-bat', 'boxing-glove'], words: ['sword', 'swords', 'broadsword', 'longsword', 'shortsword', 'saber', 'sabre', 'scimitar', 'rapier', 'katana', 'dagger', 'knife', 'axe', 'battleaxe', 'hatchet', 'bow', 'crossbow', 'arrow', 'arrows', 'quiver', 'spear', 'javelin', 'lance', 'halberd', 'pike', 'trident', 'mace', 'flail', 'hammer', 'warhammer', 'club', 'staff-weapon', 'whip', 'scythe', 'sickle', 'shield', 'armor', 'armour', 'helmet', 'gauntlet', 'gauntlets', 'breastplate', 'cannon', 'catapult', 'ballista', 'gun', 'pistol', 'rifle', 'musket', 'shotgun', 'bullet', 'bullets', 'grenade', 'sling', 'shuriken', 'nunchaku', 'boomerang', 'claws', 'fangs', 'battle', 'war', 'combat', 'duel', 'fist', 'punch', 'kick', 'slash', 'stab', 'pierce', 'parry', 'riposte', 'tank', 'rocket', 'missile', 'laser', 'blade', 'blades', 'spiked', 'helm', 'heavy-armor', 'strike', 'striking', 'bolas', 'ram', 'shot', 'target-practice', 'burning-blade', 'crossed'] },
  { id: 'magic', name: '魔法与符号', match: ['pentagram', 'sparkle', 'magic-wand', 'wand', 'crystal-ball', 'moon-stars', 'hexagon'], words: ['magic', 'magical', 'spell', 'rune', 'runes', 'wand', 'staff', 'orb', 'crystal', 'gem', 'amulet', 'talisman', 'potion', 'elixir', 'cauldron', 'grimoire', 'spellbook', 'pentacle', 'pentagram', 'sigil', 'glyph', 'ankh', 'yin', 'yang', 'triquetra', 'ritual', 'summon', 'summoning', 'sorcerer', 'sorcery', 'wizard-staff', 'enchanted', 'enchantment', 'curse-symbol', 'aura', 'halo', 'sparkles', 'sparkle', 'mystic', 'arcane', 'divine', 'holy', 'cross', 'ouroboros', 'all-seeing-eye', 'third-eye', 'portal', 'vortex', 'swirl', 'rune-stone', 'crown', 'ring', 'scepter', 'sceptre', 'mirror', 'tarot', 'eye', 'eyes', 'light', 'lights', 'glowing', 'shining', 'star-sparkle', 'hex', 'hexagram', 'pentacle', 'zodiac', 'astrolabe', 'sun-moon', 'moon-phase', 'spiral-magic', 'soul', 'spirit', 'mana', 'spellcaster'] },
  { id: 'item', name: '物品与道具', match: ['food', 'fruit', 'vegetable', 'groceries', 'drink', 'drinks', 'beverage', 'beverages', 'alcohol', 'cooking', 'cuisine', 'restaurant', 'dessert', 'snack', 'bread', 'cookie', 'cake', 'beer-bottle', 'beer-stein', 'wine', 'coffee', 'cheese', 'hamburger', 'pizza', 'fork-knife', 'cooking-pot', 'bowl-food', 'brandy', 'champagne', 'cheers', 'cup', 'bag', 'backpack', 'basket', 'bell', 'bottle', 'candle', 'lamp'], words: ['bread', 'cake', 'cheese', 'meat', 'apple', 'beer', 'wine', 'mug', 'cup', 'bottle', 'flask', 'food', 'drink', 'barrel', 'bag', 'sack', 'basket', 'bell', 'candle', 'lamp', 'rope', 'chain', 'box', 'crate', 'chest', 'book', 'books', 'paper', 'letter', 'parchment', 'bandage', 'tool', 'tools', 'pickaxe', 'shovel', 'saw', 'hook', 'pot', 'pan', 'spoon', 'fork', 'plate', 'bowl', 'jug', 'jar', 'vase', 'dice', 'torch', 'tent-kit', 'coin', 'coins', 'gold', 'gems', 'jewel', 'necklace', 'clothes', 'boots', 'boot', 'hat', 'cloak', 'robe', 'gloves', 'belt', 'pouch', 'purse', 'key-ring', 'lock', 'padlock', 'clock', 'hourglass', 'compass', 'telescope', 'spyglass', 'lantern', 'brazier', 'brick', 'bucket', 'wood', 'wooden', 'glass', 'glasses', 'needle', 'knot', 'pin', 'cage', 'pipe', 'chair', 'table', 'medal', 'soap', 'pile', 'banana', 'orange', 'chicken-leg', 'fishing', 'tube', 'can', 'cup-tea', 'kitchen', 'shoes', 'jacket', 'shirt', 'dress', 'suit', 'cap', 'hat-wizard', 'ball', 'bowling', 'egg-cooked'], native: ['objects'] },
  { id: 'game', name: '游戏与娱乐', match: ['dice-five', 'dice-six', 'dice-four', 'dice-three', 'dice-two', 'dice-one', 'poker-chip', 'puzzle-piece', 'checkerboard', 'spade', 'club', 'diamond', 'heart', 'cards', 'game-controller'], words: ['dice', 'die', 'cards', 'card', 'chess', 'pawn', 'rook', 'bishop', 'game', 'puzzle', 'joker', 'domino', 'dominoes', 'roulette', 'lottery', 'music', 'drum', 'flute', 'lute', 'harp', 'horn', 'trumpet', 'violin', 'guitar', 'piano', 'mask', 'theater', 'theatre', 'party', 'toy', 'balloon', 'gift', 'ticket', 'meeple', 'player', 'bowling', 'podium', 'ball-game', 'soccer', 'football', 'basketball', 'baseball', 'golf', 'tennis', 'video-game', 'arcade', 'joystick'], native: ['games'] },
  { id: 'money', name: '钱财与商业', match: ['coin', 'coins', 'money', 'wallet', 'credit-card', 'currency-dollar', 'bank', 'receipt', 'shopping-cart', 'shopping-bag', 'storefront', 'tag', 'barcode', 'scales'], words: ['money', 'coin', 'coins', 'gold', 'treasury', 'wallet', 'purse', 'bank', 'trade', 'trading', 'market', 'merchant', 'price', 'scales', 'cash', 'bill', 'bills', 'banknote', 'receive-money', 'pay-money', 'bribe'], native: ['finances', 'commerce'] },
  { id: 'health', name: '健康与医疗', match: ['heart', 'heartbeat', 'pill', 'syringe', 'first-aid', 'first-aid-kit', 'stethoscope', 'bandaids', 'virus', 'tooth', 'thermometer'], words: ['health', 'heal', 'healing', 'medical', 'medicine', 'first-aid', 'bandage', 'syringe', 'pill', 'pills', 'herbs', 'herb', 'remedy', 'cure', 'lungs', 'heart', 'heartbeat', 'organ', 'brain', 'stethoscope', 'thermometer', 'hospital', 'doctor', 'nurse', 'plague'], native: ['health & wellness'] },
  { id: 'comms', name: '通讯与媒体', match: ['chat', 'envelope', 'phone', 'megaphone', 'broadcast', 'newspaper', 'camera', 'video-camera', 'microphone', 'radio', 'television', 'speaker-high', 'rss', 'at', 'share', 'bell-ringing'], words: ['message', 'messages', 'chat', 'letter-mail', 'mail', 'envelope', 'phone', 'telephone', 'megaphone', 'broadcast', 'newspaper', 'camera', 'microphone', 'radio', 'speaker', 'rss', 'signal', 'antenna', 'pigeon-message', 'speech', 'talk', 'talking', 'conversation', 'whisper', 'shout'], native: ['communications', 'media'] },
  { id: 'writing', name: '文书与创作', match: ['pencil', 'pen', 'pen-nib', 'notebook', 'note', 'notepad', 'file', 'file-text', 'article', 'clipboard', 'folder', 'paint-brush', 'palette', 'text-aa', 'highlighter', 'eraser', 'stamp', 'certificate', 'books'], words: ['pen', 'pencil', 'quill', 'ink', 'inkwell', 'notebook', 'note', 'notes', 'paper', 'papers', 'page', 'document', 'documents', 'file', 'clipboard', 'folder', 'brush', 'palette', 'paint', 'canvas', 'stamp', 'seal', 'certificate', 'diploma', 'contract', 'edit', 'write', 'writing', 'draw', 'drawing', 'sketch', 'calligraphy', 'text', 'typewriter'], native: ['office', 'editor', 'design'] },
  { id: 'device', name: '设备与技术', match: ['gear', 'gear-six', 'wrench', 'screwdriver', 'cpu', 'computer-tower', 'desktop', 'laptop', 'monitor', 'hard-drive', 'battery', 'plug', 'plugs', 'wifi', 'bluetooth', 'usb', 'database', 'code', 'terminal', 'cloud-arrow-up', 'cloud-arrow-down'], words: ['gear', 'gears', 'cog', 'cogs', 'cogwheel', 'wrench', 'screwdriver', 'computer', 'laptop', 'monitor', 'chip', 'circuit', 'battery', 'plug', 'robot-arm', 'engine', 'machine', 'mechanism', 'mechanical', 'steam', 'lever', 'switch', 'button', 'power', 'electric', 'electricity', 'generator', 'drone', 'satellite', 'radar', 'sensor', 'tesla', 'coil', 'magnet', 'magnetic', 'electrical', 'drill', 'cube', 'wheel', 'disc', 'glider', 'tap', 'pipe-valve', 'valve', 'telescope-tech', 'laser-tech', 'nuclear-plant', 'pump', 'tank-fuel', 'oil', 'fuel', 'crane', 'piston', 'conveyor'], native: ['system', 'technology & development'] },
  { id: 'arrow', name: '箭头与方向', match: ['arrow', 'arrows', 'caret', 'chevron', 'compass-tool', 'navigation-arrow', 'cursor', 'direction', 'directions'], words: ['direction', 'directions', 'north', 'south', 'east', 'west', 'up', 'down', 'left', 'right', 'forward', 'backward', 'turn', 'u-turn', 'spiral', 'rotate'], native: ['arrows'] },
  { id: 'brand', name: '品牌标志', match: [], native: ['brands'] },
]

/** 内置图标的最小形状（名字 + 包自带分类 + 英文标签）。match = 名字是否名词在前（Phosphor）；any = 名字词序自由（Game-icons）。 */
export interface IconFacts { name: string; categories: readonly string[]; tags: readonly string[]; naming?: 'head' | 'any' }
const norm = (s: string): string => s.trim().toLowerCase().replace(/\s+/g, '-')
/** 整词匹配：名字 = 关键词，或以「关键词-」开头；官方英文标签整条等于关键词。 */
export function matchesKeyword(icon: Pick<IconFacts, 'name' | 'tags'>, kw: string): boolean {
  const n = norm(icon.name)
  return n === kw || n.startsWith(`${kw}-`) || icon.tags.some((t) => norm(t) === kw)
}
/** 名字里任一个词（或连续的几个词）等于关键词。 */
const hasWord = (name: string, w: string): boolean => `-${norm(name)}-`.includes(`-${w}-`)
/** 一个内置图标落在哪一组（组编号）；没有可靠依据 = null（未分类）。 */
export function placeIcon(icon: IconFacts): string | null {
  for (const g of ICON_GROUPS) {
    if (g.match?.some((kw) => matchesKeyword(icon, kw))) return g.id
    if (icon.naming === 'any' && g.words?.some((w) => hasWord(icon.name, w))) return g.id
  }
  for (const g of ICON_GROUPS) if ((g.native ?? []).some((c) => icon.categories.includes(c))) return g.id
  return null
}
const AUDIO: readonly CategoryDef[] = [
  { id: 'music', name: '音乐' }, { id: 'ambient', name: '环境音' }, { id: 'sfx', name: '音效' },
]
/** 任何体系都有的默认分类（按用途）。 */
export const GENERIC_CATEGORIES: Readonly<Record<string, readonly CategoryDef[]>> = { icon: ICON_GROUPS, audio: AUDIO }

// ───────── 编号与节点 ─────────
export interface SubCategory { value: string; label: string }
const enc = (v: string): string => encodeURIComponent(v)
/** 通用默认分类编号。 */
export const defaultCategoryId = (use: string, main: string, sub?: string): string => (sub ? `default:${use}:${main}:${enc(sub)}` : `default:${use}:${main}`)
/** 体系默认分类编号。 */
export const systemCategoryId = (family: string, use: string, main: string, sub?: string): string => (sub ? `sys:${family}:${use}:${main}:${enc(sub)}` : `sys:${family}:${use}:${main}`)

/** 默认分类编号：前缀 + 主分类 + 逐层子分类（子分类值编码；两层时和 defaultCategoryId / systemCategoryId 一样）。 */
const pathId = (prefix: string, path: readonly string[]): string => `${prefix}:${path[0]}${path.slice(1).map((x) => `:${enc(x)}`).join('')}`

export interface CategoryNode {
  id: string; name: string; parent: string | null; order: number; hidden: boolean
  /** 来自登记表（默认分类）；用户自建的是 false。 */
  fromDefault: boolean
  /** 体系专属（编号里有体系）；通用默认和用户自建没有。 */
  ruleId?: string
  /** 旧默认分类（队伍 / NPC 等）：只在有素材在用或用户改过时才出现，界面可标「旧分类」。 */
  legacy?: boolean
  /** 内置图标匹配关键词（只有地图图标分组有）。 */
  match?: readonly string[]
  /** 默认分类登记里原来的样子（改名 / 移动 / 删除后用来「恢复原名」「恢复默认分类」）；用户自建的没有。 */
  def?: { name: string; parent: string | null; order: number }
}

/** 旧默认分类（返修前的 people 一套）。名字照原样，用户已经看到并用过。 */
const LEGACY_MAIN: ReadonlyArray<{ id: string; name: string; order: number }> = [
  { id: 'party', name: '队伍', order: 1 }, { id: 'npc', name: 'NPC', order: 2 }, { id: 'enemy', name: '敌人', order: 3 }, { id: 'other', name: '其他', order: 4 },
]
const LEGACY_USES = ['portrait', 'token']
const isLegacyId = (id: string): boolean => /^default:(portrait|token):(party|npc|enemy|other)(:|$)/.test(id)

/** 旧编号 → 现在的编号（能确定等价的；其余原样）。读取时用，不改写素材记录。 */
export function canonicalCategoryId(id: string | null, systems: readonly SystemAssets[]): string | null {
  if (!id) return id
  for (const s of systems) for (const l of s.legacy ?? []) {
    const m = new RegExp(l.from).exec(id)
    if (m) return l.to.replace(/\$(\d)/g, (_x, n: string) => m[Number(n)] ?? '')
  }
  return id
}

export interface CategoryContext {
  use: string
  /** 当前体系的登记（没有 = 只有通用默认 + 自建）。 */
  system?: SystemAssets | null
  /** 全部已登记体系（旧编号映射用）。 */
  allSystems?: readonly SystemAssets[]
  /** 动态子分类（提供方名 → 子分类）。 */
  dynamic?: Readonly<Record<string, readonly SubCategory[]>>
  /** assetCategories 里这个用途的行（用户改过 / 自建的）。 */
  rows: readonly AssetCategory[]
  /** 现在有素材在用的分类编号（旧编号会先映射；旧分类只在这里或 rows 里出现才显示）。 */
  used?: ReadonlySet<string>
}

interface Flat { id: string; name: string; parent: string | null; order: number; ruleId?: string; match?: readonly string[] }
function flatten(defs: readonly CategoryDef[], idOf: (path: string[]) => string, dynamic: CategoryContext['dynamic'], ruleId?: string, upPath: string[] = [], upId: string | null = null): Flat[] {
  const out: Flat[] = []
  defs.forEach((d, i) => {
    const path = [...upPath, d.id]
    const id = idOf(path)
    out.push({ id, name: d.name, parent: upId, order: i + 1, ...(ruleId ? { ruleId } : {}), ...(d.match ? { match: d.match } : {}) })
    if (d.children) out.push(...flatten(d.children, idOf, dynamic, ruleId, path, id))
    if (d.dynamic) (dynamic?.[d.dynamic] ?? []).forEach((sub, j) => out.push({ id: idOf([...path, sub.value]), name: sub.label, parent: id, order: j + 1, ...(ruleId ? { ruleId } : {}) }))
  })
  return out
}

/**
 * 一个用途现在看得见的分类树：默认分类（通用 + 当前体系）+ 用户自建，用户改过的（assetCategories 同编号行）盖掉默认。
 * 交回按「主分类顺序 → 子分类顺序」排好的平铺列表；隐藏的带 hidden=true（界面默认不画，可在分类菜单里找回）。
 */
export function categoryNodes(ctx: CategoryContext): CategoryNode[] {
  const { use, system, dynamic, rows } = ctx
  const defaults: Flat[] = [
    ...flatten(GENERIC_CATEGORIES[use] ?? [], (path) => pathId(`default:${use}`, path), dynamic),
    ...(system ? flatten(system.categories[use] ?? [], (path) => pathId(`sys:${system.family}:${use}`, path), dynamic, system.family) : []),
  ]
  const byId = new Map<string, CategoryNode>()
  for (const d of defaults) byId.set(d.id, { id: d.id, name: d.name, parent: d.parent, order: d.order, hidden: false, fromDefault: true, def: { name: d.name, parent: d.parent, order: d.order }, ...(d.ruleId ? { ruleId: d.ruleId } : {}), ...(d.match ? { match: d.match } : {}) })
  // 旧默认分类：有素材在用、或用户改过它时才出现
  if (LEGACY_USES.includes(use)) {
    const wanted = new Set<string>([...(ctx.used ?? new Set<string>())].filter(isLegacyId))
    for (const r of rows) if (isLegacyId(r.id)) wanted.add(r.id)
    for (const id of wanted) {
      const m = /^default:[a-z]+:([a-z]+)(?::(.+))?$/.exec(id)
      const main = LEGACY_MAIN.find((x) => x.id === m?.[1])
      if (!main || byId.has(id) || canonicalCategoryId(id, ctx.allSystems ?? []) !== id) continue // 已能映射到新分类的不再单列
      const mainId = defaultCategoryId(use, main.id)
      if (!byId.has(mainId)) byId.set(mainId, { id: mainId, name: main.name, parent: null, order: 100 + main.order, hidden: false, fromDefault: true, legacy: true })
      if (m?.[2]) byId.set(id, { id, name: decodeURIComponent(m[2]), parent: mainId, order: 1, hidden: false, fromDefault: true, legacy: true })
    }
  }
  for (const r of rows) {
    if (r.use !== use) continue
    if (r.ruleId && system && r.ruleId !== system.family) continue // 别的体系的专属分类：不显示、不删
    const cur = byId.get(r.id)
    if (!cur && r.parent && r.parent.startsWith('sys:') && !byId.has(r.parent)) continue // 挂在别的体系默认分类下的自建子类：这个体系里不出现
    // 有行就以行为准（改名 / 挪位置 / 提到顶层都记在行里）；46ae6a1f 时期「隐藏」过、但里面还有素材的，照样看得见，不让素材消失
    const hidden = !!r.hidden && !ctx.used?.has(r.id)
    byId.set(r.id, { id: r.id, name: r.name || cur?.name || '', parent: r.parent, order: r.order, hidden, fromDefault: !!cur, ...(cur?.def ? { def: cur.def } : {}), ...(cur?.legacy ? { legacy: true } : {}), ...(r.ruleId ?? cur?.ruleId ? { ruleId: (r.ruleId ?? cur?.ruleId)! } : {}), ...(cur?.match ? { match: cur.match } : {}) })
  }
  // 任意层嵌套：先序排好（同层按 order；上级找不到的当顶层；防循环）
  const all = [...byId.values()]
  const kids = new Map<string | null, CategoryNode[]>()
  for (const n of all) { const k = n.parent && byId.has(n.parent) && n.parent !== n.id ? n.parent : null; kids.set(k, [...(kids.get(k) ?? []), n]) }
  const out: CategoryNode[] = []
  const seen = new Set<string>()
  const walk = (parent: string | null): void => {
    for (const n of (kids.get(parent) ?? []).sort((a, b) => a.order - b.order)) { if (seen.has(n.id)) continue; seen.add(n.id); out.push(n); walk(n.id) }
  }
  walk(null)
  return out
}

/** 一个分类下面全部后代的编号（任意层，不含自己）。 */
export function descendantsOf(nodes: readonly CategoryNode[], id: string): string[] {
  const out: string[] = []
  const seen = new Set<string>([id])
  const stack = [id]
  while (stack.length) { const cur = stack.pop()!; for (const n of nodes) if (n.parent === cur && !seen.has(n.id)) { seen.add(n.id); out.push(n.id); stack.push(n.id) } }
  return out
}

/** 「生物 › 龙」这样的路径文字；category 为空 = 未分类。 */
export function categoryPath(nodes: readonly CategoryNode[], id: string | null): string {
  if (!id) return '未分类'
  const n = nodes.find((x) => x.id === id)
  if (!n) return '未分类'
  const up = n.parent ? nodes.find((x) => x.id === n.parent) : null
  return up ? `${up.name} › ${n.name}` : n.name
}
