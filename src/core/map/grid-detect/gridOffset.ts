// 搬自 Atlas VTT 0.12.1（本地参考副本 atlas-vtt-main，AGPL-3.0-only）src/app/grid/gridOffset.ts
// 改动：只改了引用路径
import type { GridType } from './types';
import { axialToPixel, createHexLayout, hexCellExtent, isHexGridType, pixelToAxial } from './hexGeometry';

export interface GridOffset {
  offsetX: number;
  offsetY: number;
}

function mod(value: number, period: number): number {
  return ((value % period) + period) % period;
}

/** Keeps offsets small without moving the grid: square offsets modulo the cell, hex offsets re-based to the hex containing the origin. */
export function normaliseGridOffset(gridType: GridType, cellSize: number, offsetX: number, offsetY: number): GridOffset {
  if (!isHexGridType(gridType)) return { offsetX: mod(offsetX, cellSize), offsetY: mod(offsetY, cellSize) };
  const layout = createHexLayout(gridType, cellSize, offsetX, offsetY);
  const anchor = axialToPixel(layout, pixelToAxial(layout, { x: 0, y: 0 }));
  const extent = hexCellExtent(layout);
  return { offsetX: anchor.x - extent.width / 2, offsetY: anchor.y - extent.height / 2 };
}
