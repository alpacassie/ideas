import { useState, useEffect, useCallback } from 'react';
import { useKeyboard } from '../hooks/useKeyboard';
import Bunny from './Bunny';
import Building from './Building';
import Panel from './Panel';
import BankPanel from './panels/BankPanel';
import GymPanel from './panels/GymPanel';
import KitchenPanel from './panels/KitchenPanel';
import ClinicPanel from './panels/ClinicPanel';
import HomePanel from './panels/HomePanel';
import StockPanel from './panels/StockPanel';

const TILE_SIZE = 32;
const BUNNY_SPEED = 4;
const MAP_WIDTH = 800;
const MAP_HEIGHT = 600;

interface BuildingData {
  id: string;
  type: 'bank' | 'gym' | 'kitchen' | 'clinic' | 'stock' | 'home';
  x: number;
  y: number;
  width: number;
  height: number;
}

const buildings: BuildingData[] = [
  { id: 'home', type: 'home', x: 360, y: 80, width: 80, height: 80 },
  { id: 'bank', type: 'bank', x: 100, y: 150, width: 80, height: 80 },
  { id: 'gym', type: 'gym', x: 600, y: 150, width: 80, height: 80 },
  { id: 'kitchen', type: 'kitchen', x: 180, y: 350, width: 80, height: 80 },
  { id: 'clinic', type: 'clinic', x: 520, y: 350, width: 80, height: 80 },
  { id: 'stock', type: 'stock', x: 360, y: 450, width: 80, height: 80 },
];

const panelConfig = {
  bank: { title: 'Bank', emoji: '🏦', color: '#ffd700', Component: BankPanel },
  gym: { title: 'Gym', emoji: '💪', color: '#ff6b6b', Component: GymPanel },
  kitchen: { title: 'Kitchen', emoji: '🍳', color: '#98d8c8', Component: KitchenPanel },
  clinic: { title: 'Clinic', emoji: '💊', color: '#dda0dd', Component: ClinicPanel },
  home: { title: 'Home', emoji: '🏠', color: '#ffb6c1', Component: HomePanel },
  stock: { title: 'Exchange', emoji: '📈', color: '#87ceeb', Component: StockPanel },
};

// Decorations
const trees = [
  { x: 50, y: 50 }, { x: 720, y: 50 }, { x: 50, y: 520 }, { x: 720, y: 520 },
  { x: 280, y: 250 }, { x: 500, y: 250 }, { x: 150, y: 480 }, { x: 620, y: 480 },
];

const flowers = [
  { x: 120, y: 100, color: '#ffb6c1' }, { x: 680, y: 100, color: '#dda0dd' },
  { x: 100, y: 300, color: '#ffd700' }, { x: 700, y: 300, color: '#98d8c8' },
  { x: 250, y: 500, color: '#87ceeb' }, { x: 550, y: 500, color: '#ffb6c1' },
  { x: 400, y: 200, color: '#dda0dd' }, { x: 350, y: 380, color: '#ffd700' },
];

export default function Town() {
  const [bunnyPos, setBunnyPos] = useState({ x: 400, y: 300 });
  const [direction, setDirection] = useState<'up' | 'down' | 'left' | 'right'>('down');
  const [isMoving, setIsMoving] = useState(false);
  const [nearbyBuilding, setNearbyBuilding] = useState<string | null>(null);
  const [openPanel, setOpenPanel] = useState<string | null>(null);
  const keys = useKeyboard();

  // Movement
  useEffect(() => {
    if (openPanel) return;

    let animationId: number;
    const move = () => {
      let dx = 0;
      let dy = 0;

      if (keys.up) { dy = -BUNNY_SPEED; setDirection('up'); }
      if (keys.down) { dy = BUNNY_SPEED; setDirection('down'); }
      if (keys.left) { dx = -BUNNY_SPEED; setDirection('left'); }
      if (keys.right) { dx = BUNNY_SPEED; setDirection('right'); }

      setIsMoving(dx !== 0 || dy !== 0);

      if (dx !== 0 || dy !== 0) {
        setBunnyPos((prev) => {
          let newX = prev.x + dx;
          let newY = prev.y + dy;

          // Boundary checks
          newX = Math.max(16, Math.min(MAP_WIDTH - 48, newX));
          newY = Math.max(16, Math.min(MAP_HEIGHT - 48, newY));

          // Building collision (can't walk through buildings)
          for (const b of buildings) {
            const bLeft = b.x + 10;
            const bRight = b.x + b.width - 10;
            const bTop = b.y + 30;
            const bBottom = b.y + b.height;

            const bunnyLeft = newX;
            const bunnyRight = newX + 32;
            const bunnyTop = newY + 16;
            const bunnyBottom = newY + 32;

            if (bunnyRight > bLeft && bunnyLeft < bRight && bunnyBottom > bTop && bunnyTop < bBottom) {
              // Collision - don't move
              return prev;
            }
          }

          return { x: newX, y: newY };
        });
      }

      animationId = requestAnimationFrame(move);
    };

    animationId = requestAnimationFrame(move);
    return () => cancelAnimationFrame(animationId);
  }, [keys, openPanel]);

  // Check nearby buildings
  useEffect(() => {
    const bunnyCenter = { x: bunnyPos.x + 16, y: bunnyPos.y + 16 };

    for (const b of buildings) {
      const bCenter = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      const dist = Math.sqrt((bunnyCenter.x - bCenter.x) ** 2 + (bunnyCenter.y - bCenter.y) ** 2);

      if (dist < 70) {
        setNearbyBuilding(b.id);
        return;
      }
    }
    setNearbyBuilding(null);
  }, [bunnyPos]);

  // Space to enter building
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && nearbyBuilding && !openPanel) {
        setOpenPanel(nearbyBuilding);
      }
      if (e.code === 'Escape' && openPanel) {
        setOpenPanel(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nearbyBuilding, openPanel]);

  const handleBuildingClick = useCallback((id: string) => {
    setOpenPanel(id);
  }, []);

  const currentPanel = openPanel ? panelConfig[openPanel as keyof typeof panelConfig] : null;

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-[#b8d4e8] to-[#98d8c8]">
      {/* Game Container */}
      <div
        className="relative overflow-hidden rounded-2xl shadow-2xl"
        style={{ width: MAP_WIDTH, height: MAP_HEIGHT }}
      >
        {/* Grass Background */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              linear-gradient(135deg, #90c978 25%, transparent 25%),
              linear-gradient(225deg, #90c978 25%, transparent 25%),
              linear-gradient(45deg, #90c978 25%, transparent 25%),
              linear-gradient(315deg, #90c978 25%, #7ab562 25%)
            `,
            backgroundSize: `${TILE_SIZE}px ${TILE_SIZE}px`,
            backgroundPosition: `0 0, ${TILE_SIZE / 2}px 0, ${TILE_SIZE / 2}px -${TILE_SIZE / 2}px, 0px ${TILE_SIZE / 2}px`,
          }}
        />

        {/* Paths */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {/* Main horizontal path */}
          <rect x="0" y="270" width="800" height="60" fill="#d4b896" />
          <rect x="0" y="275" width="800" height="50" fill="#e8d4b8" />

          {/* Main vertical path */}
          <rect x="370" y="0" width="60" height="600" fill="#d4b896" />
          <rect x="375" y="0" width="50" height="600" fill="#e8d4b8" />

          {/* Path to buildings */}
          <rect x="140" y="220" width="50" height="60" fill="#e8d4b8" />
          <rect x="610" y="220" width="50" height="60" fill="#e8d4b8" />
          <rect x="200" y="330" width="180" height="50" fill="#e8d4b8" />
          <rect x="420" y="330" width="120" height="50" fill="#e8d4b8" />
        </svg>

        {/* Trees */}
        {trees.map((tree, i) => (
          <div
            key={i}
            className="absolute floating"
            style={{ left: tree.x, top: tree.y, animationDelay: `${i * 0.5}s` }}
          >
            <svg width="40" height="50" viewBox="0 0 40 50">
              <ellipse cx="20" cy="48" rx="8" ry="3" fill="rgba(0,0,0,0.1)" />
              <rect x="17" y="35" width="6" height="15" fill="#8b4513" />
              <circle cx="20" cy="20" r="18" fill="#228b22" />
              <circle cx="12" cy="25" r="10" fill="#2e8b2e" />
              <circle cx="28" cy="25" r="10" fill="#2e8b2e" />
              <circle cx="20" cy="15" r="12" fill="#32cd32" />
            </svg>
          </div>
        ))}

        {/* Flowers */}
        {flowers.map((flower, i) => (
          <div
            key={i}
            className="absolute"
            style={{ left: flower.x, top: flower.y }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16">
              <circle cx="8" cy="4" r="3" fill={flower.color} />
              <circle cx="4" cy="8" r="3" fill={flower.color} />
              <circle cx="12" cy="8" r="3" fill={flower.color} />
              <circle cx="8" cy="12" r="3" fill={flower.color} />
              <circle cx="8" cy="8" r="2" fill="#ffd700" />
            </svg>
          </div>
        ))}

        {/* Buildings */}
        {buildings.map((b) => (
          <Building
            key={b.id}
            type={b.type}
            x={b.x}
            y={b.y}
            isNearby={nearbyBuilding === b.id}
            onClick={() => handleBuildingClick(b.id)}
          />
        ))}

        {/* Bunny */}
        <Bunny x={bunnyPos.x} y={bunnyPos.y} direction={direction} isMoving={isMoving} />

        {/* Title */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2">
          <div className="bg-white/80 backdrop-blur-sm px-4 py-1.5 rounded-full border-2 border-[#d4b896] shadow-lg">
            <span className="text-lg font-bold text-gray-700">🐰 Bunny Burrow</span>
          </div>
        </div>

        {/* Controls hint */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
          <div className="bg-white/70 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-gray-500">
            WASD or Arrow Keys to move • Space to enter
          </div>
        </div>
      </div>

      {/* Panel */}
      {currentPanel && (
        <Panel
          isOpen={!!openPanel}
          onClose={() => setOpenPanel(null)}
          title={currentPanel.title}
          emoji={currentPanel.emoji}
          color={currentPanel.color}
        >
          <currentPanel.Component />
        </Panel>
      )}
    </div>
  );
}
