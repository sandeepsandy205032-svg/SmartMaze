import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useApp } from '../context/AppContext';
import ThemeEnvironment from './ThemeEnvironment';
import HUD from './HUD';
import MazeScene from './MazeScene';
import ControlsPanel from './ControlsPanel';
import Minimap from './Minimap';
import GoalCompletion from './GoalCompletion';
import ChallengeCompletionModal from './ChallengeCompletionModal';
import ChallengeFailureModal from './ChallengeFailureModal';
import PauseModal from './PauseModal';
import NarrativeMessageModal from './NarrativeMessageModal';
import ObjectivePanel from './ObjectivePanel';
import * as smartMazeEngine from '../wasm/smartMazeEngine';
import './gameplay.css';

export default function GameplayScreen() {
  const {
    currentScreen,
    setCurrentScreen,
    selectedLevelId,
    setJustCompletedLevelId,
    gameplaySource,
    launchGameplay,
    recordLevelCompletion,
    recordChallengeCompletion,
  } = useApp();

  const returnToLevelSelect = () => {
    if (gameplaySource === 'custom' || selectedLevelId === 0) {
      setCurrentScreen('create');
    } else if (gameplaySource === 'challenge') {
      setCurrentScreen('challenges');
    } else {
      setCurrentScreen('levelSelect');
    }
  };

  const [mazeData, setMazeData] = useState(() => smartMazeEngine.getLoadedMazeData());

  // Engine Mode Status
  const [engineMode, setEngineMode] = useState('MOCK FALLBACK MODE');

  // Opening Cinematic Sequence Phases: 'goal_focus' | 'start_focus' | 'falling_walls' | 'ready'
  const [introPhase, setIntroPhase] = useState('goal_focus');
  const [bannerText, setBannerText] = useState('🎯 REACH THE GOAL');

  // Live keypress state for visual keyboard feedback
  const [activeKey, setActiveKey] = useState(null);

  // Authoritative Gameplay State
  const [playerPos, setPlayerPos] = useState({ x: 1, y: 1 });
  const [moves, setMoves] = useState(0);
  const [movesRemaining, setMovesRemaining] = useState(-1);
  const [moveDir, setMoveDir] = useState({ dx: 0, dy: 0 });
  const [isMoving, setIsMoving] = useState(false);
  const isMovingTimeoutRef = useRef(null);
  const lastMoveTimeRef = useRef(0);
  const [blockedBump, setBlockedBump] = useState(null);
  const [switches, setSwitches] = useState([]);
  const [gates, setGates] = useState([]);
  const [pressurePlates, setPressurePlates] = useState([]);
  const [oneWayPaths, setOneWayPaths] = useState([]);
  const [movingWalls, setMovingWalls] = useState([]);
  const [stateChanges, setStateChanges] = useState([]);
  const [temporaryPaths, setTemporaryPaths] = useState([]);
  const [hiddenPaths, setHiddenPaths] = useState([]);
  const [decoys, setDecoys] = useState([]);
  const [sequenceLocks, setSequenceLocks] = useState([]);
  const [commitmentZones, setCommitmentZones] = useState([]);
  const [routeSegments, setRouteSegments] = useState([]);
  const [activeMirrorZoneType, setActiveMirrorZoneType] = useState(0);
  const [mirrorZones, setMirrorZones] = useState([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [levelElapsedTime, setLevelElapsedTime] = useState(0);
  const [completionRecord, setCompletionRecord] = useState(null);
  const [pendingMessage, setPendingMessage] = useState(null);
  const [objective, setObjective] = useState(null);

  // Visibility State
  const [visibleSet, setVisibleSet] = useState(new Set());
  const [discoveredSet, setDiscoveredSet] = useState(new Set());

  // Challenge Mode Live State
  const [isChallengeMode, setIsChallengeMode] = useState(false);
  const [challengeType, setChallengeType] = useState(0);
  const [challengeTimeLimit, setChallengeTimeLimit] = useState(0);
  const [challengeElapsedTime, setChallengeElapsedTime] = useState(0);
  const [challengeMoveLimit, setChallengeMoveLimit] = useState(0);
  const [isChallengeFailed, setIsChallengeFailed] = useState(false);
  const [isChallengeCompleted, setIsChallengeCompleted] = useState(false);
  const [challengeRank, setChallengeRank] = useState('S');
  const [challengePhase, setChallengePhase] = useState(1);

  // Camera State
  const [cameraMode, setCameraMode] = useState('EXPLORER');

  // Dynamic HUD Auto-Hide State
  const [hudVisible, setHudVisible] = useState(true);

  // Level 2 Sanctuary State
  const [sanctuaryState, setSanctuaryState] = useState(0);
  const [sanctuaryAttempts, setSanctuaryAttempts] = useState(3);
  const [isMistakeAnimating, setIsMistakeAnimating] = useState(false);
  const [isLevelFailed, setIsLevelFailed] = useState(false);

  // Level 6 Treasure & Hunter State
  const [hasTreasure, setHasTreasure] = useState(false);
  const [treasurePos, setTreasurePos] = useState(null);
  const [isTreasureStolen, setIsTreasureStolen] = useState(false);
  const [isEscapePhase, setIsEscapePhase] = useState(false);
  const [isCaughtByHunter, setIsCaughtByHunter] = useState(false);

  // Initialize Game Engine with selected level on mount & screen transition
  useEffect(() => {
    const syncState = () => {
      const activeData = smartMazeEngine.getLoadedMazeData();
      setEngineMode(smartMazeEngine.getEngineMode());
      setMazeData(activeData);
      setPlayerPos({ x: smartMazeEngine.getPlayerX(), y: smartMazeEngine.getPlayerY() });
      setMoves(smartMazeEngine.getMoveCount());
      setMovesRemaining(smartMazeEngine.getMovesRemaining());
      setSwitches(smartMazeEngine.getSwitches());
      setGates(smartMazeEngine.getGates());
      setPressurePlates(smartMazeEngine.getPressurePlates());
      setOneWayPaths(smartMazeEngine.getOneWayPaths());
      setMovingWalls(smartMazeEngine.getMovingWalls());
      setStateChanges(smartMazeEngine.getStateChanges());
      setTemporaryPaths(smartMazeEngine.getTemporaryPaths());
      setHiddenPaths(smartMazeEngine.getHiddenPaths());
      setDecoys(smartMazeEngine.getDecoys());
      setSequenceLocks(smartMazeEngine.getSequenceLocks());
      setCommitmentZones(smartMazeEngine.getCommitmentZones());
      setRouteSegments(smartMazeEngine.getRouteSegments());
      setActiveMirrorZoneType(smartMazeEngine.getActiveMirrorZoneType());
      setMirrorZones(smartMazeEngine.getMirrorZones());
      setIsCompleted(smartMazeEngine.isWon());
      setIsPaused(false);
      setLevelElapsedTime(0);
      setCompletionRecord(null);
      setSanctuaryState(smartMazeEngine.getSanctuaryState());
      setSanctuaryAttempts(smartMazeEngine.getSanctuaryAttempts());
      setIsLevelFailed(smartMazeEngine.isLevelFailed());

      const ht = smartMazeEngine.hasTreasure();
      setHasTreasure(ht);
      if (ht) {
        setTreasurePos(smartMazeEngine.getTreasurePos());
        setIsTreasureStolen(smartMazeEngine.isTreasureStolen());
        setIsEscapePhase(smartMazeEngine.isEscapePhase());
      } else {
        setTreasurePos(null);
        setIsTreasureStolen(false);
        setIsEscapePhase(false);
      }
      setIsCaughtByHunter(smartMazeEngine.isPlayerCaught());

      const vis = smartMazeEngine.getVisibility(activeData.width, activeData.height);
      setVisibleSet(vis.visibleSet);
      setDiscoveredSet(vis.discoveredSet);

      const newObj = smartMazeEngine.getObjective();
      setObjective(newObj);
      if (smartMazeEngine.hasPendingMessage()) {
        setPendingMessage(smartMazeEngine.getPendingMessage());
      } else {
        setPendingMessage(null);
      }
    };

    const syncChallengeState = () => {
      const isChActive = smartMazeEngine.isChallengeActive();
      setIsChallengeMode(isChActive);
      if (isChActive) {
        setChallengeType(smartMazeEngine.getChallengeType());
        setChallengeTimeLimit(smartMazeEngine.getChallengeTimeLimit());
        setChallengeElapsedTime(smartMazeEngine.getChallengeElapsedTime());
        setChallengeMoveLimit(smartMazeEngine.getChallengeMoveLimit());
        setIsChallengeFailed(smartMazeEngine.isChallengeFailed());
        setIsChallengeCompleted(smartMazeEngine.isChallengeCompleted());
        setChallengePhase(smartMazeEngine.getChallengePhase());
      }
    };

    if (selectedLevelId !== 0) {
      smartMazeEngine.initializeLevel(selectedLevelId || 1).then(() => {
        syncState();
        syncChallengeState();
        console.log('LEVEL ' + (selectedLevelId || 1) + ' LOADED');
        if ((selectedLevelId || 1) === 4) {
            console.log('MAP = CIRCLE_RING');
            console.log('CHALLENGE = ONE_DIRECTION');
            console.log('COMMITMENT_ZONES = ' + smartMazeEngine.getCommitmentZoneCount());
        }
      });
    } else {
      syncState();
      syncChallengeState();
    }
  }, [selectedLevelId, currentScreen]);

  // Standard Gameplay Elapsed Timer Ticker (100ms)
  useEffect(() => {
    if ((isChallengeMode && selectedLevelId === 0) || isCompleted || isPaused || isLevelFailed || introPhase !== 'ready') return;

    const interval = setInterval(() => {
      setLevelElapsedTime((prev) => prev + 0.1);
    }, 100);

    return () => clearInterval(interval);
  }, [isChallengeMode, selectedLevelId, isCompleted, isPaused, isLevelFailed, introPhase]);

  // Challenge Timer Tick Loop (100ms interval)
  useEffect(() => {
    if (!isChallengeMode || isCompleted || isChallengeFailed || isChallengeCompleted || isPaused) return;

    let lastTime = performance.now();
    const interval = setInterval(() => {
      const now = performance.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      
      smartMazeEngine.updateChallengeTime(delta);
      const elapsed = smartMazeEngine.getChallengeElapsedTime();
      const failed = smartMazeEngine.isChallengeFailed();

      setChallengeElapsedTime(elapsed);
      if (failed) {
        setIsChallengeFailed(true);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isChallengeMode, isCompleted, isChallengeFailed, isChallengeCompleted, isPaused]);

  // Automated Opening Cinematic Sequence Timers
  useEffect(() => {
    if (isChallengeMode && challengeType === 3) {
      setBannerText('BLIND MAZE\nThe path is visible only where you stand.');
      const timer = setTimeout(() => setBannerText(''), 2000);
      return () => clearTimeout(timer);
    } else {
      setBannerText('🎯 REACH THE GOAL');
      const timer = setTimeout(() => setBannerText(''), 2000);
      return () => clearTimeout(timer);
    }
  }, [isChallengeMode, challengeType]);

  useEffect(() => {
    if (smartMazeEngine.isChallengeActive() && selectedLevelId === 0) {
      setIntroPhase('ready');
      setBannerText('');
      return;
    }

    setIntroPhase('goal_focus');
    setBannerText(
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
        <div style={{ fontSize: '1.5rem', letterSpacing: '0.2em', color: 'var(--color-warm-sand)', textTransform: 'uppercase' }}>{mazeData.name}</div>
        <div style={{ fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--color-muted-sage)' }}>{mazeData.rule || 'Reach the goal.'}</div>
      </div>
    );

    const timer1 = setTimeout(() => {
      setIntroPhase('start_focus');
    }, 1500);

    const timer2 = setTimeout(() => {
      setIntroPhase('falling_walls');
    }, 3000);

    const timer3 = setTimeout(() => {
      setIntroPhase('ready');
      setBannerText('HOLD + DRAG TO ADJUST VIEW');
    }, 4500);

    const timer4 = setTimeout(() => {
      setBannerText('');
    }, 7000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [selectedLevelId]);

  // Dynamic HUD Auto-Hide Logic
  useEffect(() => {
    // If paused, completed, or intro not ready, force HUD visible
    if (isPaused || isCompleted || isChallengeCompleted || introPhase !== 'ready') {
      setHudVisible(true);
      return;
    }

    if (isMoving) {
      // Hide immediately when moving
      setHudVisible(false);
    } else {
      // Wait ~800ms after stopping to show
      const timer = setTimeout(() => {
        setHudVisible(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [isMoving, isPaused, isCompleted, isChallengeCompleted, introPhase]);

  const handleNextRealm = () => {
    if (selectedLevelId > 0 && selectedLevelId <= 20) {
      setJustCompletedLevelId(selectedLevelId);
      returnToLevelSelect();
    } else {
      setCurrentScreen('create');
    }
  };

  // Determine active camera focus target position
  const getCameraFocusPos = () => {
    if (introPhase === 'goal_focus') return mazeData.goal;
    if (introPhase === 'start_focus') return mazeData.start;
    return playerPos;
  };

  const focusPos = getCameraFocusPos();

  const [facingDir, setFacingDir] = useState({ dx: 0, dy: -1 }); // Default facing North

  const keysPressedRef = useRef(new Set());

  // Handle Player Movement & Shortcuts
  const handleKeyDown = useCallback(
    (e) => {
      if (e.repeat) return; // Completely bypass OS keyboard repeat delay
      
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (!isCompleted && !isChallengeFailed && !isChallengeCompleted && introPhase === 'ready' && !pendingMessage) {
          e.preventDefault();
          setIsPaused((prev) => !prev);
          return;
        }
      }

      if (isPaused || isCompleted || isChallengeFailed || isChallengeCompleted || isLevelFailed || introPhase !== 'ready') return;

      if (!e.isSimulated) {
        keysPressedRef.current.add(e.key);
      }

      const now = Date.now();
      if (now - lastMoveTimeRef.current < 120) return;

      let inputAction = null;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        inputAction = 'FORWARD';
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        inputAction = 'BACKWARD';
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        inputAction = 'LEFT';
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        inputAction = 'RIGHT';
      } else if (e.key === 'e' || e.key === 'E') {
        if (selectedLevelId === 2 && !isMistakeAnimating) {
          const success = smartMazeEngine.interact();
          if (success) {
            if (smartMazeEngine.isMistakeStateActive()) {
              setIsMistakeAnimating(true);
              setTimeout(() => {
                smartMazeEngine.resetSanctuaryAttempt();
                setPlayerPos({ x: smartMazeEngine.getPlayerX(), y: smartMazeEngine.getPlayerY() });
                setSanctuaryState(smartMazeEngine.getSanctuaryState());
                const remaining = smartMazeEngine.getSanctuaryAttempts();
                setSanctuaryAttempts(remaining);
                setSwitches(smartMazeEngine.getSwitches());
                setGates(smartMazeEngine.getGates());
                setIsMistakeAnimating(false);
                if (remaining <= 0) {
                  setIsLevelFailed(true);
                }
              }, 2000);
            } else {
              setSanctuaryState(smartMazeEngine.getSanctuaryState());
              setSwitches(smartMazeEngine.getSwitches());
              setGates(smartMazeEngine.getGates());
              setBannerText(
                <div style={{ fontSize: '1rem', letterSpacing: '0.15em', color: 'var(--color-warm-sand)' }}>
                  ✦ MECHANISM ACTIVATED
                </div>
              );
              setTimeout(() => setBannerText(''), 2500);
            }
          }
        } else if (selectedLevelId === 6 || smartMazeEngine.hasTreasure()) {
          const focusPos = getCameraFocusPos();
          const tPos = smartMazeEngine.getTreasurePos();
          if (tPos && !smartMazeEngine.isTreasureStolen()) {
            const dist = Math.hypot(focusPos.x - tPos.x, focusPos.y - tPos.y);
            if (dist <= 1.8) {
              const success = smartMazeEngine.stealTreasure();
              if (success) {
                setIsTreasureStolen(true);
                setIsEscapePhase(true);
                setBannerText(
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                    <div style={{ fontSize: '1.25rem', letterSpacing: '0.2em', color: '#F59E0B', fontWeight: 'bold' }}>
                      ✦ TREASURE STOLEN
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#FCA5A5', fontStyle: 'italic', letterSpacing: '0.1em' }}>
                      THE GUARDIANS ARE ALERTED — ESCAPE TO THE EXIT!
                    </div>
                  </div>
                );
                setTimeout(() => setBannerText(''), 3500);
                const newObj = smartMazeEngine.getObjective();
                setObjective(newObj);
              }
            }
          }
        }
        return;
      } else if (e.key === 'q' || e.key === 'Q') {
        if (smartMazeEngine.isDualWorldActive()) {
          const success = smartMazeEngine.toggleWorld();
          if (success) {
            const activeWorld = smartMazeEngine.getActiveWorld();
            const worldLabel = activeWorld === 0 ? 'WORLD A' : 'WORLD B';
            setBannerText(
              <div style={{ fontSize: '1rem', letterSpacing: '0.15em', color: '#6EE7B7' }}>
                ✦ DUAL WORLD SHIFT: {worldLabel}
              </div>
            );
            setTimeout(() => setBannerText(''), 2500);
            setMazeData(smartMazeEngine.getLoadedMazeData());
            const activeData = smartMazeEngine.getLoadedMazeData();
            const vis = smartMazeEngine.getVisibility(activeData.width, activeData.height);
            setVisibleSet(vis.visibleSet);
            setDiscoveredSet(vis.discoveredSet);
            setSwitches(smartMazeEngine.getSwitches());
            setGates(smartMazeEngine.getGates());
          } else {
            setBannerText(
              <div style={{ fontSize: '0.9rem', letterSpacing: '0.1em', color: '#F87171' }}>
                ⚠️ CANNOT SHIFT — TARGET LOCATION OBSTRUCTED
              </div>
            );
            setTimeout(() => setBannerText(''), 2500);
          }
        }
        return;
      } else {
        return;
      }

      e.preventDefault();
      setActiveKey(e.key);

      let dx = 0;
      let dy = 0;
      let direction = null;

      if (cameraMode === 'CINEMATIC') {
        // Map relative to current facing direction
        if (inputAction === 'FORWARD') { dx = facingDir.dx; dy = facingDir.dy; }
        else if (inputAction === 'BACKWARD') { dx = -facingDir.dx; dy = -facingDir.dy; }
        else if (inputAction === 'LEFT') { dx = facingDir.dy; dy = -facingDir.dx; }
        else if (inputAction === 'RIGHT') { dx = -facingDir.dy; dy = facingDir.dx; }
      } else {
        // Global WASD mapping
        if (inputAction === 'FORWARD') { dx = 0; dy = -1; }
        else if (inputAction === 'BACKWARD') { dx = 0; dy = 1; }
        else if (inputAction === 'LEFT') { dx = -1; dy = 0; }
        else if (inputAction === 'RIGHT') { dx = 1; dy = 0; }
      }

      // Disallow diagonal or zero movement mapping
      if (Math.abs(dx) === Math.abs(dy)) return;

      if (dx === 0 && dy === -1) direction = 'UP';
      else if (dx === 0 && dy === 1) direction = 'DOWN';
      else if (dx === -1 && dy === 0) direction = 'LEFT';
      else if (dx === 1 && dy === 0) direction = 'RIGHT';

      if (!direction) return;

      const moveSuccess = smartMazeEngine.movePlayer(direction);

      if (moveSuccess) {
        lastMoveTimeRef.current = now;

        const newX = smartMazeEngine.getPlayerX();
        const newY = smartMazeEngine.getPlayerY();
        const newMoves = smartMazeEngine.getMoveCount();
        const newRemaining = smartMazeEngine.getMovesRemaining();
        const newSwitches = smartMazeEngine.getSwitches();
        const newGates = smartMazeEngine.getGates();
        const newPlates = smartMazeEngine.getPressurePlates();
        const newMovingWalls = smartMazeEngine.getMovingWalls();
        const won = smartMazeEngine.isWon();
        
        const isBlindMaze = selectedLevelId === 2 || selectedLevelId === 7 || (isChallengeMode && challengeType === 3);
        if (isBlindMaze) {
          const vis = smartMazeEngine.getVisibility(mazeData.width, mazeData.height);
          setVisibleSet(vis.visibleSet);
          setDiscoveredSet(vis.discoveredSet);
        }

        const justActivated = newSwitches.some((sw, i) => sw.isActive && !switches[i]?.isActive);
        if (justActivated) {
          setBannerText(
            <div style={{ fontSize: '1rem', letterSpacing: '0.15em', color: 'var(--color-warm-sand)' }}>
              ✦ MECHANISM ACTIVATED
            </div>
          );
          setTimeout(() => setBannerText(''), 2500);
        }

        setPlayerPos({ x: newX, y: newY });
        setMoves(newMoves);
        setMovesRemaining(newRemaining);
        
        setSwitches(prev => JSON.stringify(prev) === JSON.stringify(newSwitches) ? prev : newSwitches);
        setGates(prev => JSON.stringify(prev) === JSON.stringify(newGates) ? prev : newGates);
        setPressurePlates(prev => JSON.stringify(prev) === JSON.stringify(newPlates) ? prev : newPlates);
        setMovingWalls(prev => JSON.stringify(prev) === JSON.stringify(newMovingWalls) ? prev : newMovingWalls);
        
        const newStateChanges = smartMazeEngine.getStateChanges();
        setStateChanges(prev => JSON.stringify(prev) === JSON.stringify(newStateChanges) ? prev : newStateChanges);
        
        const newTempPaths = smartMazeEngine.getTemporaryPaths();
        setTemporaryPaths(prev => JSON.stringify(prev) === JSON.stringify(newTempPaths) ? prev : newTempPaths);
        
        const newHiddenPaths = smartMazeEngine.getHiddenPaths();
        setHiddenPaths(prev => JSON.stringify(prev) === JSON.stringify(newHiddenPaths) ? prev : newHiddenPaths);
        
        const newDecoys = smartMazeEngine.getDecoys();
        setDecoys(prev => JSON.stringify(prev) === JSON.stringify(newDecoys) ? prev : newDecoys);
        
        const newSeqLocks = smartMazeEngine.getSequenceLocks();
        setSequenceLocks(prev => JSON.stringify(prev) === JSON.stringify(newSeqLocks) ? prev : newSeqLocks);

        const newRouteSegs = smartMazeEngine.getRouteSegments();
        setRouteSegments(prev => JSON.stringify(prev) === JSON.stringify(newRouteSegs) ? prev : newRouteSegs);

        const currentPhase = smartMazeEngine.getChallengePhase();
        if (currentPhase !== challengePhase) {
          if (currentPhase === 2 && challengePhase === 1) {
            setChallengePhase(1.5);
            setMazeData(prev => ({ ...prev, goal: null }));
            setTimeout(() => {
              setChallengePhase(2);
              setMazeData(smartMazeEngine.getLoadedMazeData());
            }, 2000);
          } else {
            setChallengePhase(currentPhase);
            setMazeData(smartMazeEngine.getLoadedMazeData());
          }
        }

        setMoveDir({ dx, dy });
        setFacingDir({ dx, dy });
        
        if (!isMoving) setIsMoving(true);
        if (isMovingTimeoutRef.current) clearTimeout(isMovingTimeoutRef.current);
        isMovingTimeoutRef.current = setTimeout(() => setIsMoving(false), 200);

        const newObj = smartMazeEngine.getObjective();
        setObjective((prev) => {
          if (!prev || !newObj) return newObj;
          if (prev.mainTitle !== newObj.mainTitle || prev.steps.length !== newObj.steps.length) return newObj;
          for (let i = 0; i < prev.steps.length; i++) {
            if (prev.steps[i].isCompleted !== newObj.steps[i].isCompleted || prev.steps[i].isDiscovered !== newObj.steps[i].isDiscovered) return newObj;
          }
          return prev;
        });

        if (smartMazeEngine.isLevelFailed()) {
          setIsLevelFailed(true);
        }

        if (smartMazeEngine.hasPendingMessage()) {
          const newMsg = smartMazeEngine.getPendingMessage();
          setPendingMessage((prev) => (prev && prev.id === newMsg.id) ? prev : newMsg);
        } else {
          setPendingMessage(null);
        }

        if (smartMazeEngine.isChallengeActive()) {
          const chFailed = smartMazeEngine.isChallengeFailed();
          const chDone = smartMazeEngine.isChallengeCompleted();
          if (chFailed) setIsChallengeFailed(true);
          if (chDone) {
            setIsChallengeCompleted(true);
            const rank = smartMazeEngine.getChallengeRank();
            setChallengeRank(rank);
            recordChallengeCompletion(challengeType, challengeElapsedTime, newMoves, rank);
          }
        }

        if (won) {
          setIsCompleted(true);
          setIsLevelFailed(false);
          setIsCaughtByHunter(false);

          if (selectedLevelId > 0) {
            const finalTime = Math.max(1, Math.round(levelElapsedTime));
            const resultRecord = recordLevelCompletion(selectedLevelId, finalTime, newMoves);
            setCompletionRecord(resultRecord);
            smartMazeEngine.completeLevel(selectedLevelId);
          }
        }
      } else {
        if (smartMazeEngine.isWon()) {
          setIsCompleted(true);
          if (selectedLevelId > 0) {
            const finalTime = Math.max(1, Math.round(levelElapsedTime));
            const resultRecord = recordLevelCompletion(selectedLevelId, finalTime, newMoves);
            setCompletionRecord(resultRecord);
            smartMazeEngine.completeLevel(selectedLevelId);
          }
        } else {
          // Trigger subtle blocked bump feedback on invalid move attempt
          setBlockedBump({ dx: dx * 5, dy: dy * 5, key: Date.now() });
          setTimeout(() => setBlockedBump(null), 110);

          if (smartMazeEngine.isLevelFailed()) {
            setIsLevelFailed(true);
          } else if (isChallengeMode && smartMazeEngine.isChallengeFailed()) {
            setIsChallengeFailed(true);
          }
        }
      }
    },
    [isPaused, isCompleted, isChallengeFailed, isChallengeCompleted, isLevelFailed, introPhase, pendingMessage, switches, isChallengeMode, selectedLevelId, levelElapsedTime, challengeType, challengeElapsedTime, recordLevelCompletion, recordChallengeCompletion]
  );

  const handleKeyUp = useCallback((e) => {
    keysPressedRef.current.delete(e.key);
    if (keysPressedRef.current.size === 0) {
      setActiveKey(null);
    }
  }, []);

  // Custom Game Loop for Continuous Smooth Movement
  useEffect(() => {
    const intervalId = setInterval(() => {
      const keys = Array.from(keysPressedRef.current);
      if (keys.length > 0) {
        const key = keys[keys.length - 1]; // Use most recently pressed key
        handleKeyDown({ key, preventDefault: () => {}, isSimulated: true });
      }
    }, 130); // 130ms continuous interval
    return () => clearInterval(intervalId);
  }, [handleKeyDown]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  // Reset / Restart level handler
  const handleResetLevel = () => {
    setIsCompleted(false);
    setIsLevelFailed(false);
    setIsChallengeFailed(false);
    setIsChallengeCompleted(false);
    setIsPaused(false);
    setIsCaughtByHunter(false);
    setLevelElapsedTime(0);
    setChallengeElapsedTime(0);
    setCompletionRecord(null);

    const syncState = () => {
      const activeData = smartMazeEngine.getLoadedMazeData();
      setEngineMode(smartMazeEngine.getEngineMode());
      setMazeData(activeData);
      setPlayerPos({ x: smartMazeEngine.getPlayerX(), y: smartMazeEngine.getPlayerY() });
      setMoves(smartMazeEngine.getMoveCount());
      setMovesRemaining(smartMazeEngine.getMovesRemaining());
      setSwitches(smartMazeEngine.getSwitches());
      setGates(smartMazeEngine.getGates());
      setPressurePlates(smartMazeEngine.getPressurePlates());
      setOneWayPaths(smartMazeEngine.getOneWayPaths());
      setMovingWalls(smartMazeEngine.getMovingWalls());
      setStateChanges(smartMazeEngine.getStateChanges());
      setTemporaryPaths(smartMazeEngine.getTemporaryPaths());
      setHiddenPaths(smartMazeEngine.getHiddenPaths());
      setDecoys(smartMazeEngine.getDecoys());
      setSequenceLocks(smartMazeEngine.getSequenceLocks());
      setCommitmentZones(smartMazeEngine.getCommitmentZones());
      setRouteSegments(smartMazeEngine.getRouteSegments());
      setActiveMirrorZoneType(smartMazeEngine.getActiveMirrorZoneType());
      setMirrorZones(smartMazeEngine.getMirrorZones());
      setIsCompleted(smartMazeEngine.isWon());
      setIsPaused(false);
      setLevelElapsedTime(0);
      setCompletionRecord(null);
      setSanctuaryState(smartMazeEngine.getSanctuaryState());
      setSanctuaryAttempts(smartMazeEngine.getSanctuaryAttempts());
      setIsLevelFailed(smartMazeEngine.isLevelFailed());

      const ht = smartMazeEngine.hasTreasure();
      setHasTreasure(ht);
      if (ht) {
        setTreasurePos(smartMazeEngine.getTreasurePos());
        setIsTreasureStolen(false);
        setIsEscapePhase(false);
      } else {
        setTreasurePos(null);
        setIsTreasureStolen(false);
        setIsEscapePhase(false);
      }
      setIsCaughtByHunter(smartMazeEngine.isPlayerCaught());

      const isBlindMaze = selectedLevelId === 2 || selectedLevelId === 7 || (isChallengeMode && challengeType === 3);
      if (isBlindMaze) {
        const vis = smartMazeEngine.getVisibility(activeData.width, activeData.height);
        setVisibleSet(vis.visibleSet);
        setDiscoveredSet(vis.discoveredSet);
      }

      setObjective(smartMazeEngine.getObjective());
      setPendingMessage(null);
    };

    if (selectedLevelId === 0) {
      const activeCustom = smartMazeEngine.getActiveCustomLevel();
      if (activeCustom) {
        smartMazeEngine.loadCustomMaze(activeCustom).then(syncState);
      }
    } else if (gameplaySource === 'challenge') {
      const levelToLoad = selectedLevelId || 1;
      smartMazeEngine.startChallenge(challengeType, levelToLoad).then(() => {
        setIsChallengeFailed(false);
        setIsChallengeCompleted(false);
        setChallengeElapsedTime(0);
        syncState();
      });
    } else {
      const levelToLoad = selectedLevelId || 1;
      smartMazeEngine.initializeLevel(levelToLoad).then(() => {
        setIsChallengeFailed(false);
        setIsChallengeCompleted(false);
        setChallengeElapsedTime(0);
        syncState();
        console.log('LEVEL ' + levelToLoad + ' RESTARTED');
      });
    }

    setIntroPhase('start_focus');
    setBannerText('✦ RESTARTING REALM');
    setTimeout(() => {
      setIntroPhase('ready');
      setBannerText('');
    }, 1200);
  };

  const switchActive = switches.some((s) => s.isActive);
  const gateOpen = gates.some((g) => g.isOpen);

  // HUD Rule Text formatting
  let hudRule = objective ? objective.mainDescription : mazeData.rule;
  if (isChallengeMode) {
    if (challengeType === 1 || challengeType === 5) {
      const rem = Math.max(0, challengeTimeLimit - challengeElapsedTime).toFixed(1);
      hudRule = `TIME REMAINING: 00:${rem.padStart(4, '0')}`;
    } else if (challengeType === 2) {
      const rem = Math.max(0, challengeMoveLimit - moves);
      hudRule = `MOVES: ${moves} (REMAINING: ${rem})`;
    } else if (challengeType === 6) {
      hudRule = 'RULE: UNKNOWN — OBSERVE & DISCOVER';
    }
  }

  return (
    <ThemeEnvironment>
      {/* FULL SCREEN 3D WORLD - ABSOLUTE POSITIONED LAYER */}
      <div className="smartmaze-3d-world-container" style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
        <MazeScene
          grid={mazeData.grid}
          startPos={mazeData.start}
          goalPos={mazeData.goal}
          switches={switches}
          gates={gates}
          pressurePlates={pressurePlates}
          oneWayPaths={oneWayPaths}
          movingWalls={movingWalls}
          stateChanges={stateChanges}
          temporaryPaths={temporaryPaths}
          hiddenPaths={hiddenPaths}
          decoys={decoys}
          sequenceLocks={sequenceLocks}
          commitmentZones={commitmentZones}
          routeSegments={routeSegments}
          mirrorZones={mirrorZones}
          treasurePos={treasurePos}
          isTreasureStolen={isTreasureStolen}
          isPaused={isPaused}
          isCompleted={isCompleted}
          isLevelFailed={isLevelFailed}
          isReady={introPhase === 'ready'}
          onPlayerCaught={() => {
            setIsCaughtByHunter(true);
            setIsLevelFailed(true);
          }}
          playerPos={playerPos}
          isMoving={isMoving}
          blockedBump={blockedBump}
          switchActive={switchActive}
          gateOpen={gateOpen}
          isFallingWalls={introPhase === 'falling_walls'}
          isBlind={selectedLevelId === 2 || selectedLevelId === 7 || (isChallengeMode && challengeType === 3)}
          visibleSet={visibleSet}
          focusPos={focusPos}
          moveDir={moveDir}
          gridWidth={mazeData.width}
          gridHeight={mazeData.height}
          gridBounds={mazeData.bounds}
          cameraMode={cameraMode}
        />
      </div>

      {/* OVERLAY UI CONTENT */}
      <div className="smartmaze-gameplay-ui-overlay" style={{ position: 'relative', zIndex: 10, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', pointerEvents: 'none' }}>
        
        {/* BLIND MAZE VIGNETTE */}
        {(selectedLevelId === 2 || selectedLevelId === 7 || (isChallengeMode && challengeType === 3)) && (
          <div style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1, // Below UI but above 3D world
            background: 'radial-gradient(circle at 50% 50%, transparent 10%, rgba(0, 0, 0, 0.95) 40%, #000 100%)',
            pointerEvents: 'none'
          }} />
        )}
        
        {/* 1. Top Architectural HUD */}
        <div 
          className={`smartmaze-hud-container ${!hudVisible ? 'smartmaze-hud-hidden-top' : ''}`}
          style={{ pointerEvents: hudVisible ? 'auto' : 'none', zIndex: 10, position: 'relative' }}
        >
          <HUD
            levelName={(isChallengeMode && selectedLevelId === 0) ? `CHALLENGE 0${challengeType}` : mazeData.name}
            rule={hudRule}
            moves={moves}
            isCompleted={isCompleted || isChallengeCompleted}
            isPaused={isPaused}
            isChallengeMode={isChallengeMode}
            challengeType={challengeType}
            isBlind={selectedLevelId === 2 || selectedLevelId === 7 || (isChallengeMode && challengeType === 3)}
            challengeTimeRemaining={Math.max(0, challengeTimeLimit - challengeElapsedTime)}
            challengeMoveLimit={challengeMoveLimit}
            cameraMode={cameraMode}
            activeMirrorZoneType={activeMirrorZoneType}
            onSelectCameraMode={(mode) => setCameraMode(mode)}
            onReturn={returnToLevelSelect}
            onPause={() => setIsPaused(true)}
          />
        </div>

        {/* 2. Main Gameplay Composition Container */}
        <div className="smartmaze-gameplay-stage" style={{ flex: 1, pointerEvents: 'none', position: 'relative' }}>
          {/* Center Space for Banner and Quote */}
          <main className="smartmaze-stage-center smartmaze-stage-center--transparent" style={{ pointerEvents: 'none', width: '100%', display: 'flex', justifyContent: 'center' }}>
            {bannerText && (
              <div className="smartmaze-cinematic-banner-overlay">
                <div className="smartmaze-cinematic-banner-text">{bannerText}</div>
              </div>
            )}
          </main>

          {/* Right Floating Minimap */}
          {!(isChallengeMode && challengeType === 4) && (
            <div style={{ 
              position: 'absolute', 
              top: '20px', 
              right: '30px', 
              zIndex: 50, 
              pointerEvents: hudVisible ? 'auto' : 'none', 
              opacity: hudVisible ? 1 : 0, 
              transition: 'opacity 0.4s ease' 
            }}>
              <Minimap
                grid={mazeData.grid}
                playerPos={playerPos}
                goalPos={mazeData.goal}
                treasurePos={treasurePos}
                isTreasureStolen={isTreasureStolen}
                switchActive={switchActive}
                gateOpen={gateOpen}
                isBlind={selectedLevelId === 2 || selectedLevelId === 7 || (isChallengeMode && challengeType === 3)}
                discoveredSet={discoveredSet}
                commitmentZones={commitmentZones}
                routeSegments={routeSegments}
              />
            </div>
          )}
        </div>

        {/* Cinematic Bottom-Left Controls Hint */}
        <div 
          className={`smartmaze-bottom-left-controls ${!hudVisible ? 'smartmaze-hud-hidden-bottom' : ''}`}
          style={{ pointerEvents: hudVisible ? 'auto' : 'none' }}
        >
          <div><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> &nbsp;MOVE</div>
          <div className="smartmaze-bottom-left-controls-separator" />
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '1.2rem', opacity: 0.8 }}>🖱</span> HOLD + DRAG &nbsp;LOOK
          </div>
        </div>
      </div>

      {/* Sanctuary Mistake Overlay */}
      {isMistakeAnimating && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(20, 0, 0, 0.85)',
          zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'fadeInOut 2s ease forwards',
          pointerEvents: 'none'
        }}>
          <h1 style={{ 
            color: 'var(--color-obsidian)',
            letterSpacing: '0.3em', 
            fontSize: '3rem', 
            textShadow: '0 0 10px rgba(255, 0, 0, 0.5), 0 0 20px rgba(255, 0, 0, 0.3)',
            WebkitTextStroke: '1px var(--color-warm-sand)'
          }}>
            SANCTUARY REJECTS YOU
          </h1>
        </div>
      )}
      
      {/* Interaction Prompt Overlay */}
      {(() => {
        if (selectedLevelId === 2 && !isMistakeAnimating && !isMoving && hudVisible && !isCompleted) {
          const focusPos = getCameraFocusPos();
          const near = switches.find(sw => Math.abs(sw.x - focusPos.x) <= 1 && Math.abs(sw.y - focusPos.y) <= 1);
          if (near && !near.isActive) {
            return (
              <div style={{
                position: 'absolute', bottom: '15vh', left: '50%', transform: 'translateX(-50%)',
                zIndex: 100, pointerEvents: 'none',
                backgroundColor: 'rgba(0,0,0,0.6)', padding: '10px 24px', borderRadius: '4px',
                border: '1px solid var(--color-warm-sand)', color: 'var(--color-warm-sand)',
                letterSpacing: '0.15em', fontSize: '1rem',
                backdropFilter: 'blur(4px)',
                animation: 'pulseOp 2s infinite'
              }}>
                <kbd style={{ 
                  background: 'var(--color-warm-sand)', color: 'var(--color-obsidian)', 
                  padding: '2px 8px', borderRadius: '2px', marginRight: '10px'
                }}>E</kbd> INTERACT
              </div>
            );
          }
        }
        if ((selectedLevelId === 6 || hasTreasure) && !isTreasureStolen && treasurePos && !isMoving && hudVisible && !isCompleted) {
          const focusPos = getCameraFocusPos();
          const dist = Math.hypot(focusPos.x - treasurePos.x, focusPos.y - treasurePos.y);
          if (dist <= 1.8) {
            return (
              <div style={{
                position: 'absolute', bottom: '15vh', left: '50%', transform: 'translateX(-50%)',
                zIndex: 100, pointerEvents: 'none',
                backgroundColor: 'rgba(20,12,5,0.85)', padding: '12px 28px', borderRadius: '6px',
                border: '1px solid #F59E0B', color: '#FCD34D',
                letterSpacing: '0.15em', fontSize: '1rem', fontWeight: 600,
                backdropFilter: 'blur(6px)',
                boxShadow: '0 0 24px rgba(245, 158, 11, 0.35)',
                animation: 'pulseOp 1.5s infinite'
              }}>
                <kbd style={{ 
                  background: '#F59E0B', color: '#18181B', 
                  padding: '3px 9px', borderRadius: '3px', marginRight: '12px', fontWeight: 'bold'
                }}>E</kbd> STEAL TREASURE
              </div>
            );
          }
        }
        return null;
      })()}

      {/* 3. Challenge Completion Modal (Standalone Challenge Mode from Menu) */}
      {isChallengeCompleted && selectedLevelId === 0 && (
        <ChallengeCompletionModal
          challengeType={challengeType}
          time={challengeElapsedTime.toFixed(1)}
          timeLimit={challengeTimeLimit}
          moves={moves}
          moveLimit={challengeMoveLimit}
          rank={challengeRank}
          onRetry={handleResetLevel}
          onArchive={returnToLevelSelect}
        />
      )}

      {/* 4. Challenge Failure Modal */}
      {isChallengeFailed && !isChallengeCompleted && (
        <ChallengeFailureModal
          reason={challengeTimeLimit > 0 && challengeElapsedTime >= challengeTimeLimit ? 'TIME EXPIRED' : 'MOVE LIMIT EXCEEDED'}
          onRetry={handleResetLevel}
          onChangeChallenge={returnToLevelSelect}
          onArchive={returnToLevelSelect}
        />
      )}

      {/* Narrative Message Modal */}
      {pendingMessage && (
        <NarrativeMessageModal
          message={pendingMessage}
          onDismiss={() => {
            smartMazeEngine.dismissPendingMessage();
            if (smartMazeEngine.hasPendingMessage()) {
              setPendingMessage(smartMazeEngine.getPendingMessage());
            } else {
              setPendingMessage(null);
            }
          }}
        />
      )}

      {/* 5. Standard Level Victory End Card Overlay */}
      {isCompleted && (!isChallengeMode || selectedLevelId > 0) && (
        <GoalCompletion
          levelName={mazeData.name}
          levelId={selectedLevelId}
          time={Math.max(1, Math.round(levelElapsedTime))}
          moves={moves}
          score={completionRecord?.score}
          grade={completionRecord?.grade || 'A'}
          bestTime={completionRecord?.result?.bestTime}
          bestMoves={completionRecord?.result?.bestMoves}
          bestScore={completionRecord?.result?.bestScore}
          isNewBestTime={completionRecord?.isNewBestTime}
          isNewBestMoves={completionRecord?.isNewBestMoves}
          isNewBestGrade={completionRecord?.isNewBestGrade}
          unlockedNextLevel={completionRecord?.unlockedNext}
          isCustom={selectedLevelId === 0}
          onContinue={handleNextRealm}
          onReplay={handleResetLevel}
          onHub={returnToLevelSelect}
        />
      )}

      {/* 6. Gameplay Pause Modal Container */}
      {isPaused && (
        <PauseModal
          levelName={(isChallengeMode && selectedLevelId === 0) ? `CHALLENGE 0${challengeType}` : mazeData.name}
          time={isChallengeMode ? challengeElapsedTime : levelElapsedTime}
          moves={moves}
          isChallengeMode={isChallengeMode}
          challengeType={challengeType}
          onResume={() => setIsPaused(false)}
          onRestart={() => {
            setIsPaused(false);
            handleResetLevel();
          }}
          onExit={() => {
            setIsPaused(false);
            returnToLevelSelect();
          }}
        />
      )}

      {/* 7. Level Failed Modal — only shown when NOT completed */}
      {isLevelFailed && !isCompleted && (
        <div className="smartmaze-brief-backdrop" style={{ zIndex: 1100 }}>
          <div className="smartmaze-brief-card" style={{ maxWidth: '440px', borderColor: 'rgba(239, 68, 68, 0.4)' }}>
            <span className="smartmaze-challenge-number" style={{ color: '#EF4444' }}>
              {isCaughtByHunter || selectedLevelId === 6 ? 'HUNTER DETECTED YOU' : (selectedLevelId === 4 ? 'PATH LOST' : 'LEVEL FAILED')}
            </span>
            <h2 className="smartmaze-brief-title" style={{ color: '#FCA5A5', marginTop: '0.25rem' }}>
              {isCaughtByHunter || selectedLevelId === 6 ? 'YOU WERE CAUGHT' : (selectedLevelId === 4 ? 'PATH LOST' : (selectedLevelId === 2 ? 'THE SANCTUARY REJECTS YOU' : 'NO ROUTE REMAINS'))}
            </h2>
            <p className="smartmaze-challenge-desc" style={{ margin: '1rem 0 1.5rem 0' }}>
              {isCaughtByHunter || selectedLevelId === 6
                ? 'The ancient guardians of the ruins intercepted you. Stay out of their vision and use walls for cover.'
                : (selectedLevelId === 4 
                    ? 'No route to the destination remains.' 
                    : (selectedLevelId === 2 
                        ? 'You have exhausted all attempts. The mechanisms have reset.' 
                        : 'No valid path to the goal remains.'))}
            </p>
            <div className="smartmaze-brief-actions" style={{ flexDirection: 'column', gap: '0.75rem' }}>
              <button
                type="button"
                className="smartmaze-begin-btn"
                style={{ background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)', color: '#FFF' }}
                onClick={handleResetLevel}
              >
                ↺ RESTART LEVEL
              </button>
              <button type="button" className="smartmaze-back-btn" style={{ width: '100%' }} onClick={returnToLevelSelect}>
                RETURN TO MENU
              </button>
            </div>
          </div>
        </div>
      )}
    </ThemeEnvironment>
  );
}

