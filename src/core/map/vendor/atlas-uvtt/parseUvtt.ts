import { isFiniteNumber, isRecord } from './atlas-shims';
import { UvttFormatError, isAbsent, own, readColor, readFlag, readList, readNumber, readPoint, readRecord, refuse } from './uvttFields';
import { readImage } from './uvttImage';
import { UVTT_LIMITS, type UvttLight, type UvttMap, type UvttParseResult, type UvttPoint, type UvttPortal } from './uvttTypes';

const count = (value: number): string => value.toLocaleString('en-US');
const capitalized = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

export const UVTT_TOO_LARGE = `文件超过 ${UVTT_LIMITS.fileBytes / 1024 / 1024} MB。`;
const TOO_MANY_WALLS = `文件里的墙超过 ${count(UVTT_LIMITS.wallSegments)} 段。`;
const TOO_MANY_LIGHTS = `文件里的光源超过 ${count(UVTT_LIMITS.lights)} 个。`;

/** Wall segments and doors a file may still add; counted before anything is read, so a file over the limit costs no reading. */
interface SegmentBudget {
  left: number;
}

function spend(budget: SegmentBudget, segments: number): void {
  budget.left -= segments;
  if (budget.left < 0) refuse(TOO_MANY_WALLS);
}

function readPolylines(value: unknown, what: string, budget: SegmentBudget): UvttPoint[][] {
  return readList(value, `${what}列表`, UVTT_LIMITS.wallSegments, TOO_MANY_WALLS).map((line, index) => {
    const label = `第 ${index + 1} 条${what}`;
    if (!Array.isArray(line)) return refuse(`${capitalized(label)}不是一串位置。`);
    spend(budget, Math.max(0, line.length - 1));
    return line.map((point, pointIndex) => readPoint(point, `${label}的第 ${pointIndex + 1} 个点`));
  });
}

function readPortal(value: unknown, index: number): UvttPortal {
  const what = `第 ${index + 1} 扇门`;
  const portal = readRecord(value, capitalized(what));
  const bounds = own(portal, 'bounds');
  if (!Array.isArray(bounds) || bounds.length !== 2) return refuse(`${capitalized(what)}没有两个端点。`);
  return {
    bounds: [readPoint(bounds[0], `${what}的第一个端点`), readPoint(bounds[1], `${what}的第二个端点`)],
    closed: readFlag(own(portal, 'closed'), true),
  };
}

function readLight(value: unknown, index: number): UvttLight {
  const what = `第 ${index + 1} 个光源`;
  const light = readRecord(value, capitalized(what));
  const intensity = own(light, 'intensity');
  return {
    position: readPoint(own(light, 'position'), `${what}的位置`),
    range: readNumber(own(light, 'range'), `${what}的范围`, 0, UVTT_LIMITS.distance),
    intensity: isFiniteNumber(intensity) && intensity >= 0 ? intensity : 1,
    color: readColor(own(light, 'color')) ?? '#ffffff',
  };
}

/**
 * A file's content with what the import places things by checked: the map's size and origin,
 * every position, each light's range, and the image. What a file states beyond that (its format
 * version, the pixels per cell it was exported at, a door's rotation) is not looked at.
 */
function readMap(root: unknown): UvttMap {
  const file = readRecord(root, '文件内容');
  const resolution = readRecord(own(file, 'resolution'), '地图分辨率（resolution）');
  const sizeIn = readRecord(own(resolution, 'map_size'), '地图大小（map_size）');
  const size = {
    x: readNumber(own(sizeIn, 'x'), '地图宽度', 1, UVTT_LIMITS.mapCells),
    y: readNumber(own(sizeIn, 'y'), '地图高度', 1, UVTT_LIMITS.mapCells),
  };
  const originIn = own(resolution, 'map_origin');
  const origin = isAbsent(originIn) ? { x: 0, y: 0 } : readPoint(originIn, '地图原点（map_origin）');

  const budget: SegmentBudget = { left: UVTT_LIMITS.wallSegments };
  const polylines = [...readPolylines(own(file, 'line_of_sight'), '墙线', budget), ...readPolylines(own(file, 'objects_line_of_sight'), '物件轮廓', budget)];
  const doors = readList(own(file, 'portals'), '门列表', UVTT_LIMITS.wallSegments, TOO_MANY_WALLS);
  spend(budget, doors.length);
  const portals = doors.map(readPortal);
  const lights = readList(own(file, 'lights'), '光源列表', UVTT_LIMITS.lights, TOO_MANY_LIGHTS).map(readLight);

  const environmentIn = own(file, 'environment');
  const environment = isRecord(environmentIn) ? environmentIn : {};
  const ambientLight = readColor(own(environment, 'ambient_light'));
  const bakedLighting = readFlag(own(environment, 'baked_lighting'), false);

  // Last: decoding the image is the costly part, and a refused file needs none of it
  return { origin, size, image: readImage(own(file, 'image')), polylines, portals, lights, ambientLight, bakedLighting };
}

/**
 * Reads the text of a Universal VTT file. Every field the import uses is checked for its type
 * and range, and the counts against `UVTT_LIMITS`; a file that fails a check is refused as a
 * whole. Never throws.
 */
export function parseUvtt(text: string): UvttParseResult {
  if (text.length > UVTT_LIMITS.fileBytes) return { ok: false, problem: UVTT_TOO_LARGE };
  let root: unknown;
  try {
    root = JSON.parse(text);
  } catch {
    return { ok: false, problem: '不是 Universal VTT 地图（不是有效的 JSON）。' };
  }
  try {
    return { ok: true, map: readMap(root) };
  } catch (error) {
    if (error instanceof UvttFormatError) return { ok: false, problem: error.message };
    console.error('[Atlas] Reading a Universal VTT file failed', error);
    return { ok: false, problem: '文件读不出来。' };
  }
}
