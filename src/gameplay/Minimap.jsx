import React, { useMemo } from 'react';
import GlassContainer from '../components/common/GlassContainer';
import './gameplay.css';

/**
 * MinimapGrid — Memoized static layer of the minimap
 */
const MinimapGrid = React.memo(({ grid, goalPos }) => {
  const width = grid[0].length;
  const height = grid.length;

  return (
    <div className="smartmaze-minimap-grid" style={{ gridTemplateColumns: `repeat(${width}, 1fr)`, position: 'relative' }}>
      {grid.map((row, y) =>
        row.map((cell, x) => {
          const isWall = cell === 1;
          const isGoal = goalPos?.x === x && goalPos?.y === y;

          let cellClass = isWall ? 'smartmaze-mini-wall' : 'smartmaze-mini-path';
          if (isGoal) cellClass += ' smartmaze-mini-goal';

          return <div key={`mini-${x}-${y}`} className={cellClass} />;
        })
      )}
    </div>
  );
});

/**
 * Minimap — Lightweight 2D Mini-Map Overview Component
 */
export default function Minimap({
  grid,
  playerPos,
  goalPos,
  switchActive = false,
  gateOpen = false,
}) {
  if (!grid || !grid.length) return null;

  const width = grid[0].length;
  const height = grid.length;

  // Calculate player absolute percentage position for overlay
  const playerLeft = playerPos ? (playerPos.x / width) * 100 : 0;
  const playerTop = playerPos ? (playerPos.y / height) * 100 : 0;
  const cellWidthPct = 100 / width;
  const cellHeightPct = 100 / height;

  return (
    <div className="smartmaze-premium-panel smartmaze-minimap-panel">
      <div className="smartmaze-premium-header">
        MINIMAP
      </div>

      <div className="smartmaze-minimap-wrapper" style={{ position: 'relative' }}>
        <MinimapGrid grid={grid} goalPos={goalPos} />
        
        {/* Independent Player Overlay - uses GPU transform/absolute positioning */}
        {playerPos && (
          <div 
            className="smartmaze-mini-player"
            style={{
              position: 'absolute',
              left: `${playerLeft}%`,
              top: `${playerTop}%`,
              width: `${cellWidthPct}%`,
              height: `${cellHeightPct}%`,
              transition: 'all 0.15s ease-out',
              zIndex: 10,
              pointerEvents: 'none'
            }}
          />
        )}
      </div>
    </div>
  );
}
