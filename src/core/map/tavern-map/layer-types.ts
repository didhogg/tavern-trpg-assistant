// 搬自驾驶员自己的项目 tavern-map 0.16.21 `src/layer-types.ts`（P8 UNIT 3）：只搬前面的类型定义（原样），
// 后面读写聊天状态的函数（loadLayerState / saveLayerState，依赖 tavern-map 自己的存储）不搬。

export type LayerMapKind = 'image' | 'tiles'
export type LayerMapSource = 'fandom' | 'mapgenie' | 'manual'
export type LayerImageSource = 'package' | 'fandom-url' | 'local' | 'none'
export type LayerImageFit = 'stretch' | 'contain' | 'custom'
export type LayerTileOrder = 'zyx' | 'zxy' | 'unknown'

/** Normalized rectangle inside the logical map canvas (0..1). */
export type LayerImageRect = {
  x: number
  y: number
  w: number
  h: number
}

export type LayerGridConfig = {
  /** Grid origin in normalized map coordinates. */
  originX: number
  originY: number
  /** Cell size in normalized map coordinates. */
  cellW: number
  cellH: number
  /** User-facing scale: one cell equals this many units. */
  unitValue: number
  unitLabel: string
  /** Show grid lines when the calibration panel is closed. */
  visible?: boolean
}

export type LayerCategory = {
  id: string
  name: string
  groupId?: string
  color: string
  /** Original Map Genie icon slug, e.g. `atms` or `weapon_shop`. */
  icon?: string
  order?: number
}

export type LayerIconFrame = {
  x: number
  y: number
  width: number
  height: number
  pixelRatio?: number
}

export type LayerIconAtlas = {
  /** Original Map Genie icon-set atlas image, stored locally. */
  image: Blob
  /** Atlas frame keys such as `g.atms.a`. */
  frames: Record<string, LayerIconFrame>
  source?: string
}

export type LayerIconFont = {
  family: string
  /** Original Map Genie icon font, stored locally after import. */
  data: Blob
  /** CSS icon slug -> private-use glyph character. */
  glyphs: Record<string, string>
  source?: string
}

export type LayerCategoryGroup = {
  id: string
  name: string
  order?: number
}

export type LayerMarker = {
  id: string
  sourceId?: string
  name: string
  categoryId: string
  /** Normalized map coordinate, 0..1. Origin is always top-left after import. */
  x: number
  y: number
  description?: string
  regionId?: string
  sourceUrl?: string
  sourceTitle?: string
  /** Links imported with the source marker (always shown in place details). */
  sourceLinks?: LayerLink[]
  /** True for a user-created pin that is not part of the imported package. */
  custom?: boolean
  /** Links added to a user-created pin, stored with the map-level pin edits. */
  links?: LayerLink[]
  createdAt?: number
}

export type LayerRegion = {
  id: string
  custom?: true
  name: string
  parentId?: string
  description?: string
  sourceLinks?: LayerLink[]
  properties?: Array<[string, string]>
  /** Optional label anchor; otherwise the polygon centroid is used. */
  labelX?: number
  labelY?: number
  /** Normalized polygons; each ring is a list of [x, y] points. */
  polygons: Array<Array<[number, number]>>
}

/** A road/street line from the map data: road layer, labels and "on road" context. */
export type LayerStreet = {
  id: string
  /** Empty when the source line has no name. */
  name: string
  type?: string
  /** Normalized polyline coordinates, [x, y] in 0..1. */
  points: Array<[number, number]>
  /** Original properties of the road feature, in source order (absent in packages imported before 0.9.0). */
  properties?: Array<[string, string]>
}

export type LayerLinkKind = 'wikipedia' | 'official' | 'review' | 'source' | 'custom'

export type LayerLink = {
  id: string
  kind: LayerLinkKind
  title: string
  url: string
  /** Optional text captured by the user or by a CORS-enabled fetch. */
  text?: string
  fetchedAt?: number
  status?: string
}

export type LayerPinPoint = {
  x: number
  y: number
}

export type LayerPinHistory = {
  /** Positions before the current one, oldest first. Maximum 10. */
  past: LayerPinPoint[]
  /** Positions undone and available for redo, oldest first. Maximum 10. */
  future: LayerPinPoint[]
}

export type LayerCustomPin = LayerMarker & {
  custom: true
  links: LayerLink[]
  createdAt: number
  updatedAt: number
}

export type LayerPinEdits = {
  version: 1
  /** Map marker id -> user-moved normalized coordinate. */
  overrides: Record<string, LayerPinPoint>
  customPins: LayerCustomPin[]
  /** Per-pin move history, including custom pins. */
  history: Record<string, LayerPinHistory>
  updatedAt: number
}

export type LayerAIPart = 'source' | 'wiki' | 'note'

/** Explicit per-item AI choices. A missing part follows its automatic scope. */
export type LayerPlaceAIFlags = Partial<Record<LayerAIPart, boolean>>

export type LayerTileConfig = {
  template: string
  /** Optional remote tile URL template for Map Genie high-resolution fallback. */
  remoteTemplate?: string
  minZoom: number
  maxZoom: number
  /** Tile index at minZoom for the top-left corner of the map. */
  xMin: number
  yMin: number
  /** Number of tiles across at minZoom (normally 1). */
  count: number
  backgroundColor?: string
  /**
   * `grid` maps normalized 0..1 to the imported tile bounds.
   * `webmercator` uses standard Web Mercator world coordinates (Map Genie).
   */
  projection?: 'grid' | 'webmercator'
  /** World-coordinate bounds used for the initial fit. */
  worldBounds?: {
    minX: number
    maxX: number
    minY: number
    maxY: number
  }
  /** How the local tile files name their axes (internal storage is always z/y/x). */
  order?: LayerTileOrder
  /** Zoom range actually present in the imported local tiles. */
  coverageMinZoom?: number
  coverageMaxZoom?: number
  /** Expected / missing tile counts for the covered zoom levels. */
  expectedCount?: number
  missingCount?: number
  setName?: string
  setIndex?: number
  setCount?: number
  /** Per-zoom tile bounds from mapData, used when rescanning a new tile folder. */
  boundsByZoom?: Record<
    string,
    { xMin: number; xMax: number; yMin: number; yMax: number }
  >
}

export type LayerMapPackage = {
  id: string
  name: string
  kind: LayerMapKind
  source: LayerMapSource
  /** Human-readable source label for imported third-party maps. */
  sourceLabel?: string
  /** Stable identity used to update the same map package on re-import. */
  sourceKey?: string
  sourceUrl?: string
  wikiBase?: string
  /** True after the user renamed the package; re-import must keep the name. */
  nameLocked?: boolean
  /** Image maps use the original pixel dimensions for aspect ratio. */
  width: number
  height: number
  /** Image maps only. Stored as a Blob so local images survive reloads. */
  image?: Blob
  imageType?: string
  imageName?: string
  imagePageUrl?: string
  imageWidth?: number
  imageHeight?: number
  imageBytes?: number
  imageSource?: LayerImageSource
  imageFit?: LayerImageFit
  imageRect?: LayerImageRect
  /** True after the user manually replaced or removed the image. */
  imageLocked?: boolean
  /** Small preview used by package management; never the only copy of the image. */
  thumbnail?: Blob
  dataBytes?: number
  tile?: LayerTileConfig
  /** Optional local tile blobs keyed as `z/y/x` (without extension). */
  tileFiles?: Record<string, Blob>
  /** Optional starting camera for a newly imported package. */
  defaultView?: LayerView
  /** Optional user calibration shared by all chats using this map package. */
  grid?: LayerGridConfig
  categories: LayerCategory[]
  groups: LayerCategoryGroup[]
  markers: LayerMarker[]
  regions: LayerRegion[]
  /** Optional named street lines, used to draw road labels. */
  streets?: LayerStreet[]
  /** Optional original Map Genie icon font for marker symbols. */
  iconFont?: LayerIconFont
  /** Original Map Genie icon-set atlas; takes priority over the font. */
  iconAtlas?: LayerIconAtlas
  attribution?: string
  createdAt: number
  updatedAt: number
}

export type LayerPackageMeta = {
  id: string
  name: string
  kind: LayerMapKind
  source: LayerMapSource
  sourceKey?: string
  markerCount: number
  regionCount: number
  streetCount?: number
  sourceLabel?: string
  remoteTiles?: boolean
  categoryCount: number
  descriptionCount?: number
  linkCount?: number
  hasImage?: boolean
  imageName?: string
  imagePageUrl?: string
  imageWidth?: number
  imageHeight?: number
  imageBytes?: number
  imageSource?: LayerImageSource
  tileCount?: number
  tileZoomMin?: number
  tileZoomMax?: number
  missingTiles?: number
  sizeBytes?: number
  fileCount?: number
  missingAsset?: 'image' | 'tiles' | null
  thumbnail?: Blob
  updatedAt: number
}

export type LayerView = {
  /** Normalized center x/y in 0..1. */
  cx: number
  cy: number
  /** Image: fit multiplier. Tiles: tile zoom. */
  zoom: number
}

export type LayerFavoritePlace = {
  key: string
  name: string
  category?: string
  region?: string
  x?: number
  y?: number
  note?: string
  sourceMaterial?: string
  wikiTexts?: Array<{ title: string; text: string }>
}

export type LayerNearbyPlace = {
  id: string
  name: string
  category?: string
  areaNames?: string[]
  x: number
  y: number
  direction: string
  distancePercent: number
  /** Distance from the anchor in grid cells, when the map has a grid. */
  distanceCells?: number
  note?: string
  sourceMaterial?: string
  wikiTexts?: Array<{ title: string; text: string }>
}

export type LayerItineraryContextPoi = {
  id?: string
  name: string
  category?: string
  areaNames?: string[]
  sourceMaterial?: string
  note?: string
  /** Distance along this leg from its start. */
  along?: string
  /** Perpendicular distance from the route centre line. */
  offset?: string
}

/** One stretch of a leg: along a named road, or straight where no road is followed. */
export type LayerItineraryContextPiece = {
  kind: 'road' | 'straight'
  name?: string
  type?: string
  distance: string
}

/** A road inside the leg's range that the leg does not travel on. */
export type LayerItineraryContextRoad = {
  name: string
  type?: string
  distance: string
}

export type LayerItineraryContextArea = {
  name: string
  note?: string
}

export type LayerItineraryContextLeg = {
  from: string
  to: string
  distance: string
  current?: boolean
  /** 'road' when the leg was planned to follow roads. */
  mode?: 'road' | 'straight'
  /** Stretches of a road-following leg in travel order. */
  route?: LayerItineraryContextPiece[]
  /** Roads in range of this leg; omitted when the leg's extras are hidden. */
  roads?: LayerItineraryContextRoad[]
  /** Areas in range of this leg; omitted when the leg's extras are hidden. */
  areas?: LayerItineraryContextArea[]
  pois: LayerItineraryContextPoi[]
}

export type LayerItineraryContext = {
  start: string
  destination: string
  total: string
  stops: string[]
  /** Present only when the user's position is on the route. */
  current?: {
    legIndex: number
    progress: number
    from: string
    to: string
    remaining: string
    /** Road the current position travels on, for a road-following leg. */
    road?: string
  }
  nextStop?: string
  /** Explicit arrival; older snapshots may have no progress information. */
  atDestination?: true
  legs: LayerItineraryContextLeg[]
}

export type LayerContextRoadNote = {
  name: string
  type?: string
  /** Why the road is included: 'near me', 'current leg', 'leg 2' … */
  tags: string[]
  /** The road note; empty when only the source is sent. */
  text: string
  /** The road's source fields from the map data, when allowed. */
  source?: string
}

export type LayerContextRoad = {
  /** Road identity (same name and type, or one unnamed line), for selecting it from lists. */
  key?: string
  /** Empty when the road line has no name. */
  name: string
  type?: string
  /** True when my position is on the road line, not just near it. */
  on: boolean
  distancePercent: number
  distanceCells?: number
  direction?: string
}

export type LayerContextNearbyArea = {
  name: string
  direction?: string
  nearest?: boolean
}

export type LayerContextSnapshot = {
  aiRevision?: string
  mapName: string
  /** Explicit "my position", only when the user placed it. */
  position?: {
    x: number
    y: number
    region?: string
    /** Enclosing areas of `region`, nearest first (declared parents, else containing polygons). */
    regionParents?: string[]
    /** Road nearest to my position (within the nearby radius), from the map's road lines. */
    road?: LayerContextRoad
  }
  currentPlace?: string
  currentX?: number
  currentY?: number
  category?: string
  region?: string
  /** Enclosing areas of the current place's `region`, nearest first. */
  regionParents?: string[]
  /** Area notes allowed into AI: my area and the areas around it; `other` = ticked area elsewhere. */
  areaNotes?: Array<{ name: string; text: string; other?: boolean }>
  areaSources?: Array<{ name: string; text: string; other?: boolean }>
  pinnedPlaces?: LayerFavoritePlace[]
  /** Road notes allowed into AI, each road once, with why it is included. */
  roadNotes?: LayerContextRoadNote[]
  note?: string
  /** User-edited source material, only when explicitly included. */
  sourceMaterial?: string
  /** Fetched wiki/source text explicitly checked for AI context. */
  wikiTexts?: Array<{ title: string; text: string }>
  nearbyAreas?: {
    relativeTo?: string
    adjacent: Array<{ area: string; neighbors: LayerContextNearbyArea[] }>
    withinRadius: LayerContextNearbyArea[]
  }
  nearby?: LayerNearbyPlace[]
  /** Roads inside the nearby radius, nearest first. */
  nearbyRoads?: LayerContextRoad[]
  nearbyAnchor?: 'my position' | 'at place' | 'view center'
  /** Completed itinerary and its current segment. Never a draft. */
  itinerary?: LayerItineraryContext
  nearbyScope?: 'view' | 'map' | 'radius'
  nearbyCoords?: boolean
  favorites?: LayerFavoritePlace[]
  /** Present only after the user calibrated a grid on this map package. */
  grid?: LayerGridConfig
  updatedAt: number
}

export type LayerItineraryStop = {
  id: string
  /** Present when the stop points at an existing place marker. */
  markerId?: string
  /** Snapshot name; live marker names take priority when the marker exists. */
  name: string
  x: number
  y: number
  /** The leg arriving at this stop follows the map's roads (chosen while planning). */
  snapRoad?: boolean
}

export type LayerItinerary = {
  version: 1
  packageId: string
  stops: LayerItineraryStop[]
  /** Whether this completed route is allowed into the AI scene block. */
  showToAI: boolean
  createdAt: number
  updatedAt: number
}

export type LayerUserPosition = {
  x: number
  y: number
  atPlaceId?: string
  nearbyRadius?: number
}

export type LayerChatState = {
  version: 1
  packageId?: string
  /** Per-map-package scene positions; switching packages must not erase them. */
  positionsByPackage?: Record<string, LayerUserPosition>
  /** Per-map-package camera view; switching packages must not erase it. */
  viewsByPackage?: Record<string, LayerView>
  /** Completed routes, one per map package, scoped to this chat. */
  itinerariesByPackage?: Record<string, LayerItinerary>
  /** Retain the original drag behavior for chats saved before the switch existed. */
  snapPositionToItinerary?: boolean
  view?: LayerView
  selectedMarkerId?: string
  currentMarkerId?: string
  /** The user's own scene position in normalized map coordinates. */
  userPosition?: { x: number; y: number }
  /** Marker the user has actually moved onto; only this place is "at place". */
  atPlaceId?: string
  /** Nearby radius as a fraction of the map span width. */
  nearbyRadius?: number
  selectedRegionId?: string
  /** Selected road: all lines with the same name and type, or one unnamed line. */
  selectedRoadKey?: string
  currentRegionId?: string
  hiddenCategories?: string[]
  showLabels?: boolean
  showRegions?: boolean
  /** Road line layer; off unless turned on. */
  showRoads?: boolean
  notes?: Record<string, string>
  links?: Record<string, LayerLink[]>
  /** Fetched/pasted text for imported source links, keyed `markerId:linkId`. */
  sourceLinkText?: Record<string, { text?: string; status?: string; fetchedAt?: number }>
  context?: LayerContextSnapshot
  updatedAt: number
}
