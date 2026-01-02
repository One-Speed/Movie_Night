
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { BingoItem, SquareState, GameStatus, HolidayTheme } from './types';
import { getClosestHolidayTheme } from './utils/holidayHelper';
import BingoSquare from './components/BingoSquare';
import WordBankManager from './components/WordBankManager';

const GRID_SIZE = 5;
const LOCAL_STORAGE_KEY = 'movie_bingo_word_bank';

const DEFAULT_TROPES: BingoItem[] = [
  { id: 't1', word: 'Wilhelm Scream', definition: 'The iconic high-pitched scream used in blockbusters since 1951.' },
  { id: 't2', word: 'Product Placement', definition: 'A brand logo perfectly positioned to catch your eye.' },
  { id: 't3', word: 'Jump Scare', definition: 'A sudden loud noise meant to make the audience jump.' },
  { id: 't4', word: 'Mirror Scare', definition: 'Character closes a mirror cabinet; someone is standing behind them.' },
  { id: 't5', word: 'Cool Guys Walk Away', definition: 'The hero walks slowly while a massive explosion happens behind them.' },
  { id: 't6', word: '"We\'ve Got Company!"', definition: 'Shouted exactly when the enemies appear on the horizon.' },
  { id: 't7', word: '"In English, Please?"', definition: 'A smart character explains science; the lead asks for the simple version.' },
  { id: 't8', word: 'The Chosen One', definition: 'A regular person is destined by prophecy to save the world.' },
  { id: 't9', word: 'Villain Monologue', definition: 'The bad guy explains the plan instead of just finishing the job.' },
  { id: 't10', word: 'Unnecessary Romance', definition: 'Two characters fall in love despite zero chemistry or plot need.' },
  { id: 't11', word: 'Plot Armor', definition: 'Character survives something that should have been 100% fatal.' },
  { id: 't12', word: 'Fake-out Death', definition: 'A character "dies" only to return heroically minutes later.' },
  { id: 't13', word: 'Training Montage', definition: 'Mastering a lifelong skill in exactly three minutes of music.' },
  { id: 't14', word: '"Too Old For This..."', definition: 'The grizzled veteran character complains about their age.' },
  { id: 't15', word: 'High-Speed Chase', definition: 'Cars weaving through traffic, usually hitting a fruit stand.' },
  { id: 't16', word: 'Fast Hacking', definition: 'Typing 500 words per minute to "get past the firewall."' },
  { id: 't17', word: 'Storm Trooper Aim', definition: 'Professional soldiers missing a stationary target at close range.' },
  { id: 't18', word: 'Infinite Ammo', definition: 'Firing fifty rounds from a six-shooter without reloading.' },
  { id: 't19', word: '"It\'s Quiet... Too Quiet"', definition: 'Said moments before the inevitable ambush.' },
  { id: 't20', word: 'Dramatic Rain', definition: 'It starts pouring the second a character feels sad.' },
  { id: 't21', word: 'Lens Flare', definition: 'Artistic streaks of light that often obscure the actual actors.' },
  { id: 't22', word: '"Follow That Car!"', definition: 'A character hops in a taxi and points at a fleeing vehicle.' },
  { id: 't23', word: 'The Mentor Dies', definition: 'The wise teacher dies to motivate the hero\'s final growth.' },
  { id: 't24', word: 'Post-Credits Scene', definition: 'The 30-second teaser for the sequel at the very end.' },
  { id: 't25', word: '"Enhance!"', definition: 'Magically clearing up a blurry security photo into 4K.' },
  { id: 't26', word: 'Convenient Parking', definition: 'Protagonist finds a spot right in front of the destination.' },
  { id: 't27', word: 'Red Barrel Explodes', definition: 'Shooting a red barrel causes a massive fireball.' },
  { id: 't28', word: 'The Mask Reveal', definition: 'The villain unmasks to reveal they were a friend all along.' },
  { id: 't29', word: 'No Cell Signal', definition: 'The phone dies or loses bars right when the killer appears.' },
  { id: 't30', word: 'Dramatic Slow-Mo', definition: 'Action slowed down for maximum "cool" factor.' }
];

const App: React.FC = () => {
  const [wordBank, setWordBank] = useState<BingoItem[]>([]);
  const [board, setBoard] = useState<SquareState[]>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.PLAYING);
  const [isLoading, setIsLoading] = useState(true);
  const [showWordBank, setShowWordBank] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const theme = useMemo(() => getClosestHolidayTheme(), []);

  const today = useMemo(() => {
    const d = new Date();
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.length > 0) {
        setWordBank(parsed);
      } else {
        setWordBank(DEFAULT_TROPES);
      }
    } else {
      setWordBank(DEFAULT_TROPES);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_TROPES));
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(wordBank));
    }
  }, [wordBank, isLoading]);

  const generateNewBoard = useCallback(() => {
    if (wordBank.length < 24) {
      alert(`You need at least 24 items in your word bank to play!`);
      setShowWordBank(true);
      return;
    }
    const shuffled = [...wordBank].sort(() => 0.5 - Math.random());
    const selection = shuffled.slice(0, 24);
    const newBoard: SquareState[] = [];
    let selectionIdx = 0;
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
      if (i === 12) {
        newBoard.push({ itemId: 'free', isMarked: true, isFlipped: false });
      } else {
        newBoard.push({ itemId: selection[selectionIdx].id, isMarked: false, isFlipped: false });
        selectionIdx++;
      }
    }
    setBoard(newBoard);
    setGameStatus(GameStatus.PLAYING);
    setShowWordBank(false);
  }, [wordBank]);

  useEffect(() => {
    if (!isLoading && wordBank.length >= 24 && board.length === 0) {
      generateNewBoard();
    }
  }, [isLoading, wordBank.length, board.length, generateNewBoard]);

  const checkBingo = (currentBoard: SquareState[]) => {
    if (currentBoard.length === 0) return false;
    const grid = [];
    for (let i = 0; i < GRID_SIZE; i++) {
      grid.push(currentBoard.slice(i * GRID_SIZE, (i + 1) * GRID_SIZE));
    }
    for (let r = 0; r < GRID_SIZE; r++) {
      if (grid[r].every(s => s.isMarked)) return true;
    }
    for (let c = 0; c < GRID_SIZE; c++) {
      let win = true;
      for (let r = 0; r < GRID_SIZE; r++) { if (!grid[r][c].isMarked) win = false; }
      if (win) return true;
    }
    let diag1 = true, diag2 = true;
    for (let i = 0; i < GRID_SIZE; i++) {
      if (!grid[i][i].isMarked) diag1 = false;
      if (!grid[i][GRID_SIZE - 1 - i].isMarked) diag2 = false;
    }
    return diag1 || diag2;
  };

  const toggleMark = (index: number) => {
    if (gameStatus === GameStatus.BINGO && !board[index].isMarked) return;
    const newBoard = [...board];
    if (newBoard[index].itemId === 'free') return;
    newBoard[index] = { ...newBoard[index], isMarked: !newBoard[index].isMarked };
    setBoard(newBoard);
    if (checkBingo(newBoard)) {
      setGameStatus(GameStatus.BINGO);
      (window as any).confetti?.({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    } else {
      setGameStatus(GameStatus.PLAYING);
    }
  };

  const getItem = (id: string): BingoItem => {
    if (id === 'free') return { id: 'free', word: 'FREE SPACE', definition: 'The lucky center square!' };
    return wordBank.find(it => it.id === id) || { id, word: 'Unknown', definition: '???' };
  };

  if (isLoading) {
    return (
      <div className={`min-h-screen ${theme.bg} flex flex-col items-center justify-center p-4`}>
        <div className={`animate-bounce text-6xl mb-4`}>🍿</div>
        <p className={`text-xl font-bingo ${theme.text} animate-pulse`}>Cueing the Lights...</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme.bg} pb-20 transition-colors duration-1000`}>
      {/* Header */}
      <header className={`${theme.primary} shadow-xl py-8 px-6 sticky top-0 z-50`}>
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center lg:items-start group">
            <div className="flex flex-wrap items-baseline gap-4 lg:gap-8 justify-center lg:justify-start">
              <h1 className="text-5xl sm:text-7xl font-bingo text-white tracking-widest drop-shadow-md flex items-center gap-3 transition-transform group-hover:scale-[1.02]">
                <span className="text-4xl sm:text-6xl">🍿</span>
                MOVIE NIGHT
              </h1>
              <span className={`text-4xl sm:text-6xl font-bingo tracking-widest ${theme.accent} drop-shadow-sm opacity-90`}>
                {today}
              </span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button 
              onClick={() => setShowShareModal(true)}
              className="bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-full font-bold transition-all backdrop-blur-md flex items-center gap-2 border border-white/20 shadow-sm"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 100-2.684 3 3 0 000 2.684zm0 12.684a3 3 0 100-2.684 3 3 0 000 2.684z" />
              </svg>
              Share
            </button>
            <button 
              onClick={() => setShowWordBank(!showWordBank)}
              className="bg-white/20 hover:bg-white/30 text-white px-6 py-2.5 rounded-full font-bold transition-all backdrop-blur-md flex items-center gap-2 border border-white/20 shadow-sm"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
              {showWordBank ? "Card" : "Words"}
            </button>
            <button 
              onClick={generateNewBoard}
              disabled={wordBank.length < 24}
              className={`${theme.secondary} text-white px-8 py-2.5 rounded-full font-bold shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-40 border-2 border-white/30`}
            >
              Fresh Card
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-4 mt-8">
        {showWordBank ? (
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-500">
            <div className="mb-8 text-center">
              <h2 className={`text-5xl font-bingo ${theme.text} mb-3 tracking-wide`}>Trope Manager</h2>
              <p className="text-gray-500 text-base max-w-xl mx-auto font-medium">Customize your Movie Night! Edits are saved to this device only.</p>
            </div>
            <WordBankManager wordBank={wordBank} setWordBank={setWordBank} theme={theme} />
          </div>
        ) : (
          <div className="flex flex-col items-center animate-in fade-in zoom-in-95 duration-700">
            {gameStatus === GameStatus.BINGO && (
              <div className="mb-10 text-center animate-bounce">
                <h2 className={`text-8xl font-bingo ${theme.text} drop-shadow-2xl`}>BINGO!</h2>
                <div className="inline-block bg-white/95 px-8 py-2 rounded-full shadow-lg border-2 border-red-500">
                  <p className="font-bingo text-2xl text-red-600 tracking-wider">📽️ CINEMA ROYALE 📽️</p>
                </div>
              </div>
            )}

            {/* The Bingo Grid */}
            <div className="grid grid-cols-5 gap-3 sm:gap-6 w-full max-w-[950px] bg-white p-6 sm:p-10 rounded-[2.5rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] border-8 border-gray-100/50 ring-2 ring-black/5">
              {board.length > 0 ? board.map((square, idx) => (
                <BingoSquare 
                  key={`${square.itemId}-${idx}`}
                  item={getItem(square.itemId)}
                  isMarked={square.isMarked}
                  onToggleMark={() => toggleMark(idx)}
                  theme={theme}
                  isFreeSpace={square.itemId === 'free'}
                />
              )) : (
                <div className="col-span-5 py-32 text-center text-gray-400">
                  <div className="text-7xl mb-6 grayscale opacity-30">📽️</div>
                  <p className="font-bingo text-3xl mb-4 text-gray-500">Ready to play?</p>
                  <button onClick={() => setShowWordBank(true)} className={`${theme.primary} text-white px-10 py-4 rounded-full font-bold shadow-2xl hover:scale-105 transition-transform flex items-center gap-3 mx-auto`}>Go to Word Bank</button>
                </div>
              )}
            </div>

            {board.length > 0 && (
              <div className="mt-12 text-center text-gray-500 max-w-lg bg-white/60 p-6 rounded-2xl backdrop-blur-md border border-white/80 shadow-sm">
                <p className="text-base font-medium">
                  <span className="font-bold text-gray-800 uppercase text-xs tracking-widest mr-2">How to play:</span> Tap to mark an <span className="text-red-600 font-bold">X</span>. Hold a square to flip and reveal the definition.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl text-center flex flex-col items-center">
            <h3 className={`text-4xl font-bingo ${theme.text} mb-2`}>Share the Fun</h3>
            <p className="text-gray-500 mb-6 text-sm">Have your friends scan this QR code to join your Movie Night BINGO Royale!</p>
            
            <div className="bg-gray-50 p-6 rounded-3xl border-4 border-gray-100 mb-6">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.href)}`} 
                alt="QR Code" 
                className="w-48 h-48"
              />
            </div>

            <p className="text-[10px] text-gray-400 mb-6 italic">
              Note: Friends will see the default trope bank. If you're on a private dev link, you must deploy the app to a public URL (like Vercel) first!
            </p>

            <button 
              onClick={() => setShowShareModal(false)}
              className={`${theme.primary} text-white w-full py-3 rounded-full font-bold shadow-lg hover:opacity-90 transition-all`}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Floating Action Button (Mobile) */}
      {!showWordBank && board.length > 0 && (
        <div className="fixed bottom-8 right-8 flex flex-col gap-4 sm:hidden z-40">
           <button onClick={generateNewBoard} className={`${theme.secondary} text-white p-5 rounded-full shadow-2xl border-4 border-white`} title="New Card">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
        </div>
      )}
    </div>
  );
};

export default App;
