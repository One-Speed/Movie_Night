
import React, { useState, useRef, useEffect } from 'react';
import { BingoItem, HolidayTheme } from '../types';

interface BingoSquareProps {
  item: BingoItem;
  isMarked: boolean;
  onToggleMark: () => void;
  theme: HolidayTheme;
  isFreeSpace?: boolean;
}

const BingoSquare: React.FC<BingoSquareProps> = ({ 
  item, 
  isMarked, 
  onToggleMark, 
  theme,
  isFreeSpace = false 
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  // Fix: Changed NodeJS.Timeout to any to resolve "Cannot find namespace 'NodeJS'" error in browser-based TypeScript environments
  const pressTimer = useRef<any>(null);
  const isLongPress = useRef(false);

  const handleStart = () => {
    isLongPress.current = false;
    pressTimer.current = setTimeout(() => {
      isLongPress.current = true;
      setIsFlipped(true);
    }, 500); // 500ms for long press
  };

  const handleEnd = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }

    if (!isLongPress.current) {
      onToggleMark();
    } else {
      // It was a flip, we keep it flipped while held or just flip it back on release?
      // "Hold down... reveal...". Usually release flips it back or toggles.
      // Let's make it toggle on release of long press for better UX.
      setIsFlipped(false);
    }
  };

  // Prevent context menu on mobile long press
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div 
      className="relative w-full h-24 sm:h-32 md:h-40 perspective-1000 cursor-pointer select-none"
      onMouseDown={handleStart}
      onMouseUp={handleEnd}
      onMouseLeave={() => {
        if (pressTimer.current) clearTimeout(pressTimer.current);
        setIsFlipped(false);
      }}
      onTouchStart={handleStart}
      onTouchEnd={handleEnd}
      onContextMenu={handleContextMenu}
    >
      <div className={`relative w-full h-full transition-transform duration-500 preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
        
        {/* Front Side */}
        <div className={`absolute inset-0 backface-hidden flex flex-col items-center justify-center p-2 border-2 border-gray-300 rounded-lg shadow-sm bg-white hover:bg-gray-50 transition-colors ${isMarked ? 'bg-red-50' : ''}`}>
          {isMarked && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
               <svg className="w-4/5 h-4/5 text-red-600 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
               </svg>
            </div>
          )}
          <span className={`text-center font-bold text-xs sm:text-sm md:text-base leading-tight break-words ${isMarked ? 'text-red-800' : 'text-gray-800'}`}>
            {isFreeSpace ? "FREE SPACE" : item.word}
          </span>
          {isFreeSpace && <span className="text-[10px] mt-1 opacity-60">Enjoy the show!</span>}
        </div>

        {/* Back Side (Definition) */}
        <div className={`absolute inset-0 backface-hidden rotate-y-180 flex flex-col items-center justify-center p-3 border-2 border-gray-400 rounded-lg shadow-md ${theme.primary} text-white`}>
          <p className="text-center text-[10px] sm:text-xs leading-tight">
            {isFreeSpace ? "The center square is free for everyone!" : item.definition}
          </p>
        </div>
        
      </div>
    </div>
  );
};

export default BingoSquare;
