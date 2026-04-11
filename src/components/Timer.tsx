interface Props {
  timeLeft: number;
  primaryColor: string;
  running: boolean;
  totalTime?: number;
}

export default function Timer({ timeLeft, primaryColor, running, totalTime = 90 }: Props) {
  const pct = Math.max(0, Math.min(1, timeLeft / totalTime));
  const urgent = timeLeft <= 20;
  const warning = timeLeft <= 40;
  const color = urgent ? '#ff2244' : warning ? '#ffaa00' : primaryColor;

  const mm = Math.floor(timeLeft / 60);
  const ss = timeLeft % 60;
  const formatted = `${mm}:${String(ss).padStart(2, '0')}`;

  return (
    <div style={{ textAlign: 'center', minWidth: '80px' }}>
      <div style={{
        fontSize: '0.55rem',
        color,
        letterSpacing: '0.25em',
        opacity: 0.6,
        marginBottom: '2px',
      }}>
        TIME
      </div>
      <div style={{
        fontFamily: 'VT323, monospace',
        fontSize: '2rem',
        color,
        textShadow: urgent ? `0 0 20px ${color}, 0 0 40px ${color}60` : `0 0 10px ${color}50`,
        lineHeight: 1,
        animation: urgent && running ? 'timerPulse 0.5s infinite alternate' : 'none',
      }}>
        {formatted}
      </div>
      {/* Progress bar */}
      <div style={{
        width: '80px',
        height: '3px',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '2px',
        marginTop: '4px',
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct * 100}%`,
          height: '100%',
          background: color,
          boxShadow: `0 0 6px ${color}`,
          borderRadius: '2px',
          transition: 'width 0.9s linear, background 0.3s ease',
        }} />
      </div>
      <style>{`
        @keyframes timerPulse {
          0% { opacity: 1; }
          100% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
