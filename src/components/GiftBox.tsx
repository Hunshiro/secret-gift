import React, { useState } from "react";
import { Gift, Heart } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface GiftBoxProps {
  onOpen: () => void;
  playSparkleSound: () => void;
}

export default function GiftBox({ onOpen, playSparkleSound }: GiftBoxProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenBox = (e: React.MouseEvent) => {
    if (isOpening) return;
    setIsOpening(true);
    playSparkleSound();

    // Fire the custom visual particle explosion on the canvas
    const x = e.clientX || window.innerWidth / 2;
    const y = e.clientY || window.innerHeight / 2;
    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("gift-box-explode", {
          detail: { x, y }
        })
      );
    }, 200);

    // Call the open trigger after the lid pop animation completes
    setTimeout(() => {
      onOpen();
    }, 1200);
  };

  return (
    <div id="gift-box-screen" className="flex flex-col items-center justify-center p-6 w-full max-w-lg mx-auto z-10 select-none">
      <div className="text-center mb-8">
        <span className="px-3 py-1 text-[10px] font-semibold tracking-[0.3em] text-[#a88a8a] uppercase bg-[#fdf2f0] border border-[#f0e4e2] rounded-full inline-block">
          Birthday Wish Fulfilled! 💫
        </span>
        <h2 className="font-serif text-3xl md:text-4xl text-[#4a3434] font-bold mt-3 leading-tight italic">
          Your Gift is Unlocked
        </h2>
        <p className="text-sm font-sans text-[#8b6f6f] mt-2 max-w-sm mx-auto italic">
          "Deep within this box lies 100 precious reasons why my heart belongs to you. Turn up your volume and open it!"
        </p>
      </div>

      <div className="relative w-80 h-80 flex flex-col items-center justify-center cursor-pointer" onClick={handleOpenBox}>
        {/* Shadow floor with breathing animation */}
        <div className="absolute bottom-6 w-44 h-8 bg-rose-950/5 rounded-full blur-lg animate-pulse" />

        {/* Gift Lid & Base Package container */}
        <div className="relative w-56 h-56 flex flex-col items-center justify-end">
          {/* Animated Glow aura behind box */}
          <div className="absolute inset-0 bg-[#c19a96]/10 rounded-full blur-3xl scale-125 animate-pulse pointer-events-none" />

          {/* GIFT BOX LID */}
          <motion.div
            id="gift-box-lid"
            initial={{ y: 0, rotate: 0 }}
            animate={
              isOpening
                ? { 
                    y: -150, 
                    rotate: -15, 
                    scale: 1.1,
                    opacity: 0,
                    transition: { duration: 0.9, ease: "easeOut" } 
                  }
                : { 
                    y: [0, -6, 0],
                    rotate: [0, 1, -1, 0]
                  }
            }
            transition={!isOpening ? { repeat: Infinity, duration: 4, ease: "easeInOut" } : undefined}
            className="absolute top-[35px] w-[212px] h-[50px] bg-gradient-to-r from-[#c19a96] via-[#a88a8a] to-[#4a3434] rounded-lg shadow-md z-20 flex justify-center"
          >
            {/* Lid Ribbon Horizontal */}
            <div className="absolute top-[16px] left-0 w-full h-[18px] bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 shadow-sm opacity-90" />
            {/* Lid Ribbon Vertical */}
            <div className="absolute left-1/2 -ml-[13px] top-0 w-[26px] h-full bg-gradient-to-b from-amber-400 via-yellow-300 to-amber-500 shadow-sm opacity-90" />
            
            {/* The Gorgeous Golden Bow */}
            <div className="absolute -top-[28px] left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none z-30">
              {/* Left loop */}
              <div className="w-[38px] h-[26px] border-[5px] border-amber-300 rounded-full bg-gradient-to-tr from-amber-450 to-yellow-200 scale-x-[-1] origin-right mr-[-3px] transform rotate-[15deg] shadow-sm" />
              {/* Central bow knot knot */}
              <div className="w-[18px] h-[18px] bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-450 rounded-md z-30 shadow-md border border-yellow-200" />
              {/* Right loop */}
              <div className="w-[38px] h-[26px] border-[5px] border-amber-300 rounded-full bg-gradient-to-tr from-amber-450 to-yellow-200 origin-left ml-[-3px] transform rotate-[-15deg] shadow-sm" />
            </div>
          </motion.div>

          {/* GIFT BOX BODY */}
          <motion.div
            id="gift-box-body"
            animate={
              isOpening
                ? { 
                    y: 40,
                    scale: 0.85,
                    opacity: [1, 0.9, 0],
                    transition: { duration: 1.0, ease: "easeInOut" }
                  }
                : {
                    rotateY: [0, 6, -6, 0]
                  }
            }
            transition={!isOpening ? { repeat: Infinity, duration: 2.8, ease: "easeInOut" } : undefined}
            className="w-[196px] h-[155px] bg-gradient-to-b from-[#c19a96] via-[#a88a8a] to-[#4a3434] rounded-b-xl shadow-lg relative z-10 overflow-hidden"
          >
            {/* Velvet Interior shade */}
            <div className="absolute top-0 w-[196px] h-3 bg-neutral-900/10" />
            {/* Body Ribbon Horizontal */}
            <div className="absolute top-[55px] left-0 w-full h-[18px] bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 shadow-sm opacity-90" />
            {/* Body Ribbon Vertical */}
            <div className="absolute left-1/2 -ml-[13px] top-0 w-[26px] h-full bg-gradient-to-b from-amber-400 via-yellow-300 to-amber-500 shadow-sm opacity-90" />

            {/* Glowing pattern grids */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

            {/* Sparkly Floating icon indicator inside */}
            <div className="absolute inset-0 flex items-center justify-center z-15">
              <span className="text-white text-3xl font-bold font-serif italic tracking-wider select-none drop-shadow-sm">
                100 💖
              </span>
            </div>
          </motion.div>
        </div>

        {/* Click Prompt Indicator */}
        <AnimatePresence>
          {!isOpening && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: [1, 1.05, 1], opacity: 1 }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              exit={{ opacity: 0 }}
              className="absolute -bottom-2 px-6 py-3 bg-[#4a3434] text-[#fffaf8] text-xs font-semibold uppercase tracking-widest rounded-full shadow-md border border-[#5d4444] flex items-center gap-2"
            >
              <Heart className="w-4 h-4 fill-white animate-pulse text-[#c19a96]" /> Click to Open Gift Box!
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="text-[11px] text-[#a88a8a] font-sans mt-3 text-center tracking-wide">
        *Unrolls in an explosion of confetti, hearts, and beautiful instruments!
      </p>
    </div>
  );
}
