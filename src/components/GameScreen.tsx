import { useCallback, useEffect, useRef, useState } from 'react';
import Timer from './Timer';
import SecurityLevel from './SecurityLevel';
import StagePanel from './StagePanel';
import PuzzleArea from './PuzzleArea';
import PauseMenu from './PauseMenu';
import Tutorial from './Tutorial';
import { Puzzle, GameMode, StoredData, DIFFICULTY_CONFIGS, OPERATIVE_CLASSES, StageSummary } from '../types';
import { playUnlock, playWrong, playGlitch, playAlarm } from '../audio';
import { updateData as _updateData } from '../storage';

interface Props {
  puzzles: Puzzle[];
  mode: GameMode;
  primaryColor: string;
  secondaryColor: string;
  stored: StoredData;
  onWin: (timeLeft: number, hintsUsed: number, secLevel: number, stages: StageSummary[]) => void;
  onGameOver: (reason: 'timeout' | 'lockdown', locksCleared: number, stages: StageSummary[]) => void;
  onMenu: () => void;
  onRestart: () => void;
}

const SOLVE_DISPLAY_MS = 1800;

export default function GameScreen({
  puzzles,
  mode,
  primaryColor,
  secondaryColor,
  stored,
  onWin,
  onGameOver,
  onMenu,
  onRestart,
}: Props) {
  // Resolve config from stored difficulty + operative class
  const diffConfig = DIFFICULTY_CONFIGS[stored.difficultyMode || 'normal'];
  const opClass = OPERATIVE_CLASSES[stored.operativeClass || 'hacker'];
  const TOTAL_TIME = diffConfig.totalTime;
  const WRONG_PENALTY = Math.max(1, diffConfig.wrongPenalty - opClass.penaltyReduction);
  const MAX_HINTS = diffConfig.maxHints + opClass.bonusHints;
  const SEC_BUFFER = opClass.securityBuffer; // free strikes before security raises

  const [solvedStages, setSolvedStages] = useState<boolean[]>(Array(6).fill(false));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [securityLevel, setSecurityLevel] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(MAX_HINTS);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintReveal, setHintReveal] = useState<string | null>(null);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [inputDisabled, setInputDisabled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [justSolved, setJustSolved] = useState(false);
  const [solvedAnswer, setSolvedAnswer] = useState<string | null>(null);

  // Stage tracking for debrief
  const [stageSummaries, setStageSummaries] = useState<StageSummary[]>([]);
  const stageStartTimeRef = useRef<number>(TOTAL_TIME);
  const stageAttemptsRef = useRef<number>(0);
  const stageHintUsedRef = useRef<boolean>(false);
  // Ghost buffer: track free strikes used
  const freeStrikesUsedRef = useRef<number>(0);

  const gameEndedRef = useRef(false);
  const solvedStagesRef = useRef<boolean[]>(Array(6).fill(false));
  const timerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const securityRef = useRef(0);
  const timeLeftRef = useRef(TOTAL_TIME);
  const stageSummariesRef = useRef<StageSummary[]>([]);

  useEffect(() => { timeLeftRef.current = timeLeft; }, [timeLeft]);
  useEffect(() => { securityRef.current = securityLevel; }, [securityLevel]);
  useEffect(() => { solvedStagesRef.current = solvedStages; }, [solvedStages]);
  useEffect(() => { stageSummariesRef.current = stageSummaries; }, [stageSummaries]);

  // Reset stage tracking when currentIndex changes
  useEffect(() => {
    stageStartTimeRef.current = timeLeftRef.current;
    stageAttemptsRef.current = 0;
    stageHintUsedRef.current = false;
  }, [currentIndex]);

  // ── Timer ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (paused || gameEndedRef.current) return;

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        const next = prev - 1;
        if (next <= 0 && !gameEndedRef.current) {
          clearInterval(timerRef.current);
          gameEndedRef.current = true;
          setTimeout(() => {
            onGameOver('timeout', solvedStagesRef.current.filter(Boolean).length, stageSummariesRef.current);
          }, 200);
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [paused]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Keyboard: Escape = pause/resume ─────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !gameEndedRef.current) {
        setPaused(p => !p);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const triggerGameOver = useCallback((reason: 'timeout' | 'lockdown') => {
    if (gameEndedRef.current) return;
    gameEndedRef.current = true;
    clearInterval(timerRef.current);
    setTimeout(() => {
      onGameOver(reason, solvedStagesRef.current.filter(Boolean).length, stageSummariesRef.current);
    }, reason === 'lockdown' ? 900 : 200);
  }, [onGameOver]);

  const recordStageSummary = useCallback((puzzle: Puzzle, solved: boolean) => {
    const timeSpent = Math.max(0, stageStartTimeRef.current - timeLeftRef.current);
    const summary: StageSummary = {
      puzzleId: puzzle.id,
      puzzleType: puzzle.type,
      answer: puzzle.answer,
      solved,
      timeSpent,
      attempts: stageAttemptsRef.current,
      hintUsed: stageHintUsedRef.current,
    };
    setStageSummaries(prev => {
      const updated = [...prev, summary];
      stageSummariesRef.current = updated;
      return updated;
    });
  }, []);

  // ── Submit answer ────────────────────────────────────────────────────────────
  const handleSubmit = useCallback((answer: string) => {
    if (gameEndedRef.current || inputDisabled || paused) return;
    const puzzle = puzzles[currentIndex];
    if (!puzzle) return;

    const correct = answer.trim().toUpperCase() === puzzle.answer.toUpperCase();

    if (correct) {
      playUnlock();
      setInputDisabled(true);
      setHintReveal(null);
      setJustSolved(true);
      setSolvedAnswer(puzzle.answer);

      const newSolved = [...solvedStagesRef.current];
      newSolved[currentIndex] = true;
      setSolvedStages(newSolved);
      solvedStagesRef.current = newSolved;

      recordStageSummary(puzzle, true);

      if (newSolved.every(Boolean)) {
        clearInterval(timerRef.current);
        gameEndedRef.current = true;
        setTimeout(() => {
          onWin(timeLeftRef.current, hintsUsed, securityRef.current, stageSummariesRef.current);
        }, SOLVE_DISPLAY_MS + 100);
        return;
      }

      setTimeout(() => {
        setJustSolved(false);
        setSolvedAnswer(null);
        setCurrentIndex(prev => prev + 1);
        setInputDisabled(false);
      }, SOLVE_DISPLAY_MS);

    } else {
      playWrong();
      stageAttemptsRef.current += 1;
      setWrongFlash(true);
      setTimeout(() => setWrongFlash(false), 420);

      setTimeLeft(prev => {
        const next = Math.max(0, prev - WRONG_PENALTY);
        if (next <= 0) triggerGameOver('timeout');
        return next;
      });

      // Ghost class: first N wrong answers don't raise security
      const isFreeStrike = freeStrikesUsedRef.current < SEC_BUFFER;
      if (isFreeStrike) {
        freeStrikesUsedRef.current += 1;
      } else {
        setSecurityLevel(prev => {
          const next = Math.min(3, prev + 1);
          if (next >= 3) {
            playGlitch();
            setTimeout(() => playAlarm(), 120);
            triggerGameOver('lockdown');
          }
          return next;
        });
      }
    }
  }, [currentIndex, puzzles, inputDisabled, paused, hintsUsed, triggerGameOver, onWin, WRONG_PENALTY, SEC_BUFFER, recordStageSummary]);

  // ── Hint ─────────────────────────────────────────────────────────────────────
  const handleHint = useCallback(() => {
    if (hintsLeft <= 0 || inputDisabled || paused || gameEndedRef.current) return;
    const puzzle = puzzles[currentIndex];
    if (!puzzle) return;

    const answer = puzzle.answer;
    const positions = answer.split('').map((_, i) => i);
    const randomPos = positions[Math.floor(Math.random() * positions.length)];
    const hintStr = answer.split('').map((c, i) =>
      i === randomPos ? `[${c}]` : '_'
    ).join(' ');

    stageHintUsedRef.current = true;
    setHintReveal(hintStr);
    setHintsLeft(prev => prev - 1);
    setHintsUsed(prev => prev + 1);
  }, [hintsLeft, currentIndex, puzzles, inputDisabled, paused]);

  // ── Bypass token ──────────────────────────────────────────────────────────────
  const handleBypass = useCallback(() => {
    if (stored.bypassTokens <= 0 || gameEndedRef.current || paused) return;
    // Skip current puzzle, treat as solved
    const puzzle = puzzles[currentIndex];
    if (!puzzle) return;

    playUnlock();
    setInputDisabled(true);
    setHintReveal(null);
    setJustSolved(true);
    setSolvedAnswer('[ BYPASSED ]');
    recordStageSummary(puzzle, true);

    const newSolved = [...solvedStagesRef.current];
    newSolved[currentIndex] = true;
    setSolvedStages(newSolved);
    solvedStagesRef.current = newSolved;

    // Deduct token + unlock achievement if first bypass
    const currentData = JSON.parse(localStorage.getItem('word_heist_v5') || '{}');
    const existingAch = currentData.achievements || [];
    const newAch = existingAch.includes('bypass_used') ? existingAch : [...existingAch, 'bypass_used'];
    updateStored({ bypassTokens: (stored.bypassTokens || 1) - 1, achievements: newAch });

    if (newSolved.every(Boolean)) {
      clearInterval(timerRef.current);
      gameEndedRef.current = true;
      setTimeout(() => {
        onWin(timeLeftRef.current, hintsUsed, securityRef.current, stageSummariesRef.current);
      }, SOLVE_DISPLAY_MS + 100);
      return;
    }

    setTimeout(() => {
      setJustSolved(false);
      setSolvedAnswer(null);
      setCurrentIndex(prev => prev + 1);
      setInputDisabled(false);
    }, SOLVE_DISPLAY_MS);
  }, [stored.bypassTokens, currentIndex, puzzles, hintsUsed, onWin, recordStageSummary, paused]);

  // updateData static import available below
  const updateStored = (partial: Partial<StoredData>) => {
    _updateData(partial);
  };

  const currentPuzzle = puzzles[currentIndex] || null;
  const solvedCount = solvedStages.filter(Boolean).length;
  const diffLabel = (stored.difficultyMode || 'normal').toUpperCase();
  const opIcon = opClass.icon;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'VT323, monospace',
      position: 'relative',
    }}>

      {wrongFlash && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(255, 30, 60, 0.1)',
          pointerEvents: 'none', zIndex: 50,
          animation: 'wrongFlash 0.42s ease',
        }} />
      )}

      {/* ── TOP BAR ─────────────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 18px',
        borderBottom: `1px solid ${primaryColor}18`,
        background: 'rgba(0,0,0,0.88)',
        flexWrap: 'wrap',
        gap: '8px',
        position: 'sticky', top: 0, zIndex: 20,
      }}>
        <Timer timeLeft={timeLeft} primaryColor={primaryColor} running={!paused && !gameEndedRef.current} totalTime={TOTAL_TIME} />

        <SecurityLevel level={securityLevel} primaryColor={primaryColor} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* Hints */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.6rem', color: primaryColor, letterSpacing: '0.2em', opacity: 0.55, marginBottom: '1px' }}>
              HINTS
            </div>
            <div style={{
              fontSize: '1.5rem',
              color: hintsLeft > 0 ? secondaryColor : 'rgba(255,255,255,0.18)',
              textShadow: hintsLeft > 0 ? `0 0 10px ${secondaryColor}` : 'none',
              lineHeight: 1,
            }}>
              {hintsLeft}/{MAX_HINTS}
            </div>
          </div>

          {/* Bypass tokens */}
          {stored.bypassTokens > 0 && (
            <button
              onClick={handleBypass}
              disabled={inputDisabled || paused || justSolved}
              title="Use bypass token to skip this puzzle"
              style={{
                background: `rgba(255,170,0,0.12)`,
                border: `1px solid rgba(255,170,0,0.6)`,
                borderRadius: '4px',
                padding: '4px 10px',
                color: '#ffaa00',
                fontSize: '0.75rem',
                cursor: (inputDisabled || paused || justSolved) ? 'not-allowed' : 'pointer',
                fontFamily: 'VT323, monospace',
                letterSpacing: '0.1em',
                opacity: (inputDisabled || paused || justSolved) ? 0.4 : 1,
              }}
            >
              🔧 {stored.bypassTokens}
            </button>
          )}

          {/* Mode + Difficulty + Class badge */}
          <div style={{
            fontFamily: 'VT323, monospace', fontSize: '0.65rem',
            color: primaryColor, letterSpacing: '0.12em', opacity: 0.6,
            border: `1px solid ${primaryColor}25`,
            borderRadius: '3px', padding: '3px 8px',
            whiteSpace: 'nowrap',
          }}>
            {opIcon} {mode === 'daily' ? '◈ DAILY' : '▶ CLASSIC'} · {diffLabel}
          </div>

          {/* Pause button */}
          <button
            onClick={() => setPaused(p => !p)}
            disabled={gameEndedRef.current}
            title="Pause (Esc)"
            style={{
              background: paused ? `${primaryColor}18` : 'transparent',
              border: `1px solid ${primaryColor}35`,
              borderRadius: '4px',
              padding: '6px 14px',
              color: primaryColor,
              fontSize: '0.95rem',
              cursor: 'pointer',
              fontFamily: 'VT323, monospace',
              letterSpacing: '0.1em',
              opacity: gameEndedRef.current ? 0.25 : 1,
              transition: 'all 0.2s ease',
            }}
          >
            {paused ? '▶ RESUME' : '⏸ PAUSE'}
          </button>
        </div>
      </div>

      {/* ── MAIN LAYOUT ─────────────────────────────────────────────────────── */}
      <div style={{
        flex: 1,
        display: 'flex',
        gap: '16px',
        padding: '14px 18px',
        flexWrap: 'wrap',
        alignItems: 'flex-start',
      }}>

        <div style={{ flexShrink: 0 }}>
          <StagePanel
            puzzles={puzzles}
            currentIndex={currentIndex}
            solvedStages={solvedStages}
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
          />
        </div>

        <div style={{ flex: 1, minWidth: '280px', maxWidth: '680px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px',
          }}>
            <div style={{
              flex: 1, height: '1px',
              background: `linear-gradient(90deg, ${primaryColor}40, transparent)`,
            }} />
            <div style={{
              fontFamily: 'VT323, monospace', fontSize: '0.65rem',
              color: primaryColor, letterSpacing: '0.25em', opacity: 0.5,
              whiteSpace: 'nowrap',
            }}>
              STAGE {currentIndex + 1} OF 6 — {solvedCount} CLEARED
            </div>
            <div style={{
              flex: 1, height: '1px',
              background: `linear-gradient(90deg, transparent, ${primaryColor}40)`,
            }} />
          </div>

          <PuzzleArea
            puzzle={currentPuzzle}
            onSubmit={handleSubmit}
            onHint={handleHint}
            hintsLeft={hintsLeft}
            hintReveal={hintReveal}
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            wrongFlash={wrongFlash}
            inputDisabled={inputDisabled || paused}
            justSolved={justSolved}
            solvedAnswer={solvedAnswer}
            stageIndex={currentIndex}
          />
        </div>
      </div>

      {/* ── PAUSE OVERLAY ───────────────────────────────────────────────────── */}
      {paused && !gameEndedRef.current && (
        <PauseMenu
          onResume={() => setPaused(false)}
          onRestart={onRestart}
          onMenu={onMenu}
          onTutorial={() => setShowTutorial(true)}
          primaryColor={primaryColor}
          secondaryColor={secondaryColor}
          timeLeft={timeLeft}
          solvedCount={solvedCount}
          hintsLeft={hintsLeft}
          securityLevel={securityLevel}
        />
      )}

      {showTutorial && (
        <Tutorial
          onClose={() => setShowTutorial(false)}
          primaryColor={primaryColor}
          secondaryColor={secondaryColor}
        />
      )}
    </div>
  );
}
