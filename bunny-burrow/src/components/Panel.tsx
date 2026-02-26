import type { ReactNode } from 'react';

interface PanelProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  emoji: string;
  color: string;
  children: ReactNode;
}

export default function Panel({ isOpen, onClose, title, emoji, color, children }: PanelProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-md bg-[#fef9e7] z-50 panel-shadow
          transform transition-transform duration-300 ease-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div
          className="p-4 border-b-2"
          style={{ borderColor: color, backgroundColor: `${color}20` }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{emoji}</span>
              <h2 className="text-xl font-bold text-gray-800">{title}</h2>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/50 hover:bg-white flex items-center justify-center text-gray-600 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto h-[calc(100%-80px)]">
          {children}
        </div>
      </div>
    </>
  );
}
