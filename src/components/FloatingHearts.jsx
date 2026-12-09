import './FloatingHearts.css';

const HEARTS = [
  { id: 1, left: '6%', size: 14, duration: 15, delay: -2, opacity: 0.28 },
  { id: 2, left: '16%', size: 20, duration: 19, delay: -7, opacity: 0.22 },
  { id: 3, left: '28%', size: 12, duration: 13, delay: -4, opacity: 0.26 },
  { id: 4, left: '42%', size: 16, duration: 17, delay: -11, opacity: 0.2 },
  { id: 5, left: '56%', size: 22, duration: 21, delay: -6, opacity: 0.24 },
  { id: 6, left: '68%', size: 14, duration: 14, delay: -9, opacity: 0.3 },
  { id: 7, left: '80%', size: 18, duration: 18, delay: -3, opacity: 0.22 },
  { id: 8, left: '91%', size: 13, duration: 16, delay: -12, opacity: 0.27 },
  { id: 9, left: '35%', size: 11, duration: 16, delay: -14, opacity: 0.2 },
  { id: 10, left: '74%', size: 15, duration: 20, delay: -1, opacity: 0.22 },
];

export function FloatingHearts({ intensity = 'soft' }) {
  return (
    <div
      className={`floating-hearts floating-hearts--${intensity}`}
      aria-hidden="true"
    >
      {HEARTS.map((heart) => (
        <span
          key={heart.id}
          className="floating-heart"
          style={{
            left: heart.left,
            width: `${heart.size}px`,
            height: `${heart.size}px`,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
            '--heart-opacity': heart.opacity,
          }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </span>
      ))}
    </div>
  );
}
