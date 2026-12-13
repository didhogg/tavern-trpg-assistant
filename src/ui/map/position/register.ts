import { MAP_CANVAS_LAYERS } from '../shell'
import { mountPositions } from './canvas'

MAP_CANVAS_LAYERS.push({ id: 'positions', mount: mountPositions, space: 'campaign' })
