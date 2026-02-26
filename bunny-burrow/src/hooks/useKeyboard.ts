import { useEffect, useState, useCallback } from 'react';

interface Keys {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

export function useKeyboard() {
  const [keys, setKeys] = useState<Keys>({
    up: false,
    down: false,
    left: false,
    right: false,
  });

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (['w', 'arrowup'].includes(key)) {
      setKeys((k) => ({ ...k, up: true }));
    } else if (['s', 'arrowdown'].includes(key)) {
      setKeys((k) => ({ ...k, down: true }));
    } else if (['a', 'arrowleft'].includes(key)) {
      setKeys((k) => ({ ...k, left: true }));
    } else if (['d', 'arrowright'].includes(key)) {
      setKeys((k) => ({ ...k, right: true }));
    }
  }, []);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (['w', 'arrowup'].includes(key)) {
      setKeys((k) => ({ ...k, up: false }));
    } else if (['s', 'arrowdown'].includes(key)) {
      setKeys((k) => ({ ...k, down: false }));
    } else if (['a', 'arrowleft'].includes(key)) {
      setKeys((k) => ({ ...k, left: false }));
    } else if (['d', 'arrowright'].includes(key)) {
      setKeys((k) => ({ ...k, right: false }));
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  return keys;
}
