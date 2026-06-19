import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Wind, Sparkles, Check, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BirthdayCakeProps {
  onAllCandlesExtinguished: () => void;
  playSparkleSound: () => void;
}

export default function BirthdayCake({ onAllCandlesExtinguished, playSparkleSound }: BirthdayCakeProps) {
  const [candles, setCandles] = useState([
    { id: 1, lit: true, offset: -28 },
    { id: 2, lit: true, offset: 0 },
    { id: 3, lit: true, offset: 28 },
  ]);
  const [micActive, setMicActive] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [blowAccumulator, setBlowAccumulator] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isFinishedRef = useRef(false);

  // Fallback timer or direct manual blowing
  const handleManualBlow = () => {
    // Extinguish one active candle at a time
    const activeCandleIndex = candles.findIndex((c) => c.lit);
    if (activeCandleIndex !== -1) {
      extinguishCandle(activeCandleIndex);
    }
  };

  const extinguishCandle = (index: number) => {
    setCandles((prev) => {
      const next = [...prev];
      if (next[index].lit) {
        next[index].lit = false;
        playSparkleSound();
        
        // Immediate check if all are out
        const allOut = next.every((c) => !c.lit);
        if (allOut && !isFinishedRef.current) {
          isFinishedRef.current = true;
          setTimeout(() => {
            stopMicrophone();
            onAllCandlesExtinguished();
          }, 300);
        }
      }
      return next;
    });
  };

  // Check if all are extinguished
  useEffect(() => {
    const allExtinguished = candles.every((c) => !c.lit);
    if (allExtinguished && !isFinishedRef.current) {
      isFinishedRef.current = true;
      setTimeout(() => {
        stopMicrophone();
        onAllCandlesExtinguished();
      }, 300);
    }
  }, [candles, onAllCandlesExtinguished]);

  function stopMicrophone() {
    try {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch (e) {
            console.error("Track stop failed", e);
          }
        });
      }
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => {});
      }
    } catch (e) {
      console.error("Error stopping microphone", e);
    } finally {
      setMicActive(false);
      setMicVolume(0);
      setBlowAccumulator(0);
      streamRef.current = null;
      audioContextRef.current = null;
      analyserRef.current = null;
      dataArrayRef.current = null;
    }
  }

  // Start microphon analyzer
  const startMicrophone = async () => {
    try {
      setMicError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      sourceRef.current = source;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      dataArrayRef.current = dataArray;

      setMicActive(true);

      // Thread-safe accumulator/cooldown reference for the animation loop
      let accumulator = 0;
      let cooldownFrames = 0;

      const detectBlow = () => {
        if (isFinishedRef.current) return;
        if (!analyserRef.current || !dataArrayRef.current) return;

        // Visual freeze/pause after extinguishing each individual candle so user feels steady progress
        if (cooldownFrames > 0) {
          cooldownFrames--;
          setBlowAccumulator(100);
          animationFrameRef.current = requestAnimationFrame(detectBlow);
          return;
        }

        analyserRef.current.getByteFrequencyData(dataArrayRef.current);

        // Targeted low-frequency average (bass rumble from blowing breath directly into mic)
        let lowFreqSum = 0;
        const lowFreqCount = Math.floor(dataArrayRef.current.length * 0.4); // first 40% of bins
        for (let i = 0; i < lowFreqCount; i++) {
          lowFreqSum += dataArrayRef.current[i];
        }
        const lowFreqAverage = lowFreqCount > 0 ? (lowFreqSum / lowFreqCount) : 0;
        
        // Scale to normalize the low-frequency rumble nicely
        const normalizedVol = Math.min(lowFreqAverage / 110, 1);
        setMicVolume(normalizedVol);

        // Blow registers if volume threshold is crossed
        if (normalizedVol > 0.20) {
          // Increase progress by 3% per tick (requires ~33 frames ≈ 550ms of steady blowing)
          accumulator = Math.min(100, accumulator + 3.0);
          setBlowAccumulator(accumulator);

          if (accumulator >= 100) {
            accumulator = 0; // reset
            setBlowAccumulator(100);
            cooldownFrames = 30; // 30 frames pause (= 500ms cooldown) to celebrate candle extinctions!
            
            // Snuff out oldest lit candle
            setCandles((prev) => {
              const activeIdx = prev.findIndex((c) => c.lit);
              if (activeIdx !== -1) {
                const updated = [...prev];
                updated[activeIdx].lit = false;
                playSparkleSound();
                
                // Immediate check for transition
                const allOut = updated.every((c) => !c.lit);
                if (allOut && !isFinishedRef.current) {
                  isFinishedRef.current = true;
                  setTimeout(() => {
                    stopMicrophone();
                    onAllCandlesExtinguished();
                  }, 300);
                }
                
                return updated;
              }
              return prev;
            });
          }
        } else {
          // Decays if they stop blowing
          accumulator = Math.max(0, accumulator - 1.5);
          setBlowAccumulator(accumulator);
        }

        animationFrameRef.current = requestAnimationFrame(detectBlow);
      };

      detectBlow();
    } catch (err: any) {
      console.error("Microphone access failed", err);
      setMicError("Microphone is blocked or unsupported in this device/iframe. Use the 'Manual Blow' button!");
      setMicActive(false);
    }
  };

  useEffect(() => {
    return () => {
      stopMicrophone();
    };
  }, []);

  const litCount = candles.filter(c => c.lit).length;

  return (
    <div id="birthday-cake-screen" className="flex flex-col items-center justify-center p-6 w-full max-w-lg mx-auto z-10">
      <div className="text-center mb-8">
        <span className="px-3 py-1 text-[10px] font-semibold tracking-[0.3em] text-[#a88a8a] uppercase bg-[#fdf2f0] border border-[#f0e4e2] rounded-full inline-block">
          Birthday Ritual Stage 🎂
        </span>
        <h1 className="font-serif text-3xl md:text-4xl text-[#4a3434] font-bold mt-3 leading-tight italic">
          Make a Romantic Wish
        </h1>
        <p className="text-sm font-sans text-[#8b6f6f] mt-2 max-w-sm mx-auto italic">
          "Blow on your microphone to extinguish the birthday candles and reveal your secret gift box!"
        </p>
      </div>

      {/* Interactive Birthday Cake Vector Display */}
      <div className="relative h-64 w-64 flex items-center justify-center select-none my-6">
        {/* Soft magical glow under cake */}
        <div className="absolute bottom-4 w-48 h-12 bg-rose-200/20 rounded-full blur-xl animate-pulse" />

        {/* 3D Looking Cake Assembly */}
        <div className="absolute bottom-8 w-52 flex flex-col items-center">
          {/* Cake Candles */}
          <div className="absolute -top-12 flex justify-center w-full z-10">
            {candles.map((candle, idx) => (
              <div
                key={candle.id}
                className="absolute transition-all duration-300"
                style={{ transform: `translateX(${candle.offset}px)` }}
              >
                {/* Candle Flame / Smoke */}
                <AnimatePresence>
                  {candle.lit ? (
                    <motion.div
                      id={`candle-flame-${candle.id}`}
                      initial={{ scale: 0, y: 5 }}
                      animate={{ 
                        scale: [1, 1.15, 1, 1.2, 1],
                        y: [0, -2, 1, -1, 0],
                        skewX: [0, 4, -4, 2, 0]
                      }}
                      exit={{ scale: 0, opacity: 0, y: -10 }}
                      transition={{ 
                        repeat: Infinity,
                        duration: 1.5,
                        ease: "easeInOut"
                      }}
                      className="absolute -top-6 left-[3px] w-3 h-6 bg-gradient-to-t from-amber-400 via-orange-500 to-rose-500 rounded-full blur-[1px] origin-bottom shadow-[0_0_10px_#f97316]"
                    >
                      {/* Innermost warm core */}
                      <div className="absolute bottom-1 left-[3px] w-1.5 h-3 bg-amber-100 rounded-full" />
                    </motion.div>
                  ) : (
                    // Smoke trace when extinguished
                    <motion.div
                      initial={{ opacity: 0.7, y: -4, x: 0, scale: 0.8 }}
                      animate={{ opacity: 0, y: -25, x: [0, 10, -5, 5], scale: 1.8 }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                      className="absolute -top-6 left-[4px] w-2 h-4 bg-gray-400/65 rounded-full blur-[2px]"
                    />
                  )}
                </AnimatePresence>

                {/* Candle Stick */}
                <div className="w-2.5 h-10 bg-gradient-to-r from-rose-300 via-pink-300 to-rose-300 rounded-t-sm shadow-sm relative">
                  {/* Stripes */}
                  <div className="absolute top-2 left-0 w-full h-1 bg-white/40 transform -skew-y-12" />
                  <div className="absolute top-5 left-0 w-full h-1 bg-white/40 transform -skew-y-12" />
                  <div className="absolute top-8 left-0 w-full h-1 bg-white/40 transform -skew-y-12" />
                  {/* Black wick */}
                  <div className="absolute -top-1 left-[3px] w-0.5 h-1.5 bg-gray-700" />
                </div>
              </div>
            ))}
          </div>

          {/* Tier 3 (Top Cream) */}
          <div className="w-32 h-10 bg-rose-50/90 border border-[#f0e4e2] rounded-t-lg relative z-8 shadow-sm flex items-end">
            <div className="absolute top-0 w-full h-3 bg-white rounded-t-lg opacity-85" />
            {/* Strawberry Cream drips */}
            <div className="absolute top-3 inset-x-0 flex justify-between px-1">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="w-4 h-3 bg-white rounded-b-full shadow-inner animate-pulse" style={{ animationDelay: `${i*100}ms` }} />
              ))}
            </div>
          </div>

          {/* Tier 2 (Middle Chocolate/Vanilla) */}
          <div className="w-44 h-12 bg-pink-50/80 border border-[#f0e4e2] relative z-6 -mt-1 shadow-sm">
            <div className="absolute top-0 w-full h-2.5 bg-rose-200/40" />
            {/* Golden sprinkles decals */}
            <div className="absolute inset-0 flex justify-around items-center opacity-70">
              <span className="w-1.5 h-1 bg-yellow-400 rounded-full transform rotate-45" />
              <span className="w-1.5 h-1 bg-rose-400 rounded-full transform -rotate-12" />
              <span className="w-1.5 h-1 bg-blue-300 rounded-full transform rotate-12" />
              <span className="w-1.5 h-1 bg-yellow-400 rounded-full transform -rotate-45" />
              <span className="w-1.5 h-1 bg-white rounded-full transform rotate-90" />
            </div>
            {/* Icing ribbon */}
            <div className="absolute bottom-0 w-full h-2 bg-gradient-to-r from-[#e5d1cf] to-rose-200/60" />
          </div>

          {/* Tier 1 (Base Tier) */}
          <div className="w-52 h-14 bg-[#fffaf8] border border-[#f0e4e2] rounded-b-lg relative z-4 -mt-1 shadow-md">
            <div className="absolute top-0 w-full h-3 bg-[#f0e4e2]/40" />
            <div className="absolute top-4 w-full h-1 bg-white/50" />
            {/* Cute Cream blobs on base */}
            <div className="absolute -top-3 inset-x-0 flex justify-around px-2 z-10 pointer-events-none">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="w-4 h-4 bg-white border border-[#f0e4e2] rounded-full shadow-sm" />
              ))}
            </div>
            {/* Tiny candle light indicator */}
            <div className="absolute bottom-3 inset-x-0 text-center font-serif text-[11px] font-semibold text-[#a88a8a] tracking-wider">
              {litCount > 0 ? `${litCount} Wishes Left ✨` : "All Wishes Snuffed! 🎉"}
            </div>
          </div>

          {/* Gorgeous Ceramic Plate */}
          <div className="w-60 h-3 bg-gradient-to-r from-gray-200/60 to-gray-100/60 border-b border-gray-300/40 rounded-full shadow-sm -mt-1 relative z-2" />
        </div>
      </div>

      {/* Control Actions & Audio Amplitude Feedback */}
      <div className="w-full bg-white/85 backdrop-blur-md border border-[#f0e4e2] p-5 rounded-2xl shadow-md flex flex-col gap-4 mt-2">
        <div className="flex items-center justify-between gap-2">
          {/* Microphone Activation Button */}
          {micActive ? (
            <button
              id="stop-mic-btn"
              onClick={stopMicrophone}
              className="flex items-center gap-2 px-4 py-2 bg-[#fdf2f0] text-[#a88a8a] border border-[#f0e4e2] font-medium text-xs rounded-full hover:bg-rose-50/40 transition-colors cursor-pointer"
            >
              <MicOff className="w-4 h-4" /> Stop Mic
            </button>
          ) : (
            <button
              id="start-mic-btn"
              onClick={startMicrophone}
              className="flex items-center gap-2 px-4 py-2 bg-[#4a3434] text-[#fffaf8] font-medium text-xs rounded-full hover:bg-[#5d4444] transition-colors shadow-sm cursor-pointer"
            >
              <Mic className="w-4 h-4" /> Use Microphone 🎙️
            </button>
          )}

          {/* Manual Blowing Alternative Action */}
          <button
            id="manual-blow-btn"
            onClick={handleManualBlow}
            className="flex items-center gap-2 px-4 py-2 bg-[#c19a96] text-white font-medium text-xs rounded-full hover:bg-[#b08b87] transition-colors shadow-sm cursor-pointer"
          >
            <Wind className="w-4 h-4" /> Simulate Blow 💨
          </button>
        </div>

        {/* Breath Analyzer Progress Bar */}
        {micActive && (
          <div className="w-full bg-[#fdf2f0]/60 p-4 rounded-xl border border-[#f0e4e2] flex flex-col gap-3">
            {/* Dynamic Status / Instructions Indicator */}
            <div className="text-center py-2 px-3 bg-white border border-[#f0e4e2] rounded-lg shadow-inner">
              <span className="text-xs font-semibold text-[#4a3434] inline-block">
                {blowAccumulator === 0 ? (
                  <span className="flex items-center justify-center gap-1.5 text-[#8b6f6f]">
                    <Wind className="w-4 h-4 text-[#c19a96] animate-pulse" /> Blow steadily into mic to start filling the bar!
                  </span>
                ) : blowAccumulator < 45 ? (
                  <span className="flex items-center justify-center gap-1.5 text-[#4a3434]">
                    💨 Blow more to reach the bar to extinguish the candle!
                  </span>
                ) : blowAccumulator < 85 ? (
                  <span className="flex items-center justify-center gap-1.5 text-[#4a3434] font-bold animate-pulse">
                    🔥 Keep blowing more! Over halfway there...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-1.5 text-[#c19a96] font-bold animate-bounce">
                    ✨ SO CLOSE! Blow just a tiny bit more to snuff it!
                  </span>
                )}
              </span>
            </div>

            {/* Target Progress Bar */}
            <div className="relative">
              <div className="flex justify-between items-center text-[10px] uppercase tracking-wider text-[#a88a8a] font-bold mb-1 font-mono">
                <span>Blow Progress</span>
                <span>{Math.round(blowAccumulator)}% / 100%</span>
              </div>
              
              {/* Outer bar containing slot */}
              <div className="w-full bg-[#e5d1cf]/40 h-5 rounded-full p-1 border border-[#f0e4e2]/60 shadow-inner relative overflow-hidden">
                {/* Active Filling Bar */}
                <motion.div
                  className="h-full rounded-full bg-[#c19a96]"
                  style={{ width: `${blowAccumulator}%` }}
                  animate={{ 
                    backgroundColor: blowAccumulator > 75 
                      ? "#4a3434" 
                      : blowAccumulator > 40 
                        ? "#a88a8a" 
                        : "#c19a96"
                  }}
                  transition={{ duration: 0.1 }}
                />
                
                {/* Target Pin / Line Indicator at 100% */}
                <div className="absolute right-0 top-0 h-full w-1 bg-[#4a3434]" />
              </div>
            </div>

            {/* Small audio feedback loop indicator */}
            <div className="flex items-center justify-between border-t border-[#f0e4e2]/60 pt-2 text-[10px] text-[#a88a8a] font-mono">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#c19a96] animate-spin" /> 
                Mic Level: {Math.round(micVolume * 100)}%
              </span>
              <span className="text-[9px] opacity-75">Sensitivity Threshold: 22%</span>
            </div>
            <p className="text-[10px] text-[#8b6f6f] text-center mt-1 font-sans leading-tight italic">
              Tip: Blow directly and steadily into your microphone (near your keyboard or headset/webcam)!
            </p>
          </div>
        )}

        {/* Display mic errors and helper */}
        {micError && (
          <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg border border-rose-150 leading-snug">
            {micError}
          </p>
        )}

        {/* Simple Helper Info */}
        <div className="flex items-start gap-2 text-xs text-gray-400 mt-1 leading-normal border-t border-gray-100 pt-3">
          <HelpCircle className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
          <span>If microphone prompts are blocked, click <b>"Simulate Blow"</b> directly above to snuff individual flames manually and advance!</span>
        </div>
      </div>
    </div>
  );
}
