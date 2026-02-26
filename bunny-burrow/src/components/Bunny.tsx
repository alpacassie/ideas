interface BunnyProps {
  x: number;
  y: number;
  direction: 'up' | 'down' | 'left' | 'right';
  isMoving: boolean;
}

export default function Bunny({ x, y, direction, isMoving }: BunnyProps) {
  const rotation = {
    up: 0,
    down: 180,
    left: 270,
    right: 90,
  };

  return (
    <div
      className={`absolute transition-all duration-75 ${isMoving ? 'bunny-walking' : ''}`}
      style={{
        left: x,
        top: y,
        transform: `rotate(${rotation[direction]}deg)`,
        transformOrigin: 'center center',
      }}
    >
      <svg width="32" height="32" viewBox="0 0 32 32" className="pixel-art">
        {/* Shadow */}
        <ellipse cx="16" cy="30" rx="10" ry="3" fill="rgba(0,0,0,0.15)" />

        {/* Body */}
        <ellipse cx="16" cy="20" rx="10" ry="8" fill="#fff5f5" stroke="#ffb6c1" strokeWidth="1" />

        {/* Head */}
        <circle cx="16" cy="12" r="8" fill="#fff5f5" stroke="#ffb6c1" strokeWidth="1" />

        {/* Left ear */}
        <ellipse cx="11" cy="3" rx="3" ry="6" fill="#fff5f5" stroke="#ffb6c1" strokeWidth="1" />
        <ellipse cx="11" cy="3" rx="1.5" ry="4" fill="#ffb6c1" />

        {/* Right ear */}
        <ellipse cx="21" cy="3" rx="3" ry="6" fill="#fff5f5" stroke="#ffb6c1" strokeWidth="1" />
        <ellipse cx="21" cy="3" rx="1.5" ry="4" fill="#ffb6c1" />

        {/* Eyes */}
        <circle cx="13" cy="11" r="2" fill="#4a4a4a" />
        <circle cx="19" cy="11" r="2" fill="#4a4a4a" />
        <circle cx="13.5" cy="10.5" r="0.8" fill="white" />
        <circle cx="19.5" cy="10.5" r="0.8" fill="white" />

        {/* Nose */}
        <ellipse cx="16" cy="14" rx="1.5" ry="1" fill="#ffb6c1" />

        {/* Cheeks */}
        <circle cx="10" cy="13" r="2" fill="#ffccd5" opacity="0.6" />
        <circle cx="22" cy="13" r="2" fill="#ffccd5" opacity="0.6" />

        {/* Tiny tail (visible when facing up) */}
        <circle cx="16" cy="27" r="3" fill="#fff5f5" stroke="#ffb6c1" strokeWidth="1" />
      </svg>
    </div>
  );
}
