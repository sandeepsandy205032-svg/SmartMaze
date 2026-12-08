import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import GhostButton from '../components/common/GhostButton';
import './gameplay.css';

/**
 * HUD — Architectural SmartMaze Gameplay Header Component
 * Displays brand logo, level pill, live timer, step counter, pause button, and exit action.
 *
 * @param {string} levelName - Current level name
 * @param {string} rule - Active puzzle rule description
 * @param {number} moves - Total player step count
 * @param {boolean} isCompleted - Level completion flag to pause timer
 * @param {Function} onReturn - Callback to exit to Hub
 * @param {Function} onPause - Callback to trigger pause
 */
export default function HUD({
  levelName = 'REALM 01 — THE THRESHOLD',
  rule = 'Step on the Ancient Switch to unseal the Stone Gate.',
  moves = 0,
  isCompleted = false,
  isPaused = false,
  isChallengeMode = false,
  challengeType = 0,
  isBlind = false,
  challengeTimeRemaining = 0,
  challengeMoveLimit = 0,
  cameraMode = 'EXPLORER',
  activeMirrorZoneType = 0,
  onSelectCameraMode,
  onReturn,
  onPause,
}) {
  const { reducedMotion, toggleReducedMotion } = useApp();
  const [seconds, setSeconds] = useState(0);
  const [isCameraDropdownOpen, setIsCameraDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isTimeTrialMode = isChallengeMode && (challengeType === 1 || challengeType === 5);
  const isMinimalMovesMode = isChallengeMode && (challengeType === 2 || challengeType === 5);

  // Click outside listener for dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsCameraDropdownOpen(false);
      }
    };
    if (isCameraDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCameraDropdownOpen]);

  // Live Gameplay Timer for normal mode
  useEffect(() => {
    if (isCompleted || isPaused || isTimeTrialMode) return;
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isCompleted, isPaused, isTimeTrialMode]);

  // Format seconds as mm:ss
  const formatTime = (secs) => {
    const safeSecs = Math.max(0, Math.floor(secs));
    const m = Math.floor(safeSecs / 60)
      .toString()
      .padStart(2, '0');
    const s = (safeSecs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <header className="smartmaze-hud-bar">
      {/* 1. Brand Wordmark */}
      <div className="smartmaze-hud-brand-group">
        <div className="smartmaze-hud-brand-titles">
          <span className="smartmaze-hud-title">◈ SMARTMAZE</span>
          <span className="smartmaze-hud-subtitle">EXPLORE · UNCOVER · SOLVE</span>
        </div>
      </div>

      {/* 2. Center removed for single authoritative objective panel */}

      {/* 3. Right Gameplay Stats (Time, Moves, Camera, Pause) */}
      <div className="smartmaze-hud-stats-group">
        {activeMirrorZoneType > 0 && (
          <>
            <div className="smartmaze-hud-stat-box" style={{ border: '1px solid rgba(245, 201, 123, 0.4)', background: 'rgba(35, 28, 20, 0.6)' }}>
              <span className="smartmaze-stat-icon">🪞</span>
              <div className="smartmaze-stat-meta">
                <span className="smartmaze-stat-label" style={{ color: '#e6ca9c' }}>MIRROR</span>
                <span className="smartmaze-stat-value" style={{ color: '#f5c97b' }}>
                  {activeMirrorZoneType === 1 ? 'FULL' : activeMirrorZoneType === 2 ? 'HORIZ' : 'VERT'}
                </span>
              </div>
            </div>
            <div className="smartmaze-hud-separator" />
          </>
        )}

        <div className="smartmaze-hud-stat-box">
          <span className="smartmaze-stat-icon">◷</span>
          <div className="smartmaze-stat-meta">
            <span className="smartmaze-stat-label">
              {isTimeTrialMode ? 'TIME REMAINING' : 'TIME'}
            </span>
            <span className="smartmaze-stat-value">
              {isTimeTrialMode ? formatTime(challengeTimeRemaining) : formatTime(seconds)}
            </span>
          </div>
        </div>

        <div className="smartmaze-hud-separator" />

        <div className="smartmaze-hud-stat-box">
          <span className="smartmaze-stat-icon">◇</span>
          <div className="smartmaze-stat-meta">
            <span className="smartmaze-stat-label">
              {isMinimalMovesMode ? 'MOVES / TARGET' : 'MOVES'}
            </span>
            <span className="smartmaze-stat-value">
              {isMinimalMovesMode
                ? `${moves} / ${challengeMoveLimit}`
                : moves.toString().padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="smartmaze-hud-separator" />

        <div 
          ref={dropdownRef}
          className="smartmaze-hud-stat-box smartmaze-camera-dropdown-container" 
          style={{ minWidth: '120px', cursor: 'pointer', position: 'relative' }}
          onClick={() => setIsCameraDropdownOpen((prev) => !prev)}
        >
          <span className="smartmaze-stat-icon">◉</span>
          <div className="smartmaze-stat-meta">
            <span className="smartmaze-stat-label">VIEW</span>
            <span className="smartmaze-stat-value">{cameraMode}</span>
          </div>

          {isCameraDropdownOpen && (
            <div className="smartmaze-camera-dropdown">
              {['EXPLORER', 'CINEMATIC', 'TACTICAL', 'BOARD'].filter(mode => {
                if ((isBlind || (isChallengeMode && challengeType === 3)) && mode === 'BOARD') return false;
                return true;
              }).map((mode) => (
                <div 
                  key={mode}
                  className={`smartmaze-camera-dropdown-item ${cameraMode === mode ? 'active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectCameraMode) onSelectCameraMode(mode);
                    setIsCameraDropdownOpen(false);
                  }}
                >
                  {mode}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="smartmaze-hud-separator" />

        <button
          type="button"
          onClick={onPause || onReturn}
          className="smartmaze-hud-pause-btn"
          title="Pause Game (ESC)"
        >
          <span className="smartmaze-pause-icon">II</span>
          <span className="smartmaze-pause-text">PAUSE</span>
        </button>

        {/* Accessibility Toggle */}
        <button
          type="button"
          onClick={toggleReducedMotion}
          className={`smartmaze-hud-motion-toggle ${reducedMotion ? 'smartmaze-motion--active' : ''}`}
          title="Toggle Reduced Motion"
        >
          {reducedMotion ? 'MOTION: OFF' : 'MOTION: ON'}
        </button>
      </div>
    </header>
  );
}
