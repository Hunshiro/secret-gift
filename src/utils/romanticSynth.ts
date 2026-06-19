// Procedural Romantic Melody Generator using Web Audio API
// Generates warm, echoing, music-box-like lullaby chords in real-time.

class RomanticSynth {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private timerId: any = null;
  private masterGain: GainNode | null = null;
  private chords = [
    // C Major 7 / 9
    [130.81, 196.00, 261.63, 329.63, 392.00, 493.88, 523.25], // C3, G3, C4, E4, G4, B4, C5
    // F Major 7 / 9
    [174.61, 261.63, 349.23, 440.00, 523.25, 659.25, 698.46], // F3, C4, F4, A4, C5, E5, F5
    // G Major 6 / add9
    [196.00, 293.66, 392.00, 493.88, 587.33, 739.99, 783.99], // G3, D4, G4, B4, D5, F#5, G5
    // A Minor 7 / 9
    [110.00, 220.00, 293.66, 349.23, 440.00, 523.25, 659.25]  // A2, A3, D4, F4, A4, C5, E5
  ];

  private currentChordIndex = 0;
  private stepIndex = 0;

  constructor() {}

  public init() {
    if (this.ctx) return;
    
    // Create audio context
    const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
    this.ctx = new AudioContextClass();
  }

  public start() {
    this.init();
    if (!this.ctx) return;
    if (this.isPlaying) return;

    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    this.isPlaying = true;

    // Create a master bus
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(0.35, this.ctx.currentTime + 1.5); // Warm fade-in

    // Create a delay effect to give a magical, echoing cathedral/hall vibe
    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.value = 0.45; // 450ms echo

    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.45; // Sweet feedback decay

    // Connect delay cycle
    delay.connect(feedback);
    feedback.connect(delay);

    // Create a low-pass filter to remove harsh high frequencies (makes it warm, velvet, comforting)
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1000, this.ctx.currentTime);

    // Master connections
    // synth -> filter -> masterGain -> destination
    // synth -> delay -> masterGain -> destination
    filter.connect(this.masterGain);
    delay.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // Scheduler loop - schedules soft notes over time
    let time = this.ctx.currentTime;
    let index = 0;

    const playNote = (pitch: number, when: number, duration: number) => {
      if (!this.ctx || !this.isPlaying) return;

      // 1. Warm Triangle oscillator for the core music box chime
      const osc = this.ctx.createOscillator();
      // 2. Soft Sine oscillator for a beautiful deep bell body
      const osc2 = this.ctx.createOscillator();
      
      const noteGain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(pitch, when);

      osc2.type = "sine";
      osc2.frequency.setValueAtTime(pitch * 2, when); // Sweet octave multiplier

      // Gentle envelope: Instant attack, long exponential release
      noteGain.gain.setValueAtTime(0, when);
      noteGain.gain.linearRampToValueAtTime(0.08, when + 0.05); // low volume to keep it soft
      noteGain.gain.exponentialRampToValueAtTime(0.001, when + duration);

      osc.connect(noteGain);
      osc2.connect(noteGain);
      noteGain.connect(filter);
      noteGain.connect(delay); // split to delay for the gorgeous feedback shadow

      osc.start(when);
      osc2.start(when);
      
      osc.stop(when + duration);
      osc2.stop(when + duration);
    };

    const scheduleTokens = () => {
      if (!this.ctx || !this.isPlaying) return;

      const lookAhead = 0.5; // schedule 500ms in advance
      while (time < this.ctx.currentTime + lookAhead) {
        // Change chord every 8 steps (about 3.2 seconds)
        if (index % 8 === 0) {
          this.currentChordIndex = Math.floor(index / 8) % this.chords.length;
        }

        const activeChord = this.chords[this.currentChordIndex];
        
        // Pick notes in an arpeggiated movement
        // We use a predefined pattern of indexes (e.g., 0, 3, 1, 4, 2, 5, 3, 6)
        const pattern = [0, 2, 4, 3, 5, 1, 6, 2];
        const noteIndex = pattern[index % pattern.length];
        const pitch = activeChord[noteIndex];

        // Trigger occasional lower harmony root note for deep emotional support
        if (index % 8 === 0) {
          const bassPitch = activeChord[0] / 2; // one octave below base
          playNote(bassPitch, time, 2.5);
        }

        // Trigger main melody note
        playNote(pitch, time, 1.8);

        // Advance time
        time += 0.40; // 400ms step
        index++;
      }
    };

    // Run scheduler
    this.timerId = setInterval(scheduleTokens, 200);
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }

    if (this.masterGain && this.ctx) {
      try {
        const time = this.ctx.currentTime;
        // Fade out nicely
        this.masterGain.gain.cancelScheduledValues(time);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, time);
        this.masterGain.gain.linearRampToValueAtTime(0, time + 0.5);
        setTimeout(() => {
          if (this.masterGain) {
            this.masterGain.disconnect();
          }
        }, 600);
      } catch (e) {
        console.error(e);
      }
    }
  }

  public getStatus() {
    return this.isPlaying;
  }
}

export const romanticSynth = new RomanticSynth();
export default romanticSynth;
