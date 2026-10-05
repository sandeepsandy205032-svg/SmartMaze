import React, { useMemo } from 'react';
import GlassContainer from '../components/common/GlassContainer';
import { gridToMinimap } from './coordinateSystem';
import './gameplay.css';

const MinimapCanvas = React.memo(({ grid, goalPos, isBlind, discoveredSet, commitmentZones, routeSegments }) => {
  const canvasRef = React.useRef(null);

  React.useEffect(() => {
    if (!grid || !grid.length || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const height = grid.length;
    const width = grid[0].length;
    
    // Scale canvas to parent size
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    
    // Use high DPI for sharpness
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    const cellW = rect.width / width;
    const cellH = rect.height / height;
    
    ctx.clearRect(0, 0, rect.width, rect.height);
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (isBlind && discoveredSet && !discoveredSet.has(`${x}-${y}`)) continue;
        if (grid[y][x] === 1) {
          ctx.fillStyle = '#6e7a70'; // Wall color (sage dark approx)
          ctx.fillRect(Math.floor(x * cellW), Math.floor(y * cellH), Math.ceil(cellW), Math.ceil(cellH));
        }
      }
    }
    
    if (goalPos && (!isBlind || !discoveredSet || discoveredSet.has(`${goalPos.x}-${goalPos.y}`))) {
      ctx.fillStyle = '#f5b042'; // Goal color (amber)
      ctx.fillRect(Math.floor(goalPos.x * cellW), Math.floor(goalPos.y * cellH), Math.ceil(cellW), Math.ceil(cellH));
    }
    
    // Draw closed commitment zones
    if (commitmentZones && commitmentZones.length) {
      commitmentZones.forEach(cz => {
        if (cz.state > 0) {
          ctx.fillStyle = '#6e7a70'; // Wall color
          cz.affectedCells.forEach(cell => {
            ctx.fillRect(Math.floor(cell.x * cellW), Math.floor(cell.y * cellH), Math.ceil(cellW), Math.ceil(cellH));
          });
        }
      });
    }

    // Draw collapsed route segments (Level 4 dynamic route collapse)
    if (routeSegments && routeSegments.length) {
      routeSegments.forEach(seg => {
        if (seg.state > 0) {
          ctx.fillStyle = '#6e7a70'; // Wall color
          seg.cells.forEach(cell => {
            ctx.fillRect(Math.floor(cell.x * cellW), Math.floor(cell.y * cellH), Math.ceil(cellW), Math.ceil(cellH));
          });
        }
      });
    }
  }, [grid, goalPos, isBlind, discoveredSet, commitmentZones, routeSegments]);

  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
});

const MinimapGrid = ({ grid, goalPos, playerPos, isBlind, discoveredSet, commitmentZones, routeSegments }) => {
  const width = grid[0].length;
  const height = grid.length;

  const markerStyle = playerPos ? gridToMinimap(playerPos.x, playerPos.y, width, height) : {};

  return (
    <div className="smartmaze-minimap-grid" style={{ 
      position: 'relative',
      width: '100%',
      height: '100%'
    }}>
      <MinimapCanvas grid={grid} goalPos={goalPos} isBlind={isBlind} discoveredSet={discoveredSet} commitmentZones={commitmentZones} routeSegments={routeSegments} />
      
      {/* 
        This wrapper spans the entire content box of the grid (ignoring padding).
        It provides the correct relative positioning context for the marker overlay.
      */}
      <div style={{ 
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 10
      }}>
        {playerPos && (
          <div 
            className="smartmaze-mini-player"
            style={{
              position: 'absolute',
              left: markerStyle.left,
              top: markerStyle.top,
              width: markerStyle.width,
              height: markerStyle.height,
              transition: 'all 0.15s ease-out'
            }}
          />
        )}
      </div>
    </div>
  );
};

/**
 * Minimap — Lightweight 2D Mini-Map Overview Component
 */
export default function Minimap({
  grid,
  playerPos,
  goalPos,
  switchActive = false,
  gateOpen = false,
  isBlind = false,
  discoveredSet = null,
  commitmentZones = [],
  routeSegments = [],
}) {
  if (!grid || !grid.length) return null;

  return (
    <div className="smartmaze-codex-relic">
      <div className="smartmaze-codex-relic-header">
        <span>MAZE RELIC</span>
        <div className="smartmaze-codex-compass">
          <span>N</span>
          <span>↑</span>
        </div>
      </div>

      <div className="smartmaze-minimap-wrapper">
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <MinimapGrid grid={grid} goalPos={goalPos} playerPos={playerPos} isBlind={isBlind} discoveredSet={discoveredSet} commitmentZones={commitmentZones} routeSegments={routeSegments} />
        </div>
      </div>
    </div>
  );
}
