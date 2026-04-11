import { useEffect, useState } from 'react';
import GlitchText from './GlitchText';
import Tutorial from './Tutorial';
import { StoredData, OPERATIVE_CLASSES, DIFFICULTY_CONFIGS, DifficultyMode, OperativeClassId } from '../types';
import { getTodayString, updateData } from '../storage';

interface Props {
  onStart: (mode: 'classic' | 'daily' | 'practice') => void;
  onShop: () => void;
  onHowTo: () => void;
  onScores: () => void;
  stored: StoredData;
  primaryColor: string;
  secondaryColor: string;
  onViewDebrief?: () => void;
}

export default function MainMenu({ onStart, onShop, onHowTo, onScores, stored, primaryColor, secondaryColor, onViewDebrief }: Props) {
  const [show, setShow] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [localDiff, setLocalDiff] = useState<DifficultyMode>(stored.difficultyMode || 'normal');
  const [localClass, setLocalClass] = useState<OperativeClassId>(stored.operativeClass || 'hacker');
  const today = getTodayString();
  const dailyDone = stored.dailyDate === today && stored.dailyCompleted;

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 100);
    return () => clearTimeout(t);
  }, []);

  const setDiff = (d: DifficultyMode) => {
    setLocalDiff(d);
    updateData({ difficultyMode: d });
  };
  const setCls = (c: OperativeClassId) => {
    setLocalClass(c);
    updateData({ operativeClass: c });
  };

  const diffColors: Record<DifficultyMode, string> = {
    easy: '#00ff88',
    normal: primaryColor,
    hard: '#ff2244',
  };

  const btnStyle = (color: string, disabled = false) => ({
    background: disabled ? 'transparent' : `linear-gradient(135deg, ${color}18, ${color}08)`,
    border: `1px solid ${disabled ? 'rgba(255,255,255,0.12)' : color}`,
    borderRadius: '4px',
    padding: '12px 28px',
    width: '100%',
    maxWidth: '320px',
    fontFamily: 'VT323, monospace',
    fontSize: '1.15rem',
    color: disabled ? 'rgba(255,255,255,0.22)' : color,
    cursor: disabled ? 'not-allowed' : 'pointer',
    letterSpacing: '0.15em',
    boxShadow: disabled ? 'none' : `0 0 12px ${color}1a`,
    transition: 'all 0.2s ease',
    textAlign: 'center' as const,
    position: 'relative' as const,
    overflow: 'hidden' as const,
  });

  const cfg = DIFFICULTY_CONFIGS[localDiff];
  const op = OPERATIVE_CLASSES[localClass];

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        fontFamily: 'VT323, monospace',
        opacity: show ? 1 : 0,
        transition: 'opacity 0.5s ease',
      }}
    >
      {/* Top line */}
      <div style={{ width: '100%', maxWidth: '420px', height: '1px', background: `linear-gradient(90deg, transparent, ${primaryColor}, transparent)`, marginBottom: '22px' }} />

      {/* Subtitle */}
      <div style={{ fontSize: '0.75rem', color: secondaryColor, letterSpacing: '0.45em', marginBottom: '6px', opacity: 0.75 }}>
        [ CLASSIFIED OPERATION ]
      </div>

      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: '6px' }}>
        <GlitchText
          text="WORD"
          style={{ display: 'block', fontSize: 'clamp(3rem, 10vw, 5rem)', letterSpacing: '0.2em', lineHeight: 1 }}
          color={primaryColor}
          intensity={0.4}
        />
        <GlitchText
          text="HEIST"
          style={{ display: 'block', fontSize: 'clamp(3rem, 10vw, 5rem)', letterSpacing: '0.2em', lineHeight: 1 }}
          color={secondaryColor}
          intensity={0.3}
        />
      </div>

      <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.25)', letterSpacing: '0.2em', marginBottom: '20px' }}>
        CRACK 6 LOCKS · BEAT THE CLOCK · ESCAPE
      </div>

      {/* Stats bar */}
      <div style={{
        display: 'flex', gap: '20px', marginBottom: '18px',
        padding: '8px 18px',
        border: `1px solid ${primaryColor}18`,
        borderRadius: '4px',
        background: 'rgba(0,0,0,0.5)',
        flexWrap: 'wrap', justifyContent: 'center',
        fontSize: '0.82rem',
      }}>
        <div><span style={{ color: 'rgba(255,255,255,0.35)' }}>CR: </span><span style={{ color: secondaryColor }}>{stored.totalCredits}</span></div>
        <div><span style={{ color: 'rgba(255,255,255,0.35)' }}>STREAK: </span><span style={{ color: primaryColor }}>{stored.winStreak}×</span></div>
        <div><span style={{ color: 'rgba(255,255,255,0.35)' }}>BEST: </span><span style={{ color: primaryColor }}>{stored.classicHighScore}</span></div>
        <div><span style={{ color: 'rgba(255,255,255,0.35)' }}>WINS: </span><span style={{ color: primaryColor }}>{stored.totalWins || 0}</span></div>
      </div>

      {/* ── DIFFICULTY PICKER ── */}
      <div style={{ width: '100%', maxWidth: '320px', marginBottom: '10px' }}>
        <div style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.3em', marginBottom: '6px', textAlign: 'center' }}>
          DIFFICULTY
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {(['easy', 'normal', 'hard'] as DifficultyMode[]).map(d => {
            const active = localDiff === d;
            const c = diffColors[d];
            return (
              <button
                key={d}
                onClick={() => setDiff(d)}
                style={{
                  flex: 1,
                  background: active ? `${c}18` : 'transparent',
                  border: `1px solid ${active ? c : 'rgba(255,255,255,0.1)'}`,
                  borderRadius: '3px',
                  padding: '6px 4px',
                  color: active ? c : 'rgba(255,255,255,0.3)',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  fontFamily: 'VT323, monospace',
                  letterSpacing: '0.1em',
                  boxShadow: active ? `0 0 8px ${c}25` : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                {d.toUpperCase()}
              </button>
            );
          })}
        </div>
        <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.22)', textAlign: 'center', marginTop: '4px', letterSpacing: '0.05em' }}>
          {cfg.desc}
        </div>
      </div>

      {/* ── OPERATIVE CLASS PICKER ── */}
      <div style={{ width: '100%', maxWidth: '320px', marginBottom: '18px' }}>
        <div style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.3em', marginBottom: '6px', textAlign: 'center' }}>
          OPERATIVE
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {Object.values(OPERATIVE_CLASSES).map(o => {
            const active = localClass === o.id;
            return (
              <button
                key={o.id}
                onClick={() => setCls(o.id as OperativeClassId)}
                title={o.perk}
                style={{
                  flex: 1,
                  background: active ? `${primaryColor}15` : 'transparent',
                  border: `1px solid ${active ? primaryColor : 'rgba(255,255,255,0.1)'}`,
                  borderRadius: '3px',
                  padding: '7px 4px',
                  color: active ? primaryColor : 'rgba(255,255,255,0.3)',
                  fontSize: '0.7rem',
                  cursor: 'pointer',
                  fontFamily: 'VT323, monospace',
                  letterSpacing: '0.08em',
                  boxShadow: active ? `0 0 8px ${primaryColor}20` : 'none',
                  transition: 'all 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column' as const,
                  alignItems: 'center',
                  gap: '2px',
                }}
              >
                <span style={{ fontSize: '1rem' }}>{o.icon}</span>
                <span>{o.name}</span>
              </button>
            );
          })}
        </div>
        <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.22)', textAlign: 'center', marginTop: '4px', letterSpacing: '0.05em' }}>
          {op.perk}
        </div>
      </div>

      {/* Main buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '100%' }}>
        <button onClick={() => onStart('classic')} style={btnStyle(primaryColor)}>
          ▶ CLASSIC MODE
        </button>
        <button
          onClick={() => !dailyDone && onStart('daily')}
          style={btnStyle(secondaryColor, dailyDone)}
        >
          {dailyDone ? '✓ DAILY COMPLETE' : '◈ DAILY CHALLENGE'}
        </button>
        <button
          onClick={() => onStart('practice')}
          style={{
            ...btnStyle(secondaryColor),
            border: `1px solid ${secondaryColor}60`,
            background: `linear-gradient(135deg, ${secondaryColor}0e, ${secondaryColor}05)`,
          }}
        >
          🎓 PRACTICE&nbsp;<span style={{ fontSize: '0.75rem', opacity: 0.55 }}>(NO TIMER)</span>
        </button>

        <div style={{ display: 'flex', gap: '8px', width: '100%', maxWidth: '320px' }}>
          <button onClick={onShop} style={{ ...btnStyle(primaryColor), flex: 1, padding: '12px 8px', fontSize: '0.95rem', maxWidth: 'none' }}>
            ◆ SHOP
          </button>
          <button onClick={onScores} style={{ ...btnStyle(primaryColor), flex: 1, padding: '12px 8px', fontSize: '0.95rem', maxWidth: 'none' }}>
            ◉ SCORES
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', width: '100%', maxWidth: '320px' }}>
          <button onClick={() => setShowTutorial(true)} style={{ ...btnStyle(secondaryColor), flex: 1, padding: '10px 8px', fontSize: '0.88rem', maxWidth: 'none' }}>
            📖 TUTORIAL
          </button>
          <button onClick={onHowTo} style={{ ...btnStyle(primaryColor), flex: 1, padding: '10px 8px', fontSize: '0.88rem', maxWidth: 'none' }}>
            ? HOW TO PLAY
          </button>
          {onViewDebrief && (
            <button onClick={onViewDebrief} style={{ ...btnStyle(secondaryColor), flex: 1, padding: '10px 8px', fontSize: '0.88rem', maxWidth: 'none' }}>
              📋 DEBRIEF
            </button>
          )}
        </div>
      </div>

      {/* Bottom line */}
      <div style={{ width: '100%', maxWidth: '420px', height: '1px', background: `linear-gradient(90deg, transparent, ${primaryColor}, transparent)`, marginTop: '22px' }} />
      <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.15)', marginTop: '10px', letterSpacing: '0.15em' }}>
        v3.0 // CLASSIFIED // EYES ONLY
      </div>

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
