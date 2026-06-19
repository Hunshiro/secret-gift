import { useState } from "react";
import { Star, StarOff, Heart, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { Reason } from "../data/reasons";

interface LoveCardProps {
  key?: number;
  reason: Reason;
  isFlipped: boolean;
  onFlip: () => void;
  isFavorited: boolean;
  onToggleFavorite: () => void;
}

export default function LoveCard({
  reason,
  isFlipped,
  onFlip,
  isFavorited,
  onToggleFavorite,
}: LoveCardProps) {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case "personality":
        return "bg-amber-50 text-[#855e42] border-amber-200/60";
      case "little_things":
        return "bg-[#fdf2f0] text-[#a88a8a] border-[#f0e4e2]";
      case "feelings":
        return "bg-[#fff9f8] text-[#c19a96] border-[#f0e4e2]";
      case "moments":
        return "bg-[#fdf2f0] text-[#8b6f6f] border-[#f0e4e2]";
      case "promises":
        return "bg-amber-50/70 text-[#967d71] border-amber-200/50";
      default:
        return "bg-[#fdf2f0] text-[#a88a8a] border-[#f0e4e2]";
    }
  };

  const getWaxSealColor = (category: string) => {
    switch (category) {
      case "personality": return "bg-amber-600 shadow-amber-200/50";
      case "little_things": return "bg-[#a88a8a] shadow-pink-100";
      case "feelings": return "bg-[#c19a96] shadow-rose-200";
      case "moments": return "bg-[#4a3434] shadow-[#5d4444]/40";
      case "promises": return "bg-[#8b6f6f] shadow-neutral-200/40";
      default: return "bg-[#c19a96] shadow-rose-200";
    }
  };

  return (
    <div
      id={`love-card-wrapper-${reason.id}`}
      className="w-full h-48 select-none relative [perspective:1000px] cursor-pointer"
      onClick={onFlip}
    >
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        className="w-full h-full relative [transform-style:preserve-3d]"
      >
        {/* ================= CARD FRONT (Envelope Sealed Face) ================= */}
        <div
          id={`love-card-front-${reason.id}`}
          className="absolute inset-0 w-full h-full rounded-2xl p-5 border border-[#f0e4e2] flex flex-col justify-between [backface-visibility:hidden] bg-gradient-to-br from-[#fdf2f0] via-white to-[#fdf2f0]/30 shadow-md hover:shadow-lg transition-shadow"
        >
          {/* Top Envelope Flap decor */}
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#c19a96] via-[#a88a8a] to-[#4a3434] rounded-t-2xl opacity-80" />
          
          <div className="flex justify-between items-start mt-1">
            <span className="text-[11px] font-mono font-bold text-[#a88a8a] bg-[#fdf2f0]/60 border border-[#f0e4e2] px-2 py-0.5 rounded-full inline-flex items-center gap-1">
              <Heart className="w-2.5 h-2.5 fill-[#c19a96] text-[#c19a96]" /> Note #{reason.id}
            </span>
            <div className="w-2 h-2 rounded-full bg-[#c19a96]/40 animate-pulse" />
          </div>

          {/* Letter / Seal Centerpiece */}
          <div className="flex flex-col items-center justify-center my-auto py-2">
            {/* Wax Seal look */}
            <div className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-center text-sm shadow-[0_0_8px_rgba(0,0,0,0.15)] transition-colors ${getWaxSealColor(reason.category)}`}>
              ❤
            </div>
            <span className="font-serif text-sm font-semibold text-[#8b6f6f] italic mt-2.5">
              Tap to unveil...
            </span>
          </div>

          <div className="flex justify-between items-center text-[10px] text-[#a88a8a] border-t border-[#f0e4e2]/60 pt-2 font-sans">
            <span>Special Edition</span>
            <span>With Love 💍</span>
          </div>
        </div>

        {/* ================= CARD BACK (Revealed Message Face) ================= */}
        <div
          id={`love-card-back-${reason.id}`}
          style={{ transform: "rotateY(180deg)" }}
          className="absolute inset-0 w-full h-full rounded-2xl p-5 border border-[#f0e4e2] flex flex-col justify-between [backface-visibility:hidden] bg-[#fffaf8] shadow-md hover:shadow-lg transition-shadow"
        >
          <div className="flex justify-between items-center">
            {/* Tag/Category Ribbon */}
            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${getCategoryColor(reason.category)}`}>
              {reason.category.replace("_", " ")}
            </span>

            <div className="flex items-center gap-1.5">
              {/* Mark Read Indicator */}
              <span className="text-[#c19a96]" title="Read Note">
                <CheckCircle2 className="w-3.5 h-3.5 fill-[#fdf2f0]" />
              </span>

              {/* Heart/Favorite Star Icon */}
              <button
                id={`fav-btn-${reason.id}`}
                onClick={(e) => {
                  e.stopPropagation(); // prevent flipping back
                  onToggleFavorite();
                }}
                className="p-1 hover:bg-[#fdf2f0] rounded-full transition-colors cursor-pointer"
              >
                {isFavorited ? (
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                ) : (
                  <Star className="w-4 h-4 text-gray-300 hover:text-amber-500" />
                )}
              </button>
            </div>
          </div>

          {/* Core Reason Text and Emoji */}
          <div className="my-auto py-1.5 flex flex-col items-center text-center">
            <span className="text-2xl mb-1.5 filter drop-shadow-sm select-none" role="img" aria-label="emoji">
              {reason.emoji}
            </span>
            <p className="font-serif text-[13px] md:text-sm text-[#4a3434] leading-relaxed font-bold italic px-1">
              "{reason.text}"
            </p>
          </div>

          {/* Bottom Card Footer */}
          <div className="flex justify-between items-center text-[10px] text-[#a88a8a] border-t border-[#f0e4e2] pt-2 font-mono">
            <span>#{reason.id} of 100</span>
            <span className="text-[#c19a96] italic">eternal love</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
