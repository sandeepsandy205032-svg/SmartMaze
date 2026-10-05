/**
 * coordinateSystem.js — Unified SmartMaze Coordinate Converter
 *
 * Defines the single authoritative source of truth for translating
 * logical C++/WASM grid coordinates (x, y) into 3D world space
 * and 2D minimap space.
 */

export const CELL_SIZE = 1;

/**
 * Converts a logical grid coordinate (x, y) to a 3D world position (X, Y, Z).
 * 
 * Convention:
 * - Cell (0, 0) is perfectly centered at world (0, 0, 0)
 * - Grid X maps to World X
 * - Grid Y maps to World Z
 * - Y axis is vertical elevation
 * 
 * @param {number} x - Logical grid X column
 * @param {number} y - Logical grid Y row
 * @param {number} elevationY - Vertical offset from the floor
 */
export function gridToWorld(x, y, elevationY = 0) {
  return {
    x: x * CELL_SIZE,
    y: elevationY,
    z: y * CELL_SIZE,
  };
}

/**
 * Converts a logical grid coordinate (x, y) to CSS absolute positioning
 * metrics for the Minimap marker.
 * 
 * Crucially, this factors in the `gap: 1px` used in the Minimap's CSS grid,
 * preventing desync and floating-point drift as the player moves further right/down.
 * 
 * @param {number} x - Logical grid X column
 * @param {number} y - Logical grid Y row
 * @param {number} gridWidth - Total width of the maze grid
 * @param {number} gridHeight - Total height of the maze grid
 */
export function gridToMinimap(x, y, gridWidth, gridHeight) {
  if (!gridWidth || !gridHeight) return { left: '0%', top: '0%', width: '0%', height: '0%' };
  
  return {
    left: `${(x / gridWidth) * 100}%`,
    top: `${(y / gridHeight) * 100}%`,
    width: `${(1 / gridWidth) * 100}%`,
    height: `${(1 / gridHeight) * 100}%`,
  };
}
