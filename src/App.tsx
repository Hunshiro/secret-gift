/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Heart, Sparkles, Wand2, Gift, ChevronRight, HelpCircle, Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import AmbientLighting from "./components/AmbientLighting";
import BirthdayCake from "./components/BirthdayCake";
import GiftBox from "./components/GiftBox";
import CardsContainer from "./components/CardsContainer";
import MohonaGallery from "./components/MohonaGallery";
import HeartPuzzle from "./components/HeartPuzzle";
import romanticSynth from "./utils/romanticSynth";

type ActivePage = "welcome" | "candle_blowing" | "mohona_gallery" | "unveiled_transition" | "heart_puzzle" | "open_gift" | "love_deck";

export default function App() {
  const [currentPage, setCurrentPage] = useState<ActivePage>("welcome");
  const [ambientIntensity, setAmbientIntensity] = useState<"low" | "warm" | "radiant">("low");
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [giftBoxOpened, setGiftBoxOpened] = useState(false);

  // Trigger procedural audio loop
  const toggleMusic = () => {
    if (musicPlaying) {
      romanticSynth.stop();
      setMusicPlaying(false);
    } else {
      romanticSynth.start();
      setMusicPlaying(true);
    }
  };

  // Play standalone romantic key click/sparkle sound-effect (quick synthesized bell)
  const playBellChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const actx = new AudioCtx();
      
      const now = actx.currentTime;
      const frequencies = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (major sweep)
      
      frequencies.forEach((freq, idx) => {
        const osc = actx.createOscillator();
        const gain = actx.createGain();
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        
        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
        
        osc.connect(gain);
        gain.connect(actx.destination);
        
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.4);
      });
    } catch (e) {
      console.warn("Audio Context block-blocked or unsupported", e);
    }
  };

  // Handle transitioning into the cake section
  const handleStartJourney = () => {
    playBellChime();
    setCurrentPage("candle_blowing");
    setAmbientIntensity("warm");
    // Soft autoplay start if possible
    romanticSynth.start();
    setMusicPlaying(true);
  };

  // When cake candles are extinguished
  const handleAllCandlesExtinguished = () => {
    playBellChime();
    setCurrentPage("mohona_gallery");
    setAmbientIntensity("radiant");
  };

  // Reveal opened gift
  const handleOpenGiftBox = () => {
    setGiftBoxOpened(true);
    playBellChime();
    setCurrentPage("love_deck");
  };

  // Ensure music syncs nicely if tab goes inactive
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && musicPlaying) {
        romanticSynth.stop();
        setMusicPlaying(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [musicPlaying]);

  return (
    <div id="reasons-love-app" className="min-h-screen w-full relative overflow-y-auto flex flex-col font-sans transition-colors duration-1000 bg-[#fffaf8]">
      
      {/* Dynamic Procedural Floating canvas lights */}
      <AmbientLighting intensity={ambientIntensity} boxOpened={giftBoxOpened} />

      {/* Top Floating Branding */}
      <header className="absolute top-4 inset-x-0 px-4 md:px-8 z-30 flex justify-between items-center pointer-events-none select-none">
        
        {/* Sweet Brand badge */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-1.5 bg-white/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[#f0e4e2] shadow-sm pointer-events-auto"
        >
          <Heart className="w-4 h-4 text-[#c19a96] fill-[#c19a96] animate-pulse" />
          <span className="text-xs font-serif italic text-[#4a3434] font-bold">For My Dearest Mohona ✨</span>
        </motion.div>

        {/* Music Active/Pause Controller widget */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="pointer-events-auto"
        >
          <button
            id="toggle-romantic-music"
            onClick={toggleMusic}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-all cursor-pointer shadow-sm ${
              musicPlaying 
                ? "bg-[#4a3434] border-[#4a3434] text-[#fffaf8]" 
                : "bg-white text-[#a88a8a] border-[#f0e4e2] hover:bg-rose-50/20"
            }`}
          >
            {musicPlaying ? (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>Melody Active 🎵</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>Play Music Box</span>
              </>
            )}
          </button>
        </motion.div>

      </header>

      {/* Core Main Experience Screen Routing */}
      <main className="flex-1 w-full flex items-center justify-center pt-24 pb-12 relative z-10">
        
        <AnimatePresence mode="wait">

          {/* PAGE STATE 1: WELCOME SCREEN */}
          {currentPage === "welcome" && (
            <motion.div
              id="welcome-page-content"
              key="welcome"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center text-center px-6 max-w-lg mx-auto"
            >
              <div className="relative mb-6">
                {/* Visual flower-hearts background ring */}
                <div className="absolute inset-0 bg-pink-100/40 rounded-full blur-2xl scale-150 animate-pulse" />
                
                {/* Glowing visual card box wrapper */}
                <motion.div 
                  className="w-24 h-24 rounded-3xl bg-[#fffaf8] border-2 border-[#f0e4e2] flex items-center justify-center shadow-lg relative z-10"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                >
                  <Gift className="w-12 h-12 text-[#c19a96] fill-transparent" />
                </motion.div>
                
                {/* Glitter sparkles */}
                <div className="absolute top-0 -left-4 text-[#f4dcd3] text-lg animate-bounce inline-block">✨</div>
                <div className="absolute bottom-2 -right-4 text-[#c19a96] text-xl animate-ping inline-block">💕</div>
              </div>

              <span className="text-[10px] uppercase tracking-[0.4em] font-semibold text-[#a88a8a] mb-2 inline-block">
                Volume 01 — A Birthday Celebration
              </span>

              <h1 className="font-serif text-3xl md:text-4xl font-bold text-[#4a3434] mt-3 leading-tight tracking-tight px-1">
                Happy Birthday, <span className="font-serif italic text-[#c19a96] font-normal">Mohona</span>! <br />
                <span className="text-xl md:text-2xl block text-[#8b6f6f] font-sans font-medium tracking-normal mt-1.5 font-serif italic">100 Reasons Why I Love You</span>
              </h1>

              <p className="font-sans text-sm text-[#8b6f6f] mt-4 leading-relaxed max-w-sm italic">
                "An interactive birthday dreamscape designed exclusively for your special day. Blow out the candles and open the box to unravel 100 precious notes!"
              </p>

              <button
                id="start-journey-btn"
                onClick={handleStartJourney}
                className="mt-8 flex items-center gap-2 px-10 py-4 bg-[#4a3434] text-[#fffaf8] rounded-full text-sm font-medium tracking-widest uppercase hover:bg-[#5d4444] transition-all duration-300 shadow-md hover:shadow-lg cursor-pointer"
              >
                Start Experience ✨
                <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* PAGE STATE 2: CANDLE BLOWING */}
          {currentPage === "candle_blowing" && (
            <motion.div
              key="candle_blowing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.5 }}
              className="w-full"
            >
              <BirthdayCake 
                onAllCandlesExtinguished={handleAllCandlesExtinguished} 
                playSparkleSound={playBellChime} 
              />
            </motion.div>
          )}

          {/* PAGE STATE 2.5: MOHONA PHOTO GALLERY */}
          {currentPage === "mohona_gallery" && (
            <motion.div
              key="mohona_gallery"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.5 }}
              className="w-full"
            >
              <MohonaGallery 
                onContinue={() => {
                  playBellChime();
                  setCurrentPage("unveiled_transition");
                }}
                playSparkleSound={playBellChime}
              />
            </motion.div>
          )}

          {/* PAGE STATE 3: UNVEILED TRANSITION (Reveal Open Gift button) */}
          {currentPage === "unveiled_transition" && (
            <motion.div
              id="reveal-gift-btn-screen"
              key="unveiled_transition"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center text-center p-6 max-w-md mx-auto"
            >
              <div className="w-20 h-20 bg-white/80 rounded-full border border-[#f0e4e2] flex items-center justify-center text-[#c19a96] mb-6 shadow-inner animate-pulse">
                <Wand2 className="w-10 h-10" />
              </div>
              
              <span className="text-[10px] uppercase tracking-[0.4em] font-semibold text-[#a88a8a]">
                Ritual Complete
              </span>

              <h2 className="font-serif text-3xl font-bold text-[#4a3434] mt-2 leading-tight italic">
                Your Wish has been Made, Mohona ✨
              </h2>
              <p className="font-sans text-sm text-[#8b6f6f] mt-3 max-w-xs leading-relaxed italic">
                "The magical birthday winds have carried your dreams safely into the stars. Now, Mohona, your beautiful gift box lies waiting to be unlocked."
              </p>

              <button
                id="now-open-gift-btn"
                onClick={() => {
                  playBellChime();
                  setCurrentPage("heart_puzzle");
                }}
                className="mt-8 flex items-center gap-2 px-10 py-4 bg-[#4a3434] text-[#fffaf8] rounded-full text-sm font-medium tracking-widest uppercase hover:bg-[#5d4444] shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
              >
                Assemble Mosaic Key 🧩
              </button>
            </motion.div>
          )}

          {/* PAGE STATE 3.5: HEART SCRAMBLE PUZZLE */}
          {currentPage === "heart_puzzle" && (
            <motion.div
              key="heart_puzzle"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.5 }}
              className="w-full"
            >
              <HeartPuzzle 
                onSolve={() => {
                  playBellChime();
                  setCurrentPage("open_gift");
                }}
                playSparkleSound={playBellChime}
              />
            </motion.div>
          )}

          {/* PAGE STATE 4: OPEN GIFT BOX WRAPPER */}
          {currentPage === "open_gift" && (
            <motion.div
              key="open_gift"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ duration: 0.5 }}
              className="w-full"
            >
              <GiftBox 
                onOpen={handleOpenGiftBox} 
                playSparkleSound={playBellChime} 
              />
            </motion.div>
          )}

          {/* PAGE STATE 5: 100 LOVE CARDS DECK DECK PANEL */}
          {currentPage === "love_deck" && (
            <motion.div
              key="love_deck"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="w-full"
            >
              <CardsContainer playSparkleSound={playBellChime} />
            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Gentle footer watermark */}
      <footer className="py-6 text-center select-none pointer-events-none text-[11px] text-rose-300/80 font-serif italic mt-auto border-t border-rose-50/20 z-10">
        Made with absolute adoration on your beautiful birthday event 💍
      </footer>

    </div>
  );
}
