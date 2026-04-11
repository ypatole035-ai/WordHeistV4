import { useState, useCallback, useEffect } from 'react';
import { Screen, GameMode, StoredData, ALL_ACHIEVEMENTS, Achievement, DIFFICULTY_CONFIGS, OPERATIVE_CLASSES, RunHistoryEntry, StageSummary } from './types';
import type { Puzzle } from './types';
import { THEMES } from './themes';
import { loadData, updateData, getTodayString, addRunHistory } from './storage';
import { getClassicPuzzles, getDailyPuzzles } from './puzzles';

import MainMenu from './components/MainMenu';
import GameScreen from './components/GameScreen';
import WinScreen from './components/WinScreen';
import GameOverScreen from './components/GameOverScreen';
import VaultShop from './components/VaultShop';
import HowToPlay from './components/HowToPlay';
import HighScores from './components/HighScores';
import PracticeScreen from './components/PracticeScreen';
import AchievementToast from './components/AchievementToast';
import RunDebrief from './components/RunDebrief';

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [stored, setStored] = useState<StoredData>(() => loadData());
  const [mode, setMode] = useState<GameMode>('classic');
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [winData, setWinData] = useState({ timeLeft: 0, hintsUsed: 0, secLevel: 0, credits: 0 });
  const [lossData, setLossData] = useState({ reason: 'timeout' as 'timeout' | 'lockdown', locksCleared: 0 });
  const [pendingAchievement, setPendingAchievement] = useState<Achievement | null>(null);
  const [achievementQueue, setAchievementQueue] = useState<Achievement[]>([]);
  const [lastRun, setLastRun] = useState<RunHistoryEntry | null>(null);
  const [showDebrief, setShowDebrief] = useState(false);

  const theme = THEMES[stored.activeTheme] || THEMES.neon_shadow;

  // Achievement toast queue
  useEffect(() => {
    if (!pendingAchievement && achievementQueue.length > 0) {
      const [next, ...rest] = achievementQueue;
      setPendingAchievement(next);
      setAchievementQueue(rest);
    }
  }, [pendingAchievement, achievementQueue]);

  const queueAchievements = useCallback((ids: string[], existing: string[]) => {
    const newOnes: Achievement[] = [];
    for (const id of ids) {
      if (!existing.includes(id)) {
        const found = ALL_ACHIEVEMENTS.find(a => a.id === id);
        if (found) newOnes.push(found);
      }
    }
    if (newOnes.length > 0) {
      setAchievementQueue(q => [...q, ...newOnes]);
    }
  }, []);

  const startGame = useCallback((gameMode: GameMode) => {
    setMode(gameMode);
    if (gameMode === 'classic') {
      setPuzzles(getClassicPuzzles());
    } else if (gameMode === 'daily') {
      const today = getTodayString();
      setPuzzles(getDailyPuzzles(today));
    }
    if (gameMode === 'practice') {
      setScreen('practice');
      return;
    }
    setScreen('game');
  }, []);

  const handleWin = useCallback((
    timeLeft: number,
    hintsUsed: number,
    secLevel: number,
    stages: StageSummary[]
  ) => {
    const data = loadData();
    const hintsUnused = (DIFFICULTY_CONFIGS[data.difficultyMode || 'normal'].maxHints + (OPERATIVE_CLASSES[data.operativeClass || 'hacker'].bonusHints)) - hintsUsed;
    const timeBonusCredits = timeLeft;
    const hintBonusCredits = Math.max(0, hintsUnused) * 25;
    const baseCredits = 50;
    const streakMult = 1 + Math.min(data.winStreak, 8) * 0.25;
    const diffMult = DIFFICULTY_CONFIGS[data.difficultyMode || 'normal'].creditMult;
    const rawCredits = Math.round((baseCredits + timeBonusCredits + hintBonusCredits) * streakMult * diffMult);

    const newStreak = data.winStreak + 1;
    const newBestStreak = Math.max(data.bestStreak || 0, newStreak);
    const newTotal = data.totalCredits + rawCredits;
    const today = getTodayString();

    // Achievement checks
    const existing = data.achievements || [];
    const toUnlock: string[] = [];
    if (!existing.includes('first_win')) toUnlock.push('first_win');
    if (hintsUsed === 0 && !existing.includes('no_hints')) toUnlock.push('no_hints');
    if (secLevel === 0 && !existing.includes('flawless')) toUnlock.push('flawless');
    if (timeLeft >= 60 && !existing.includes('speed_demon')) toUnlock.push('speed_demon');
    if (newStreak >= 3 && !existing.includes('streak_3')) toUnlock.push('streak_3');
    if (newStreak >= 5 && !existing.includes('streak_5')) toUnlock.push('streak_5');
    if (mode === 'daily' && !existing.includes('daily_win')) toUnlock.push('daily_win');
    if ((data.difficultyMode || 'normal') === 'hard' && !existing.includes('hard_win')) toUnlock.push('hard_win');
    if (newTotal >= 2000 && !existing.includes('collector')) toUnlock.push('collector');
    const totalRuns = (data.totalRuns || 0) + 1;
    if (totalRuns >= 10 && !existing.includes('veteran')) toUnlock.push('veteran');
    // Check all_types: if this run had all 7 types
    const typesInRun = new Set(stages.map(s => s.puzzleType));
    if (typesInRun.size >= 5 && !existing.includes('all_types')) toUnlock.push('all_types');

    const newAchievements = [...existing, ...toUnlock.filter(id => !existing.includes(id))];

    const updates: Partial<StoredData> = {
      totalCredits: newTotal,
      winStreak: newStreak,
      bestStreak: newBestStreak,
      totalRuns,
      totalWins: (data.totalWins || 0) + 1,
      achievements: newAchievements,
    };

    if (mode === 'classic') {
      if (rawCredits > data.classicHighScore) updates.classicHighScore = rawCredits;
    } else {
      updates.dailyDate = today;
      updates.dailyCompleted = true;
      if (rawCredits > data.dailyHighScore) updates.dailyHighScore = rawCredits;
    }

    const updated = updateData(updates);
    setStored(updated);
    setWinData({ timeLeft, hintsUsed, secLevel, credits: rawCredits });

    // Save run history
    const runEntry: RunHistoryEntry = {
      date: today,
      mode,
      difficulty: data.difficultyMode || 'normal',
      won: true,
      timeLeft,
      hintsUsed,
      securityLevel: secLevel,
      creditsEarned: rawCredits,
      stagesCleared: 6,
      stages,
    };
    addRunHistory(runEntry);
    setLastRun(runEntry);

    queueAchievements(toUnlock, existing);
    setScreen('win');
  }, [mode, queueAchievements]);

  const handleGameOver = useCallback((
    reason: 'timeout' | 'lockdown',
    locksCleared: number,
    stages: StageSummary[]
  ) => {
    const data = loadData();
    const today = getTodayString();
    const totalRuns = (data.totalRuns || 0) + 1;

    const existing = data.achievements || [];
    const toUnlock: string[] = [];
    if (totalRuns >= 10 && !existing.includes('veteran')) toUnlock.push('veteran');
    const newAchievements = [...existing, ...toUnlock.filter(id => !existing.includes(id))];

    const updated = updateData({
      winStreak: 0,
      totalRuns,
      achievements: newAchievements,
    });
    setStored(updated);
    setLossData({ reason, locksCleared });

    const runEntry: RunHistoryEntry = {
      date: today,
      mode,
      difficulty: data.difficultyMode || 'normal',
      won: false,
      timeLeft: 0,
      hintsUsed: 0,
      securityLevel: 3,
      creditsEarned: 0,
      stagesCleared: locksCleared,
      stages,
    };
    addRunHistory(runEntry);
    setLastRun(runEntry);
    queueAchievements(toUnlock, existing);
    setScreen('gameover');
  }, [mode, queueAchievements]);

  const handleStoredChange = useCallback((d: StoredData) => {
    setStored(d);
  }, []);

  const bg = theme.bg;
  const primary = theme.primary;
  const secondary = theme.secondary;
  const scanlineOpacity = theme.scanlineOpacity;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: bg,
        color: '#e0e0e0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* CRT Scanlines */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1000,
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.8) 2px, rgba(0,0,0,0.8) 4px)',
          opacity: scanlineOpacity,
        }}
      />

      {/* Grid overlay */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 999,
          backgroundImage: `
            linear-gradient(${primary}08 1px, transparent 1px),
            linear-gradient(90deg, ${primary}08 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* CRT vignette */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 998,
          background: 'radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.6) 100%)',
        }}
      />

      {/* Ambient glow */}
      <div
        style={{
          position: 'fixed',
          top: '-50%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '60vw',
          height: '60vw',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${primary}06, transparent 70%)`,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {screen === 'menu' && (
          <MainMenu
            onStart={startGame}
            onShop={() => setScreen('shop')}
            onHowTo={() => setScreen('howtoplay')}
            onScores={() => setScreen('highscores')}
            stored={stored}
            primaryColor={primary}
            secondaryColor={secondary}
            onViewDebrief={lastRun ? () => setShowDebrief(true) : undefined}
          />
        )}
        {screen === 'game' && (
          <GameScreen
            puzzles={puzzles}
            mode={mode}
            primaryColor={primary}
            secondaryColor={secondary}
            onWin={handleWin}
            onGameOver={handleGameOver}
            onMenu={() => setScreen('menu')}
            onRestart={() => startGame(mode)}
            stored={stored}
          />
        )}
        {screen === 'win' && (
          <WinScreen
            creditsEarned={winData.credits}
            timeLeft={winData.timeLeft}
            hintsUsed={winData.hintsUsed}
            mode={mode}
            stored={stored}
            primaryColor={primary}
            secondaryColor={secondary}
            onMenu={() => setScreen('menu')}
            onPlayAgain={() => startGame(mode)}
            onShop={() => setScreen('shop')}
            onDebrief={lastRun ? () => setShowDebrief(true) : undefined}
          />
        )}
        {screen === 'gameover' && (
          <GameOverScreen
            reason={lossData.reason}
            locksCleared={lossData.locksCleared}
            primaryColor={primary}
            onMenu={() => setScreen('menu')}
            onRetry={() => startGame(mode)}
            onDebrief={lastRun ? () => setShowDebrief(true) : undefined}
          />
        )}
        {screen === 'shop' && (
          <VaultShop
            stored={stored}
            onStoredChange={handleStoredChange}
            onBack={() => setScreen('menu')}
            primaryColor={primary}
            secondaryColor={secondary}
          />
        )}
        {screen === 'howtoplay' && (
          <HowToPlay
            onBack={() => setScreen('menu')}
            primaryColor={primary}
            secondaryColor={secondary}
          />
        )}
        {screen === 'highscores' && (
          <HighScores
            stored={stored}
            onBack={() => setScreen('menu')}
            primaryColor={primary}
            secondaryColor={secondary}
          />
        )}
        {screen === 'practice' && (
          <PracticeScreen
            onBack={() => setScreen('menu')}
            primaryColor={primary}
            secondaryColor={secondary}
          />
        )}
      </div>

      {/* Achievement Toast */}
      <AchievementToast
        achievement={pendingAchievement}
        primaryColor={primary}
        onDone={() => setPendingAchievement(null)}
      />

      {/* Run Debrief overlay */}
      {showDebrief && lastRun && (
        <RunDebrief
          run={lastRun}
          onClose={() => setShowDebrief(false)}
          primaryColor={primary}
          secondaryColor={secondary}
        />
      )}
    </div>
  );
}
