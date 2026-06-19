import React, { useState, useEffect, useRef } from "react";
import { Camera, Upload, Heart, Sparkles, Trash2, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

interface MohonaGalleryProps {
  onContinue: () => void;
  playSparkleSound: () => void;
}

export default function MohonaGallery({ onContinue, playSparkleSound }: MohonaGalleryProps) {
  const defaultPhotos = [
    "https://res.cloudinary.com/dwhkjrluc/image/upload/v1781872353/moho_vatmw4.jpg",
    "https://res.cloudinary.com/dwhkjrluc/image/upload/v1781872546/Screenshot_2026-06-19_180522_vduuex.png",
    "https://res.cloudinary.com/dwhkjrluc/image/upload/v1781872548/Screenshot_2026-06-19_180501_wjzrc5.png"
  ];

  const [photos, setPhotos] = useState<string[]>(defaultPhotos);
  const [captions, setCaptions] = useState<string[]>([
    "Her Brightest Smile ✨",
    "Our Favorite Memory 💕",
    "The Light of My Life 💍"
  ]);

  const fileInputRefs = [useRef<HTMLInputElement | null>(null), useRef<HTMLInputElement | null>(null), useRef<HTMLInputElement | null>(null)];

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const storedPhotos = [];
      const storedCaptions = [];
      for (let i = 0; i < 3; i++) {
        const photo = localStorage.getItem(`mo_photo_${i}`);
        storedPhotos.push(photo || defaultPhotos[i]);
        
        const caption = localStorage.getItem(`mo_caption_${i}`);
        if (caption) {
          storedCaptions.push(caption);
        } else {
          // Defaults if not stored
          if (i === 0) storedCaptions.push("Her Brightest Smile ✨");
          else if (i === 1) storedCaptions.push("Our Favorite Memory 💕");
          else storedCaptions.push("The Light of My Life 💍");
        }
      }
      setPhotos(storedPhotos);
      setCaptions(storedCaptions);
    } catch (e) {
      console.error("Local storage lookup failed", e);
    }
  }, []);

  // Handle Photo uploading and saving to localStorage
  const handlePhotoUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const updatedPhotos = [...photos];
      updatedPhotos[index] = base64String;
      setPhotos(updatedPhotos);
      try {
        localStorage.setItem(`mo_photo_${index}`, base64String);
      } catch (err) {
        console.warn("Storage capacity exceeded for high-res photo, saving reference locally.");
        alert("Tip: If the image layout fails to save permanently, try using a smaller or compressed image under 2MB!");
      }
      playSparkleSound();
    };
    reader.readAsDataURL(file);
  };

  // Change Caption handler
  const handleCaptionChange = (index: number, text: string) => {
    const updatedCaptions = [...captions];
    updatedCaptions[index] = text;
    setCaptions(updatedCaptions);
    try {
      localStorage.setItem(`mo_caption_${index}`, text);
    } catch (err) {
      console.error(err);
    }
  };

  // Remove Photo handler
  const handleRemovePhoto = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedPhotos = [...photos];
    updatedPhotos[index] = "";
    setPhotos(updatedPhotos);
    try {
      localStorage.removeItem(`mo_photo_${index}`);
    } catch (err) {
      console.error(err);
    }
    playSparkleSound();
  };

  return (
    <div id="mohona-gallery" className="w-full max-w-5xl mx-auto px-4 md:px-8 py-4 relative z-10 flex flex-col items-center">
      
      {/* Header section with cute elements */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#fdf2f0] border border-[#f0e4e2] text-[#a88a8a] text-xs uppercase tracking-[0.3em] font-semibold mb-3 shadow-sm select-none"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#c19a96] animate-spin" />
          Mohona's Radiant Garden
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="font-serif text-3xl md:text-5xl font-bold text-[#4a3434] tracking-tight leading-tight"
        >
          Capturing Your Magic, <span className="font-serif italic text-[#c19a96] font-normal">Mohona</span>
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-sm text-[#8b6f6f] mt-3 max-w-xl mx-auto italic font-sans animate-fade-in"
        >
          "The candles are snuffed, making way for your radiant light to shine. A beautiful celebration of your elegance and beauty."
        </motion.p>
      </div>

      {/* 3 Interactive Photo Frames list */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl justify-center items-stretch my-8">
        {[0, 1, 2].map((idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 40, rotate: idx === 0 ? -2 : idx === 1 ? 0 : 2 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -8, rotate: idx === 1 ? -1 : idx === 0 ? -3 : 3, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: idx * 0.15 }}
            className="flex flex-col select-none"
          >
            {/* The Polaroid / Artistic Frame body */}
            <div 
              className="flex-1 flex flex-col p-4 bg-white border-8 border-double border-[#e5d1cf] rounded-2xl shadow-lg relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:border-[#c19a96]/80 text-center min-h-[340px]"
            >
              
              {/* Retro metallic holding pin or cute ribbon decoration */}
              <div className="absolute top-1.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none select-none flex flex-col items-center">
                <div className="w-10 h-3 bg-gradient-to-r from-[#c19a96] to-[#a88a8a] rounded-full shadow-inner opacity-70" />
                <div className="w-2 h-2 rounded-full bg-white border border-[#c19a96]" />
              </div>

              {/* Photo Area Container */}
              <div className="relative flex-1 bg-gradient-to-br from-[#fffaf8] to-[#fcfcfc] border border-[#f0e4e2] rounded-lg overflow-hidden flex items-center justify-center min-h-[220px] shadow-inner mt-2">
                
                {photos[idx] ? (
                  <img 
                    src={photos[idx]} 
                    alt={`Mohona Frame ${idx + 1}`} 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  /* Elegant Antique Placeholder Illustration */
                  <div className="flex flex-col items-center justify-center p-4 text-[#a88a8a] select-none text-center">
                    <div className="w-12 h-12 rounded-full bg-[#fdf2f0] border border-[#f0e4e2] flex items-center justify-center text-[#c19a96] mb-3 group-hover:scale-110 group-hover:rotate-6 transition-transform">
                      <Camera className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#4a3434]">Photo Space</span>
                    <div className="absolute bottom-2 text-[9px] text-[#c19a96] font-mono opacity-80">
                      FRAME #{idx + 1}
                    </div>
                  </div>
                )}
                
                {/* Embedded golden sparkles overlay inside photo if active */}
                {photos[idx] && (
                  <div className="absolute top-2 right-2 p-1 bg-white/80 rounded-full text-amber-500 shadow-sm pointer-events-none">
                    <Heart className="w-3 h-3 fill-amber-400 text-amber-500 animate-pulse" />
                  </div>
                )}
              </div>

              {/* Hidden file input element */}
              <input 
                type="file"
                ref={fileInputRefs[idx]}
                onChange={(e) => handlePhotoUpload(idx, e)}
                accept="image/*"
                className="hidden"
              />

              {/* Elegant handwritten caption area at the base */}
              <div className="pt-4 pb-2 relative z-10">
                <p className="text-center font-serif italic text-sm text-[#4a3434] py-1 font-semibold">
                  {captions[idx]}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Button to unlock her 100 hearts */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-6 text-center"
      >
        <button
          id="unlock-hearts-btn"
          onClick={() => {
            playSparkleSound();
            onContinue();
          }}
          className="flex items-center gap-2.5 px-12 py-4 bg-[#4a3434] text-[#fffaf8] text-sm font-semibold uppercase tracking-[0.2em] rounded-full shadow-lg hover:bg-[#5d4444] transition-all duration-300 hover:shadow-xl cursor-pointer hover:gap-3.5"
        >
          Open Mohona's Gift 🎁 <ArrowRight className="w-4 h-4 text-[#c19a96]" />
        </button>
        <p className="text-[10px] text-[#a88a8a] mt-3 font-mono opacity-85">
          *Photos are kept safe on this device's memory for her privacy!
        </p>
      </motion.div>

    </div>
  );
}
