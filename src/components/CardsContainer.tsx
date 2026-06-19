import { useState, useEffect } from "react";
import { Search, Sparkles, Filter, RotateCcw, HelpCircle, Heart, Star, BookOpen, Layers, Share2, Shuffle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { reasons, CATEGORIES, Reason } from "../data/reasons";
import LoveCard from "./LoveCard";

interface CardsContainerProps {
  playSparkleSound: () => void;
}

export default function CardsContainer({ playSparkleSound }: CardsContainerProps) {
  // Local storage state
  const [favorites, setFavorites] = useState<number[]>(() => {
    const saved = localStorage.getItem("love_favorites");
    return saved ? JSON.parse(saved) : [];
  });

  const [flippedIds, setFlippedIds] = useState<number[]>(() => {
    const saved = localStorage.getItem("love_flipped");
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState<boolean>(false);
  
  // Random Surprise modal state
  const [surpriseCard, setSurpriseCard] = useState<Reason | null>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("love_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("love_flipped", JSON.stringify(flippedIds));
  }, [flippedIds]);

  const handleCardFlip = (id: number) => {
    playSparkleSound();
    setFlippedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id); // Seal back
      } else {
        return [...prev, id]; // Unveil
      }
    });
  };

  const handleToggleFavorite = (id: number) => {
    playSparkleSound();
    setFavorites((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleFlipAll = () => {
    playSparkleSound();
    // Unveil all currently filtered cards
    const filteredIds = filteredReasons.map((r) => r.id);
    setFlippedIds((prev) => {
      const merged = new Set([...prev, ...filteredIds]);
      return Array.from(merged);
    });
  };

  const handleSealAll = () => {
    playSparkleSound();
    if (selectedCategory === "all" && !showFavoritesOnly && !searchQuery) {
      setFlippedIds([]);
    } else {
      // Seal only the filtered ones
      const filteredIds = filteredReasons.map((r) => r.id);
      setFlippedIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    }
  };

  const handleSurpriseMe = () => {
    playSparkleSound();
    // Choose randomly from currently matching reasons (or all reasons if none match)
    const pool = filteredReasons.length > 0 ? filteredReasons : reasons;
    const randomCard = pool[Math.floor(Math.random() * pool.length)];
    
    // Add to flipped list so she registers it
    if (!flippedIds.includes(randomCard.id)) {
      setFlippedIds((prev) => [...prev, randomCard.id]);
    }
    setSurpriseCard(randomCard);
  };

  // Filter logic
  const filteredReasons = reasons.filter((item) => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch = item.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFavorite = !showFavoritesOnly || favorites.includes(item.id);
    return matchesCategory && matchesSearch && matchesFavorite;
  });

  // Calculate stats
  const totalFlippedCount = flippedIds.length;
  const progressPercent = Math.min(Math.round((totalFlippedCount / reasons.length) * 100), 100);

  // Sweet custom love level descriptions based on progress
  const getProgressMessage = (percent: number) => {
    if (percent === 0) return "Click on any sealed note envelope to unveil a beautiful secret reason! 💕";
    if (percent < 15) return "A wonderful start! Each note is a little piece of my devoted heart. 🌸";
    if (percent < 40) return "Flipping awesome! Look at you discovering all the sweet detail notes! 💖";
    if (percent < 70) return "You're getting deeper! Every single word here is 100% true and only for you. 🔥";
    if (percent < 99) return "Almost fully unveiled! My heart is bursting with happiness as you read this! 🥰";
    return "All 100 Letters Unveiled! I love you to the moon and back, forever & always! 💍✨";
  };

  return (
    <div id="cards-container-deck" className="w-full max-w-7xl mx-auto px-4 md:px-8 py-8 relative z-10 flex flex-col gap-6">
      
      {/* 1. Deck Hero Header banner */}
      <div className="text-center py-6 border-b border-[#f0e4e2] flex flex-col items-center justify-center">
        <div className="w-14 h-14 rounded-full bg-[#fdf2f0] border border-[#f0e4e2] flex items-center justify-center shadow-inner mb-3 text-[#c19a96]">
          <Heart className="w-7 h-7 fill-[#c19a96] text-[#c19a96] animate-pulse" />
        </div>
        <h1 className="font-serif text-3xl md:text-5xl text-[#4a3434] font-bold tracking-tight">
          100 Reasons Why I Love You, Mohona
        </h1>
        <p className="text-sm text-[#8b6f6f] max-w-xl font-sans mt-2.5 italic">
          "For it was not into my ear you whispered, but into my heart. It was not my lips you kissed, but my soul." — Judy Garland
        </p>
      </div>

      {/* 2. Interactive Love Progress Dashboard / Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 bg-[#fdf2f0]/40 border border-[#f0e4e2] p-5 rounded-2xl shadow-sm">
        
        {/* Progress bar info */}
        <div className="md:col-span-2 flex flex-col justify-center">
          <div className="flex justify-between items-center text-xs font-semibold text-[#4a3434] mb-2">
            <span className="flex items-center gap-1.5 font-bold"><BookOpen className="w-4 h-4 text-[#c19a96]" /> Progression tracker</span>
            <span className="bg-[#a88a8a] text-white px-2.5 py-0.5 rounded-full font-mono text-xs">{totalFlippedCount} / 100 Unveiled ({progressPercent}%)</span>
          </div>
          
          <div className="relative w-full h-3 bg-white/80 rounded-full overflow-hidden border border-[#f0e4e2] shadow-inner">
            <motion.div 
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-[#c19a96] to-[#a88a8a] shadow-[0_0_8px_rgba(193,154,150,0.4)]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          
          <p className="text-xs text-[#8b6f6f] mt-2.5 font-medium leading-relaxed italic">
            {getProgressMessage(progressPercent)}
          </p>
        </div>

        {/* Surprise widget action card */}
        <div className="flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-[#f0e4e2] pl-0 md:pl-5 pt-4 md:pt-0 gap-2.5">
          <div className="text-center shrink-0">
            <span className="text-[11px] font-bold text-[#4a3434] font-mono tracking-widest block">FEELING INDECISIVE?</span>
            <span className="text-xs text-[#8b6f6f] italic">Pick a random sweet letter note</span>
          </div>

          <button
            id="surprise-me-trigger"
            onClick={handleSurpriseMe}
            className="w-full flex items-center justify-center gap-2 px-5 py-2.5 bg-[#4a3434] hover:bg-[#5d4444] text-[#fffaf8] font-bold text-xs rounded-xl shadow-md hover:shadow-lg active:scale-[0.98] transition-all cursor-pointer uppercase tracking-widest"
          >
            <Shuffle className="w-4 h-4 text-[#c19a96]" /> Surprise Me 🎲
          </button>
        </div>
      </div>

      {/* 3. Filter and Navigation Suite */}
      <div className="flex flex-col gap-4 bg-white/60 p-4 border border-[#f0e4e2] rounded-2xl shadow-sm">
        
        {/* Search Input and Favorites Button row */}
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-[#a88a8a] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="reasons-search-input"
              type="text"
              placeholder="Search e.g. smile, hugs, laugh, coffee..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#f0e4e2] rounded-xl text-sm text-[#4a3434] placeholder-[#c19a96]/75 focus:outline-none focus:ring-2 focus:ring-[#c19a96]/40 focus:border-[#c19a96] transition-shadow"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
            {/* Show Favorites Toggle */}
            <button
              id="favorites-toggle-btn"
              onClick={() => {
                playSparkleSound();
                setShowFavoritesOnly(!showFavoritesOnly);
              }}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                showFavoritesOnly
                  ? "bg-amber-400 border-amber-500 text-amber-950 shadow-sm"
                  : "bg-white border-[#f0e4e2] text-[#4a3434] hover:bg-[#fdf2f0]/30"
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${showFavoritesOnly ? "fill-amber-900 text-amber-950" : ""}`} />
              Favorites {favorites.length > 0 && `(${favorites.length})`}
            </button>

            {/* Quick Helper reset */}
            {(favorites.length > 0 || flippedIds.length > 0 || searchQuery || selectedCategory !== "all") && (
              <button
                id="clear-all-filters-btn"
                onClick={() => {
                  playSparkleSound();
                  setSearchQuery("");
                  setSelectedCategory("all");
                  setShowFavoritesOnly(false);
                }}
                className="p-2.5 bg-white border border-[#f0e4e2] rounded-xl text-gray-500 hover:bg-gray-50 transition-colors"
                title="Reset Search Filters"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pill Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(CATEGORIES).map(([key, item]) => {
            const active = selectedCategory === key;
            return (
              <button
                id={`category-pill-${key}`}
                key={key}
                onClick={() => {
                  playSparkleSound();
                  setSelectedCategory(key);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all cursor-pointer ${
                  active
                    ? "bg-[#4a3434] text-[#fffaf8] border-[#4a3434] shadow-sm font-semibold"
                    : "bg-white/80 border-[#f0e4e2] text-[#4a3434] hover:bg-[#fdf2f0]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Global Flipping utilities */}
        <div className="flex items-center justify-between border-t border-[#f0e4e2] pt-3.5 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-[#c19a96]" />
            <span>Showing {filteredReasons.length} of {reasons.length} total options</span>
          </div>
          
          <div className="flex gap-2.5">
            <button
              id="magic-flip-all-btn"
              onClick={handleFlipAll}
              className="text-[#c19a96] bg-[#fdf2f0] border border-[#f0e4e2] rounded-lg px-2.5 py-1 hover:bg-[#fff9f8] transition-colors text-[11px] font-semibold cursor-pointer"
            >
              Flip Current 🪄
            </button>
            <button
              id="magic-seal-all-btn"
              onClick={handleSealAll}
              className="text-[#8b6f6f] bg-white border border-[#f0e4e2] rounded-lg px-2.5 py-1 hover:bg-[#fdf2f0] transition-colors text-[11px] font-semibold cursor-pointer"
            >
              Seal Current 🔒
            </button>
          </div>
        </div>
      </div>

      {/* 4. Display Cards Grid */}
      <AnimatePresence mode="popLayout">
        {filteredReasons.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="w-full text-center py-20 bg-white/70 border border-[#f0e4e2] rounded-3xl p-8 flex flex-col items-center justify-center"
          >
            <div className="w-16 h-16 rounded-full bg-[#fdf2f0] border border-[#f0e4e2] flex items-center justify-center text-[#c19a96] shadow-inner mb-4">
              <Heart className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#4a3434]">No Matching Notes Found</h3>
            <p className="text-sm text-[#8b6f6f] mt-2 max-w-sm">
              Try search keywords, toggle other Soul categories, or click reset filters above.
            </p>
            <button
              id="reset-for-empty-no-results"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setShowFavoritesOnly(false);
              }}
              className="mt-5 px-5 py-2 bg-[#4a3434] text-white rounded-xl text-xs font-semibold shadow-sm hover:bg-[#5d4444] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
          >
            {filteredReasons.map((item) => (
              <LoveCard
                key={item.id}
                reason={item}
                isFlipped={flippedIds.includes(item.id)}
                onFlip={() => handleCardFlip(item.id)}
                isFavorited={favorites.includes(item.id)}
                onToggleFavorite={() => handleToggleFavorite(item.id)}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= SURPRISE CHOSEN MODAL OVERLAY ================= */}
      <AnimatePresence>
        {surpriseCard && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Modal backdrop dark blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSurpriseCard(null)}
              className="absolute inset-0 bg-[#4a3434]/40 backdrop-blur-md"
            />

            {/* Glowing Envelope modal letter box */}
            <motion.div
              initial={{ scale: 0.85, y: 30, opacity: 0 }}
              animate={{ 
                scale: 1, 
                y: 0, 
                opacity: 1,
                rotate: [0, -2, 2, 0]
              }}
              exit={{ scale: 0.9, y: 30, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="relative w-full max-w-md bg-[#fffaf8] flex flex-col items-center p-8 border-2 border-[#f0e4e2] rounded-3xl shadow-[0_20px_50px_rgba(74,52,52,0.15)] z-50 text-center"
            >
              {/* Heart sparkles background animation */}
              <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#4a3434_2px,transparent_2px)] [background-size:20px_20px] rounded-3xl pointer-events-none" />

              {/* Dynamic sparkle banner */}
              <div className="w-12 h-12 rounded-full bg-[#fdf2f0] border border-[#f0e4e2] flex items-center justify-center text-[#c19a96] mb-4 animate-bounce">
                <Heart className="w-6 h-6 fill-rose-500 text-rose-500" />
              </div>

              <span className="px-3 py-1 bg-[#fdf2f0] text-[#a88a8a] border border-[#f0e4e2] text-xs font-bold rounded-full font-mono mb-2">
                DAILY SURPRISE NOTE #{surpriseCard.id}
              </span>
              
              <span className="text-[10px] bg-white text-[#c19a96] border border-[#f0e4e2] rounded-md px-2.5 py-0.5 mt-0.5 font-sans font-semibold uppercase tracking-wider block">
                {surpriseCard.category.replace("_", " ")}
              </span>

              {/* Big Emoji and Reason Content */}
              <div className="my-6">
                <div className="text-5xl mb-4 select-none animate-bounce">{surpriseCard.emoji}</div>
                <p className="font-serif text-lg md:text-xl text-[#4a3434] font-bold leading-relaxed px-2 italic">
                  "{surpriseCard.text}"
                </p>
              </div>

              <div className="w-full h-px bg-[#f0e4e2]/80 my-2" />

              <div className="flex gap-4 items-center justify-center w-full mt-4">
                {/* Favorite toggle inside surprise modal */}
                <button
                  id="surprise-fav-toggle-btn"
                  onClick={() => handleToggleFavorite(surpriseCard.id)}
                  className={`flex items-center gap-1 px-4 py-2 text-xs font-bold rounded-full border cursor-pointer transition-all ${
                    favorites.includes(surpriseCard.id)
                      ? "bg-amber-400 border-amber-500 text-amber-950"
                      : "bg-white border-[#f0e4e2] text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {favorites.includes(surpriseCard.id) ? "Favorited!" : "Add To Favorites"}
                </button>

                <button
                  id="surprise-close-btn"
                  onClick={() => setSurpriseCard(null)}
                  className="px-6 py-2.5 bg-[#4a3434] hover:bg-[#5d4444] text-white rounded-full text-[11px] font-semibold uppercase tracking-widest cursor-pointer shadow-sm"
                >
                  Close & Read Deck
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
