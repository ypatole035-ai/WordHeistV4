import { useState } from 'react';
import { StoredData, ALL_ACHIEVEMENTS } from '../types';
import RunDebrief from './RunDebrief';

interface Props {
  stored: StoredData;
  onBack: () => void;
  primaryColor: string;
  secondaryColor: string;
}

export default function HighScores({ stored, onBack, primaryColor, secondaryColor }: Props) {
  const [tab, setTab] = useState<'stats' | 'history' | 'achievements'>('stats');
  const [selectedRun, setSelectedRun] = useState<number | null>(null);

  const history = stored.runHistory || [];
  const achievements = stored.achievements || [];

  const tabBtn = (id: typeof tab, label: string) => (
    <button
      key={id}
      onClick={() => setTab(id)}
      style={{
        flex: 1,
        background: tab === id ? `${primaryColor}18` : 'transparent',
        border: `1px solid ${tab === id ? primaryColor : 'rgba(255,255,255,0.1)'}`,
        borderRadius: '3px',
        padding: '8px 4px',
        color: tab === id ? primaryColor : 'rgba(255,255,255,0.35)',
        fontSize: '0.75rem',
        cursor: 'pointer',
        fontFamily: 'VT323, monospace',
        letterSpacing: '0.12em',
        transition: 'all 0.15s ease',
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{
      minHeight: '100vh',
      background: '#000',
      padding: '20px',
      fontFamily: 'VT323, monospace',
      overflowY: 'auto',
    }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '0.7rem', color: secondaryColor, letterSpacing: '0.3em', opacity: 0.7 }}>MISSION ARCHIVE</div>
          <div style={{ fontSize: '2.2rem', color: primaryColor, textShadow: `0 0 20px ${primaryColor}` }}>HIGH SCORES</div>
        </div>

        {/* Tab bar */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
          {tabBtn('stats', 'STATS')}
          {tabBtn('history', `HISTORY (${history.length})`)}
          {tabBtn('achievements', `UNLOCKED (${achievements.length})`)}
        </div>

        {/* ── STATS TAB ── */}
        {tab === 'stats' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Classic */}
            <div style={{ border: `1px solid ${primaryColor}35`, borderRadius: '8px', padding: '16px', background: 'rgba(0,0,0,0.7)' }}>
              <div style={{ color: primaryColor, fontSize: '0.85rem', letterSpacing: '0.18em', marginBottom: '10px', opacity: 0.8 }}>◈ CLASSIC MODE</div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>BEST SCORE</span>
                <span style={{ color: secondaryColor, fontSize: '1.6rem', textShadow: `0 0 10px ${secondaryColor}` }}>{stored.classicHighScore} CR</span>
              </div>
            </div>

            {/* Daily */}
            <div style={{ border: `1px solid ${secondaryColor}35`, borderRadius: '8px', padding: '16px', background: 'rgba(0,0,0,0.7)' }}>
              <div style={{ color: secondaryColor, fontSize: '0.85rem', letterSpacing: '0.18em', marginBottom: '10px', opacity: 0.8 }}>◆ DAILY CHALLENGE</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>BEST SCORE</span>
                <span style={{ color: primaryColor, fontSize: '1.6rem', textShadow: `0 0 10px ${primaryColor}` }}>{stored.dailyHighScore} CR</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>LAST COMPLETED</span>
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.8rem' }}>{stored.dailyDate || 'NEVER'}</span>
              </div>
            </div>

            {/* General stats grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '10px',
            }}>
              {[
                { label: 'CURRENT STREAK', value: `${stored.winStreak}×`, color: primaryColor },
                { label: 'BEST STREAK', value: `${stored.bestStreak || 0}×`, color: secondaryColor },
                { label: 'TOTAL WINS', value: stored.totalWins || 0, color: '#00ff88' },
                { label: 'TOTAL RUNS', value: stored.totalRuns || 0, color: primaryColor },
                { label: 'WIN RATE', value: stored.totalRuns ? `${Math.round(((stored.totalWins || 0) / stored.totalRuns) * 100)}%` : '—', color: secondaryColor },
                { label: 'TOTAL CREDITS', value: `${stored.totalCredits} CR`, color: primaryColor },
              ].map(({ label, value, color }) => (
                <div key={label} style={{
                  border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: '6px',
                  padding: '12px',
                  background: 'rgba(0,0,0,0.6)',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', marginBottom: '4px' }}>{label}</div>
                  <div style={{ fontSize: '1.4rem', color, textShadow: `0 0 8px ${color}` }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Streak bonus info */}
            {stored.winStreak > 0 && (
              <div style={{
                border: `1px solid ${primaryColor}20`,
                borderRadius: '6px',
                padding: '10px 14px',
                background: `${primaryColor}06`,
                fontSize: '0.7rem',
                color: 'rgba(255,255,255,0.35)',
                textAlign: 'center',
              }}>
                Current streak bonus: <span style={{ color: primaryColor }}>+{Math.round(Math.min(stored.winStreak, 8) * 25)}% credits</span> per win
              </div>
            )}
          </div>
        )}

        {/* ── HISTORY TAB ── */}
        {tab === 'history' && (
          <div>
            {history.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '1rem', letterSpacing: '0.15em', padding: '40px 0' }}>
                NO RUNS RECORDED YET
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {history.map((run, i) => (
                  <div
                    key={i}
                    onClick={() => setSelectedRun(i)}
                    style={{
                      border: `1px solid ${run.won ? primaryColor + '30' : 'rgba(255,34,68,0.2)'}`,
                      borderRadius: '6px',
                      padding: '12px 14px',
                      background: run.won ? `${primaryColor}05` : 'rgba(255,34,68,0.03)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ fontSize: '1.2rem', flexShrink: 0 }}>
                      {run.won ? '✅' : '💀'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '3px' }}>
                        <span style={{ fontSize: '0.65rem', color: run.won ? '#00ff88' : '#ff4444', letterSpacing: '0.12em' }}>
                          {run.won ? 'WIN' : 'FAIL'}
                        </span>
                        <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em' }}>
                          {run.mode.toUpperCase()}
                        </span>
                        <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em' }}>
                          {run.difficulty?.toUpperCase() || 'NORMAL'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)' }}>
                        {run.date} · {run.stagesCleared}/6 stages · {run.creditsEarned} CR
                      </div>
                    </div>
                    <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.2)' }}>▶</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── ACHIEVEMENTS TAB ── */}
        {tab === 'achievements' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px' }}>
            {ALL_ACHIEVEMENTS.map(ach => {
              const unlocked = achievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  style={{
                    border: `1px solid ${unlocked ? primaryColor + '45' : 'rgba(255,255,255,0.06)'}`,
                    borderRadius: '6px',
                    padding: '12px',
                    background: unlocked ? `${primaryColor}07` : 'rgba(0,0,0,0.5)',
                    opacity: unlocked ? 1 : 0.45,
                    display: 'flex',
                    gap: '10px',
                    alignItems: 'flex-start',
                  }}
                >
                  <div style={{ fontSize: '1.4rem', flexShrink: 0, filter: unlocked ? 'none' : 'grayscale(1)' }}>{ach.icon}</div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: unlocked ? primaryColor : 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', marginBottom: '3px' }}>{ach.name}</div>
                    <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.3)', lineHeight: 1.4 }}>{ach.desc}</div>
                  </div>
                  {unlocked && (
                    <div style={{ flexShrink: 0, fontSize: '0.7rem', color: '#00ff88', marginLeft: 'auto' }}>✓</div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Back button */}
        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <button
            onClick={onBack}
            style={{
              background: 'transparent',
              border: `1px solid ${primaryColor}50`,
              borderRadius: '4px',
              padding: '10px 28px',
              color: primaryColor,
              fontSize: '1rem',
              cursor: 'pointer',
              fontFamily: 'VT323, monospace',
              letterSpacing: '0.15em',
            }}
          >
            ← BACK TO MENU
          </button>
        </div>
      </div>

      {/* Run debrief modal */}
      {selectedRun !== null && history[selectedRun] && (
        <RunDebrief
          run={history[selectedRun]}
          onClose={() => setSelectedRun(null)}
          primaryColor={primaryColor}
          secondaryColor={secondaryColor}
        />
      )}
    </div>
  );
}
