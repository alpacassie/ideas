interface BuildingProps {
  type: 'bank' | 'gym' | 'kitchen' | 'clinic' | 'stock' | 'home';
  x: number;
  y: number;
  isNearby: boolean;
  onClick: () => void;
}

const buildingConfig = {
  bank: {
    name: 'Bank',
    emoji: '🏦',
    color: '#ffd700',
    roofColor: '#daa520',
  },
  gym: {
    name: 'Gym',
    emoji: '💪',
    color: '#ff6b6b',
    roofColor: '#ee5a5a',
  },
  kitchen: {
    name: 'Kitchen',
    emoji: '🍳',
    color: '#98d8c8',
    roofColor: '#7bc8b8',
  },
  clinic: {
    name: 'Clinic',
    emoji: '💊',
    color: '#dda0dd',
    roofColor: '#cc8acc',
  },
  stock: {
    name: 'Exchange',
    emoji: '📈',
    color: '#87ceeb',
    roofColor: '#6bb8db',
  },
  home: {
    name: 'Home',
    emoji: '🏠',
    color: '#ffb6c1',
    roofColor: '#ff9aab',
  },
};

export default function Building({ type, x, y, isNearby, onClick }: BuildingProps) {
  const config = buildingConfig[type];

  return (
    <div
      className={`absolute cursor-pointer transition-all duration-200 ${
        isNearby ? 'building-glow scale-105' : ''
      }`}
      style={{ left: x, top: y }}
      onClick={onClick}
    >
      {/* Building sign */}
      <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <div className="bg-[#fef9e7] px-2 py-0.5 rounded-md border-2 border-[#a0522d] text-xs font-bold text-[#5d4037] shadow-sm">
          {config.name}
        </div>
      </div>

      {/* Building SVG */}
      <svg width="80" height="80" viewBox="0 0 80 80" className="pixel-art">
        {/* Roof */}
        <polygon
          points="40,5 75,30 5,30"
          fill={config.roofColor}
          stroke="#5d4037"
          strokeWidth="2"
        />

        {/* Roof highlight */}
        <polygon
          points="40,5 55,18 25,18"
          fill={config.color}
          opacity="0.5"
        />

        {/* Building body */}
        <rect
          x="10"
          y="30"
          width="60"
          height="45"
          fill={config.color}
          stroke="#5d4037"
          strokeWidth="2"
          rx="2"
        />

        {/* Door */}
        <rect
          x="30"
          y="50"
          width="20"
          height="25"
          fill="#8b4513"
          stroke="#5d4037"
          strokeWidth="2"
          rx="2"
        />

        {/* Door knob */}
        <circle cx="45" cy="62" r="2" fill="#ffd700" />

        {/* Windows */}
        <rect x="15" y="38" width="12" height="10" fill="#87ceeb" stroke="#5d4037" strokeWidth="1" rx="1" />
        <rect x="53" y="38" width="12" height="10" fill="#87ceeb" stroke="#5d4037" strokeWidth="1" rx="1" />

        {/* Window crosses */}
        <line x1="21" y1="38" x2="21" y2="48" stroke="#5d4037" strokeWidth="1" />
        <line x1="15" y1="43" x2="27" y2="43" stroke="#5d4037" strokeWidth="1" />
        <line x1="59" y1="38" x2="59" y2="48" stroke="#5d4037" strokeWidth="1" />
        <line x1="53" y1="43" x2="65" y2="43" stroke="#5d4037" strokeWidth="1" />
      </svg>

      {/* Emoji indicator */}
      <div className="absolute -top-1 -right-1 text-lg floating">
        {config.emoji}
      </div>

      {/* Enter prompt */}
      {isNearby && (
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <div className="bg-white/90 px-2 py-0.5 rounded text-[10px] text-gray-600 animate-pulse">
            Press SPACE to enter
          </div>
        </div>
      )}
    </div>
  );
}
