import { StoredData, ThemeId, OPERATIVE_CLASSES, DIFFICULTY_CONFIGS, DifficultyMode, OperativeClassId } from '../types';
import { THEMES, THEME_LIST } from '../themes';
import { updateData, unlockTheme, addBypassToken } from '../storage';

interface Props {
  stored: StoredData;
  onStoredChange: (d: StoredData) => void;
  onBack: () => void;
  primaryColor: string;
  secondaryColor: string;
}

export default function VaultShop({ stored, onStoredChange, onBack, primaryColor, secondaryColor }: Props) {
  const handleBuy = (themeId: ThemeId) => {
    const theme = THEMES[themeId];
    if (stored.totalCredits < theme.cost) return;
    const updated = unlockTheme(themeId);
    const final = updateData({ ...updated, totalCredits: updated.totalCredits - theme.cost });
    onStoredChange(final);
  };

  const handleBuyBypass = () => {
    if (stored.totalCredits < 75) return;
    const updated = addBypassToken();
    onStoredChange(updated);
  };

  const handleSetOperative = (cls: OperativeClassId) => {
    const updated = updateData({ operativeClass: cls });
    onStoredChange(updated);
  };

  const handleSetDifficulty = (diff: DifficultyMode) => {
    const updated = updateData({ difficultyMode: diff });
    onStoredChange(updated);
  };

  const handleActivate = (themeId: ThemeId) => {
    const updated = updateData({ activeTheme: themeId });
    onStoredChange(updated);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#000',
        padding: '20px',
        fontFamily: 'VT323, monospace',
        overflowY: 'auto',
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{ fontSize: '0.8rem', color: secondaryColor, letterSpacing: '0.3em', opacity: 0.7 }}>
          UNDERGROUND MARKET
        </div>
        <div style={{ fontSize: '2.5rem', color: primaryColor, textShadow: `0 0 20px ${primaryColor}`, letterSpacing: '0.1em' }}>
          VAULT SHOP
        </div>
        <div style={{ fontSize: '1rem', color: '#aaa', marginTop: '4px' }}>
          CREDITS AVAILABLE:{' '}
          <span style={{ color: secondaryColor, textShadow: `0 0 8px ${secondaryColor}` }}>
            {stored.totalCredits} CR
          </span>
        </div>
      </div>

      {/* Theme grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '16px',
          maxWidth: '900px',
          margin: '0 auto 24px',
        }}
      >
        {THEME_LIST.map(theme => {
          const owned = stored.unlockedThemes.includes(theme.id);
          const active = stored.activeTheme === theme.id;
          const canBuy = !owned && stored.totalCredits >= theme.cost;

          return (
            <div
              key={theme.id}
              style={{
                border: `2px solid ${active ? theme.primary : owned ? `${theme.primary}60` : 'rgba(255,255,255,0.1)'}`,
                borderRadius: '8px',
                padding: '16px',
                background: active
                  ? `linear-gradient(135deg, ${theme.primary}10, ${theme.secondary}08)`
                  : 'rgba(0,0,0,0.7)',
                boxShadow: active ? `0 0 20px ${theme.primary}40` : 'none',
                transition: 'all 0.3s ease',
              }}
            >
              {/* Theme preview */}
              <div
                style={{
                  height: '60px',
                  borderRadius: '4px',
                  background: theme.bg,
                  border: `1px solid ${theme.primary}40`,
                  marginBottom: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div style={{ width: '20px', height: '20px', border: `2px solid ${theme.lockColor}`, borderRadius: '3px', boxShadow: `0 0 8px ${theme.lockColor}` }} />
                <div style={{ width: '30px', height: '4px', background: theme.primary, boxShadow: `0 0 6px ${theme.primary}`, borderRadius: '2px' }} />
                <div style={{ width: '20px', height: '20px', border: `2px solid ${theme.lockColor}40`, borderRadius: '3px' }} />
                {/* Scanline preview */}
                <div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.4) 3px, rgba(0,0,0,0.4) 4px)',
                  opacity: theme.scanlineOpacity * 8,
                }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <div style={{ fontSize: '1.1rem', color: theme.primary, textShadow: `0 0 8px ${theme.primary}` }}>
                    {theme.name.toUpperCase()}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.3, maxWidth: '160px' }}>
                    {theme.description}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  {theme.cost === 0 ? (
                    <div style={{ color: theme.primary, fontSize: '0.85rem' }}>FREE</div>
                  ) : (
                    <div style={{ color: secondaryColor, fontSize: '0.85rem' }}>{theme.cost} CR</div>
                  )}
                </div>
              </div>

              {/* Action button */}
              {active ? (
                <div style={{ textAlign: 'center', color: theme.primary, fontSize: '0.9rem', padding: '6px', border: `1px solid ${theme.primary}40`, borderRadius: '4px' }}>
                  ✓ ACTIVE
                </div>
              ) : owned ? (
                <button
                  onClick={() => handleActivate(theme.id)}
                  style={{
                    width: '100%',
                    background: `${theme.primary}15`,
                    border: `1px solid ${theme.primary}60`,
                    borderRadius: '4px',
                    padding: '6px',
                    color: theme.primary,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    fontFamily: 'VT323, monospace',
                    letterSpacing: '0.1em',
                  }}
                >
                  ACTIVATE
                </button>
              ) : (
                <button
                  onClick={() => handleBuy(theme.id)}
                  disabled={!canBuy}
                  style={{
                    width: '100%',
                    background: canBuy ? `${secondaryColor}15` : 'transparent',
                    border: `1px solid ${canBuy ? secondaryColor : 'rgba(255,255,255,0.15)'}`,
                    borderRadius: '4px',
                    padding: '6px',
                    color: canBuy ? secondaryColor : 'rgba(255,255,255,0.3)',
                    fontSize: '0.9rem',
                    cursor: canBuy ? 'pointer' : 'not-allowed',
                    fontFamily: 'VT323, monospace',
                    letterSpacing: '0.1em',
                  }}
                >
                  {canBuy ? `BUY — ${theme.cost} CR` : `LOCKED — ${theme.cost} CR`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Operative Class ── */}
      <div style={{ maxWidth: '900px', margin: '0 auto 24px' }}>
        <div style={{ fontSize: '0.7rem', color: secondaryColor, letterSpacing: '0.35em', marginBottom: '12px', textAlign: 'center' }}>
          OPERATIVE CLASS
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          {(Object.values(OPERATIVE_CLASSES)).map(op => {
            const active = (stored.operativeClass || 'hacker') === op.id;
            return (
              <div
                key={op.id}
                style={{
                  border: `1px solid ${active ? primaryColor : 'rgba(255,255,255,0.12)'}`,
                  borderRadius: '6px',
                  padding: '14px',
                  background: active ? `${primaryColor}0e` : 'rgba(0,0,0,0.5)',
                  boxShadow: active ? `0 0 14px ${primaryColor}25` : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => handleSetOperative(op.id as OperativeClassId)}
              >
                <div style={{ fontSize: '1.5rem', marginBottom: '6px' }}>{op.icon}</div>
                <div style={{ fontSize: '0.9rem', color: active ? primaryColor : '#ccc', letterSpacing: '0.1em', marginBottom: '4px' }}>{op.name}</div>
                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.4, marginBottom: '6px' }}>{op.desc}</div>
                <div style={{ fontSize: '0.65rem', color: secondaryColor, letterSpacing: '0.08em' }}>PERK: {op.perk}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Difficulty ── */}
      <div style={{ maxWidth: '900px', margin: '0 auto 24px' }}>
        <div style={{ fontSize: '0.7rem', color: secondaryColor, letterSpacing: '0.35em', marginBottom: '12px', textAlign: 'center' }}>
          DIFFICULTY
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
          {(['easy', 'normal', 'hard'] as DifficultyMode[]).map(diff => {
            const cfg = DIFFICULTY_CONFIGS[diff];
            const active = (stored.difficultyMode || 'normal') === diff;
            const diffColor = diff === 'easy' ? '#00ff88' : diff === 'normal' ? primaryColor : '#ff2244';
            return (
              <div
                key={diff}
                style={{
                  border: `1px solid ${active ? diffColor : 'rgba(255,255,255,0.12)'}`,
                  borderRadius: '6px',
                  padding: '14px',
                  background: active ? `${diffColor}0e` : 'rgba(0,0,0,0.5)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'center',
                }}
                onClick={() => handleSetDifficulty(diff)}
              >
                <div style={{ fontSize: '0.9rem', color: active ? diffColor : '#ccc', letterSpacing: '0.15em', marginBottom: '6px' }}>{cfg.label}</div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5 }}>{cfg.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Bypass Tokens ── */}
      <div style={{ maxWidth: '900px', margin: '0 auto 24px', textAlign: 'center' }}>
        <div style={{ fontSize: '0.7rem', color: secondaryColor, letterSpacing: '0.35em', marginBottom: '12px' }}>
          BYPASS TOKENS
        </div>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '16px',
          border: '1px solid rgba(255,170,0,0.3)', borderRadius: '8px',
          padding: '16px 24px', background: 'rgba(255,170,0,0.05)',
        }}>
          <div>
            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>OWNED</div>
            <div style={{ fontSize: '2rem', color: '#ffaa00', lineHeight: 1 }}>{stored.bypassTokens || 0}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', marginBottom: '4px', letterSpacing: '0.08em' }}>Skip any puzzle during a run</div>
            <button
              onClick={handleBuyBypass}
              disabled={stored.totalCredits < 75}
              style={{
                background: stored.totalCredits >= 75 ? 'rgba(255,170,0,0.15)' : 'transparent',
                border: `1px solid ${stored.totalCredits >= 75 ? '#ffaa00' : 'rgba(255,255,255,0.15)'}`,
                borderRadius: '4px', padding: '6px 16px',
                color: stored.totalCredits >= 75 ? '#ffaa00' : 'rgba(255,255,255,0.3)',
                fontSize: '0.85rem', cursor: stored.totalCredits >= 75 ? 'pointer' : 'not-allowed',
                fontFamily: 'VT323, monospace', letterSpacing: '0.1em',
              }}
            >
              🔧 BUY — 75 CR
            </button>
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <button
          onClick={onBack}
          style={{
            background: 'transparent',
            border: `1px solid ${primaryColor}60`,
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
  );
}
