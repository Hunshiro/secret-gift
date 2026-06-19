import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Sparkles, AlertCircle, RefreshCw, ChevronRight } from "lucide-react";

interface HeartPuzzleProps {
  onSolve: () => void;
  playSparkleSound: () => void;
}

export default function HeartPuzzle({ onSolve, playSparkleSound }: HeartPuzzleProps) {
  // Hardcoded scrambled state so it doesn't start solved
  const [rotations, setRotations] = useState<number[]>([90, 180, 270, 180, 90, 270, 90, 180, 270]);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isSolved, setIsSolved] = useState(false);

  // Play a soft high-pitch click sound on rotating tiles
  const playClickSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const actx = new AudioCtx();
      const now = actx.currentTime;
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now); // Sweet A5 note
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      
      osc.connect(gain);
      gain.connect(actx.destination);
      
      osc.start(now);
      osc.stop(now + 0.2);
    } catch (e) {
      // Audio context blocked/unsupported is fine
    }
  };

  const handleTileClick = (index: number) => {
    if (isSolved) return;
    setHasInteracted(true);
    playClickSound();

    setRotations((prev) => {
      const next = [...prev];
      // Rotate 90 degrees clockwise
      next[index] = (next[index] + 90) % 360;
      return next;
    });
  };

  // Check if solved
  useEffect(() => {
    // Only check indices that actually contain the heart shape (1, 3, 4, 5, 7)
    // Indexes 0, 2, 6, 8 are corners with empty backgrounds so rotation is irrelevant
    const requiredIndices = [1, 3, 4, 5, 7];
    const solved = requiredIndices.every((idx) => rotations[idx] === 0);
    if (solved && !isSolved) {
      setIsSolved(true);
      playSparkleSound();
    }
  }, [rotations, isSolved, playSparkleSound]);

  const handleReset = () => {
    setRotations([90, 180, 270, 180, 90, 270, 90, 180, 270]);
    setIsSolved(false);
    playClickSound();
  };

  const handleAutoSolve = () => {
    setRotations([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    setIsSolved(true);
    playSparkleSound();
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 py-2 flex flex-col items-center">
      {/* Title block */}
      <div className="text-center mb-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-[#f0e4e2] text-[#c19a96] text-xs font-semibold mb-3 select-none"
        >
          <Sparkles className="w-3.5 h-3.5 fill-[#c19a96]" />
          <span>Interactive Magic Key</span>
        </motion.div>
        
        <h2 className="font-serif text-3xl font-bold text-[#4a3434] tracking-tight">
          Align the Heart ❤️
        </h2>
        
        <p className="font-sans text-sm text-[#8b6f6f] mt-2 max-w-xs mx-auto italic">
          "Rotate the scrambled tiles of this beautiful mosaic to form a complete heart and unlock Mohona's birthday gift."
        </p>
      </div>

      {/* The 3x3 Puzzle Arena */}
      <div className="relative p-4 bg-white border-8 border-double border-[#e5d1cf] rounded-2xl shadow-xl">
        <div className="grid grid-cols-3 gap-1.5 w-64 h-64 md:w-72 md:h-72 bg-rose-50/40 p-1.5 rounded-lg border border-[#f0e4e2]">
          {rotations.map((rotation, idx) => {
            const r = Math.floor(idx / 3);
            const c = idx % 3;
            
            return (
              <button
                key={idx}
                onClick={() => handleTileClick(idx)}
                disabled={isSolved}
                style={{ transform: `rotate(${rotation}deg)` }}
                className={`relative overflow-hidden rounded-md transition-all duration-300 border focus:outline-none select-none shrink-0 cursor-pointer ${
                  isSolved 
                    ? "border-emerald-200 shadow-sm" 
                    : "border-[#f5ecea] hover:border-[#c19a96] hover:shadow-md hover:z-10 bg-white"
                }`}
              >
                {/* Embedded part of the high precision Heart SVG */}
                <div 
                  className="absolute w-[300%] h-[300%] max-w-none pointer-events-none transition-opacity duration-500"
                  style={{ 
                    left: `-${c * 100}%`, 
                    top: `-${r * 100}%`,
                  }}
                >
                  <svg 
                    viewBox="0 0 300 300" 
                    className="w-full h-full p-2"
                  >
                    <defs>
                      <linearGradient id="puzzleHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ff758c" />
                        <stop offset="100%" stopColor="#c19a96" />
                      </linearGradient>
                      <filter id="puzzleGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="8" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>
                    
                    {/* Background Soft grid hints */}
                    <rect width="300" height="300" fill="#fffaf9" rx="10" />
                    
                    {/* The solid gold-pink heart core */}
                    <path 
                      d="M150 250 C 95 195, 30 145, 30 85 C 30 40, 70 15, 120 15 C 138 15, 146 22, 150 27 C 154 22, 162 15, 180 15 C 230 15, 270 40, 270 85 C 270 145, 205 195, 150 250 Z" 
                      fill={isSolved ? "url(#puzzleHeartGrad)" : "#e5c5c1"}
                      className="transition-colors duration-500"
                      filter={isSolved ? "url(#puzzleGlow)" : undefined}
                    />

                    {/* Dotted elegant highlight path */}
                    <path 
                      d="M150 235 C 105 185, 45 138, 45 85 C 45 50, 78 27, 120 27 M 180 27 C 222 27, 255 50, 255 85 C 255 138, 195 185, 150 235" 
                      fill="none" 
                      stroke="white" 
                      strokeWidth="2.5" 
                      strokeDasharray="5 5" 
                      opacity="0.7"
                    />

                    {/* Cute sparkles inside */}
                    <circle cx="100" cy="70" r="5" fill="white" transform="rotate(0)" />
                    <circle cx="200" cy="110" r="6" fill="white" />
                    <circle cx="150" cy="140" r="4" fill="white" opacity="0.8" />
                  </svg>
                </div>

                {/* Subtle visual dot overlay showing correct top side */}
                {!isSolved && (
                  <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-rose-300 rounded-full opacity-60" />
                )}
              </button>
            );
          })}
        </div>

        {/* Celebration solve wrapper */}
        <AnimatePresence>
          {isSolved && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-[#4a3434]/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center text-center p-6"
            >
              <motion.div
                initial={{ scale: 0.5, rotate: -20 }}
                animate={{ scale: 1.05, rotate: 0 }}
                transition={{ type: "spring", damping: 10, stiffness: 200 }}
                className="w-16 h-16 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white shadow-lg mb-4"
              >
                <Heart className="w-9 h-9 fill-white animate-pulse" />
              </motion.div>

              <h3 className="font-serif text-2xl font-bold text-white mb-2">
                Uniquely Aligned! ✨
              </h3>
              
              <p className="text-white/80 text-xs font-sans max-w-[210px] italic leading-relaxed mb-6">
                "The heart of the dreamscape is fully formed. Beautiful job, Mohona."
              </p>

              <button
                onClick={onSolve}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-white text-[#4a3434] hover:bg-rose-50 text-xs font-bold uppercase tracking-wider rounded-full shadow-md transition-all cursor-pointer"
              >
                Unlock Your Gift 🎁
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Manual Helper / Reset options */}
      <div className="mt-5 flex gap-4 text-xs font-medium text-[#8b6f6f] select-none">
        {!isSolved && (
          <>
            <button
              onClick={handleReset}
              className="flex items-center gap-1 hover:text-[#4a3434] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset scramble</span>
            </button>
            <span className="text-[#e5d1cf]">|</span>
            <button
              onClick={handleAutoSolve}
              className="flex items-center gap-1 hover:text-rose-500 transition-colors cursor-pointer text-[#c19a96] font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Auto-solve 🎁</span>
            </button>
          </>
        )}
        
        {!hasInteracted && !isSolved && (
          <div className="flex items-center gap-1 text-[#a88a8a] animate-pulse">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Tap tiles to rotate them</span>
          </div>
        )}
      </div>
    </div>
  );
}
