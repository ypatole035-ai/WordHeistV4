import { useState } from 'react';

interface Props {
  onBack: () => void;
  primaryColor: string;
  secondaryColor: string;
}

export default function HowToPlay({ onBack, primaryColor, secondaryColor }: Props) {
  const [tab, setTab] = useState<'rules' | 'puzzles' | 'classes'>('rules');

  const rules = [
    { icon: '🔒', title: 'CRACK 6 LOCKS', desc: 'Solve 6 word puzzles in sequence to open the vault. Each correct answer clears one lock.' },
    { icon: '⏱', title: 'BEAT THE CLOCK', desc: 'Timer counts down. Every wrong answer deducts seconds and raises the security level.' },
    { icon: '🚨', title: 'SECURITY LEVELS', desc: '3 wrong answers = LOCKDOWN. Instant game over. The Ghost class gets one free strike.' },
    { icon: '💡', title: 'HINTS', desc: 'Limited hints per run reveal one random letter. Unused hints earn bonus credits on win.' },
    { icon: '🔧', title: 'BYPASS TOKENS', desc: 'Purchasable in the shop. Skip any puzzle with zero time penalty. Use wisely.' },
    { icon: '💰', title: 'EARN CREDITS', desc: 'Win = credits based on time left, hints unused, streak multiplier, and difficulty modifier.' },
    { icon: '🗓', title: 'DAILY CHALLENGE', desc: 'Fixed seed puzzle set per day. Separate leaderboard. One attempt only.' },
    { icon: '📈', title: 'DIFFICULTY', desc: 'Easy (120s/−5s/3 hints), Normal (90s/−8s/2 hints), Hard (60s/−12s/1 hint). Credits scale accordingly.' },
  ];

  const puzzleTypes = [
    { type: 'ANAGRAM', icon: '🔤', desc: 'Unscramble the letters into a word.', ex: 'UNSCRAMBLE: T A R G E T → TARGET' },
    { type: 'CAESAR CIPHER', icon: '🔢', desc: 'Decode by shifting each letter back by N.', ex: 'DECODE (shift -3): VKDGRZ → SHADOW' },
    { type: 'HIDDEN WORD', icon: '🔍', desc: 'A capitalised word is hidden inside a sentence.', ex: '"The CRACKed safe was open." → CRACK' },
    { type: 'RIDDLE', icon: '💭', desc: 'A description or riddle — solve for the word it defines.', ex: '"I have hands but no arms..." → CLOCK' },
    { type: 'MISSING VOWELS', icon: '📝', desc: 'Fill in the vowels to complete the word.', ex: 'F _ R _ W _ L L → FIREWALL' },
    { type: 'ODD ONE OUT', icon: '🎯', desc: 'Four words — one doesn\'t belong. Type the odd one.', ex: 'VAULT · SAFE · LOCK · RIVER → RIVER' },
    { type: 'ACRONYM', icon: '🔠', desc: 'Decode what the missing word in an acronym stands for.', ex: 'S.A.F.E = Secure Asset _____ Encryption → FIELD' },
  ];

  const classes = [
    { icon: '💻', name: 'HACKER', perk: '+1 extra hint per run', detail: 'Best for players who prefer safety nets over risk. Extra hint can be the difference between cracking a hard lock or taking a time penalty.' },
    { icon: '💪', name: 'MUSCLE', perk: 'Time penalty reduced by 3s', detail: 'Aggressive players who type fast and guess often. -3s per penalty means you can afford to try more answers without losing as much time.' },
    { icon: '👻', name: 'GHOST', perk: 'First wrong answer never raises security', detail: 'Protects against the dreaded early lockdown. One free mistake means you can experiment on stage 1 without consequence.' },
  ];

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
        letterSpacing: '0.1em',
        transition: 'all 0.15s ease',
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#000', padding: '20px', fontFamily: 'VT323, monospace', overflowY: 'auto' }}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '0.7rem', color: secondaryColor, letterSpacing: '0.3em', opacity: 0.7 }}>OPERATIVE BRIEFING</div>
          <div style={{ fontSize: '2.2rem', color: primaryColor, textShadow: `0 0 20px ${primaryColor}`, letterSpacing: '0.1em' }}>HOW TO PLAY</div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
          {tabBtn('rules', 'RULES')}
          {tabBtn('puzzles', 'PUZZLE TYPES')}
          {tabBtn('classes', 'OPERATIVE CLASSES')}
        </div>

        {tab === 'rules' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '10px', marginBottom: '20px' }}>
              {rules.map((r, i) => (
                <div key={i} style={{ background: 'rgba(0,0,0,0.6)', border: `1px solid ${primaryColor}25`, borderRadius: '6px', padding: '12px' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <div style={{ fontSize: '1.4rem' }}>{r.icon}</div>
                    <div>
                      <div style={{ color: primaryColor, fontSize: '0.9rem', letterSpacing: '0.1em', marginBottom: '3px' }}>{r.title}</div>
                      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.72rem', lineHeight: 1.5 }}>{r.desc}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ border: `1px solid ${secondaryColor}30`, borderRadius: '6px', padding: '14px', background: 'rgba(0,0,0,0.6)' }}>
              <div style={{ color: secondaryColor, fontSize: '0.9rem', letterSpacing: '0.15em', marginBottom: '8px' }}>CREDITS FORMULA</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.72rem', lineHeight: 1.9 }}>
                Base 50 CR per win<br/>
                + 1 CR per second remaining<br/>
                + 25 CR per unused hint<br/>
                × Streak multiplier (1 + streak × 0.25, capped at 3×)<br/>
                × Difficulty modifier (Easy 0.7× · Normal 1× · Hard 1.5×)
              </div>
            </div>
          </>
        )}

        {tab === 'puzzles' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {puzzleTypes.map((p, i) => (
              <div key={i} style={{ border: `1px solid ${primaryColor}25`, borderRadius: '6px', padding: '14px', background: 'rgba(0,0,0,0.6)', display: 'flex', gap: '12px' }}>
                <div style={{ fontSize: '1.5rem', flexShrink: 0, width: '32px', textAlign: 'center' }}>{p.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ color: primaryColor, fontSize: '0.85rem', letterSpacing: '0.12em', marginBottom: '3px' }}>{p.type}</div>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.72rem', lineHeight: 1.4, marginBottom: '6px' }}>{p.desc}</div>
                  <div style={{ color: secondaryColor, fontSize: '0.7rem', fontFamily: 'Courier New, monospace', opacity: 0.8 }}>{p.ex}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'classes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {classes.map((c, i) => (
              <div key={i} style={{ border: `1px solid ${primaryColor}30`, borderRadius: '8px', padding: '16px', background: 'rgba(0,0,0,0.6)', display: 'flex', gap: '14px' }}>
                <div style={{ fontSize: '2rem', flexShrink: 0 }}>{c.icon}</div>
                <div>
                  <div style={{ color: primaryColor, fontSize: '1rem', letterSpacing: '0.12em', marginBottom: '4px' }}>{c.name}</div>
                  <div style={{ color: secondaryColor, fontSize: '0.72rem', letterSpacing: '0.08em', marginBottom: '8px' }}>PERK: {c.perk}</div>
                  <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.72rem', lineHeight: 1.5 }}>{c.detail}</div>
                </div>
              </div>
            ))}
          </div>
        )}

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
    </div>
  );
}
