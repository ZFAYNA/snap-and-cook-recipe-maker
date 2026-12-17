import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { GeneratedRecipe, PrepTask } from "../types/recipe";

interface CookModeModalProps {
  recipe: GeneratedRecipe;
  onClose: () => void;
}

export function CookModeModal({ recipe, onClose }: CookModeModalProps) {
  // Combine Step 0 (Prep Tasks) + Regular Steps
  const prepItems: PrepTask[] = recipe.prep || [];
  const hasPrep = prepItems.length > 0;

  const totalStages = (hasPrep ? 1 : 0) + (recipe.steps?.length || 0);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(300);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  const wakeLockRef = useRef<any>(null);

  // Screen Wake Lock API
  useEffect(() => {
    let activeLock: any = null;
    const requestWakeLock = async () => {
      if ("wakeLock" in navigator) {
        try {
          activeLock = await (navigator as any).wakeLock.request("screen");
          wakeLockRef.current = activeLock;
        } catch {
          // Wake lock not granted
        }
      }
    };
    requestWakeLock();

    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
      }
    };
  }, []);

  // Set default timer duration when changing steps
  useEffect(() => {
    if (currentIndex === 0 && hasPrep) {
      setTimerSeconds(10 * 60); // 10 mins for prep
    } else {
      const stepIdx = hasPrep ? currentIndex - 1 : currentIndex;
      const step = recipe.steps[stepIdx];
      let secs = 300;
      if (step?.durationMin && step.durationMin > 0) {
        secs = step.durationMin * 60;
      } else if (step?.duration) {
        const m = step.duration.match(/(\d+)/);
        if (m) secs = parseInt(m[1], 10) * 60;
      }
      setTimerSeconds(secs);
    }
    setIsTimerRunning(false);
    window.speechSynthesis?.cancel();
    setIsPlayingAudio(false);
  }, [currentIndex, hasPrep, recipe.steps]);

  // Step countdown timer effect with soft chime
  useEffect(() => {
    let interval: number | undefined;
    if (isTimerRunning && timerSeconds > 0) {
      interval = window.setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            playSoftChime();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds]);

  const playSoftChime = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.5);
    } catch {
      // AudioContext blocked
    }
  };

  // Web Speech API narration
  const toggleSpeech = (textToSpeak: string) => {
    if (!("speechSynthesis" in window)) return;
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 0.95;
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  // Keyboard navigation (Arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Space") {
        e.preventDefault();
        if (currentIndex < totalStages - 1) setCurrentIndex((p) => p + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (currentIndex > 0) setCurrentIndex((p) => p - 1);
      } else if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, totalStages, onClose]);

  const progressPercent = ((currentIndex + 1) / totalStages) * 100;

  let currentTitle = "";
  let currentInstruction = "";
  let currentHeat = "";
  let currentCue = "";

  if (currentIndex === 0 && hasPrep) {
    currentTitle = "Step 0: Prep Station & Mise en Place";
    currentInstruction = prepItems.map((p) => `• ${p.task}: ${p.ingredient} (${p.technique}, ${p.sizeDetail}) - ${p.durationMin}m`).join("\n");
  } else {
    const sIdx = hasPrep ? currentIndex - 1 : currentIndex;
    const st = recipe.steps[sIdx];
    currentTitle = `Step ${st.stepNumber}: ${st.title}`;
    currentInstruction = st.instruction;
    currentHeat = st.heatLevel ? `Heat: ${st.heatLevel.toUpperCase()}` : "";
    currentCue = st.donenessCue ? `Doneness Cue: ${st.donenessCue}` : "";
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cook Mode"
      className="fixed inset-0 z-50 flex flex-col bg-[#14110F] text-[#F5EFE6] select-none"
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between border-b border-[#2C241E] px-6 py-4 bg-[#1B1613]">
        <div className="flex items-center gap-4 min-w-0">
          <span className="font-serif text-lg font-bold tracking-tight truncate text-[#F7F1E8]">
            {recipe.name}
          </span>
          <span className="rounded-full bg-[#2E251F] px-3 py-1 text-xs font-medium tabular-nums text-[#FBBF24]">
            Stage {currentIndex + 1} of {totalStages}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => toggleSpeech(`${currentTitle}. ${currentInstruction}`)}
            className={`inline-flex items-center gap-1.5 rounded-xl border border-[#3E342C] px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              isPlayingAudio ? "bg-[#B45309] text-white" : "bg-[#201A16] text-[#EAE0D5] hover:border-[#D97706]"
            }`}
          >
            {isPlayingAudio ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span>{isPlayingAudio ? "Stop Reading" : "Read Aloud"}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Exit Cook Mode"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#3E342C] bg-[#201A16] text-[#EAE0D5] hover:border-red-500 hover:text-red-400 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-[#201A16]">
        <div
          className="h-full bg-gradient-to-r from-[#D97706] to-[#FBBF24] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 max-w-4xl mx-auto w-full text-center">
        {/* Plate-shaped circular progress ring around step number */}
        <div className="relative mb-8 flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#3E342C] bg-[#1B1613] shadow-2xl">
          <svg className="absolute inset-0 h-full w-full -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="44"
              stroke="currentColor"
              strokeWidth="4"
              fill="transparent"
              className="text-[#D97706]"
              strokeDasharray={276}
              strokeDashoffset={276 - (276 * progressPercent) / 100}
              strokeLinecap="round"
            />
          </svg>
          <span className="font-serif text-3xl font-bold tabular-nums text-[#FBBF24]">
            {currentIndex + 1}
          </span>
        </div>

        <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#F7F1E8] tracking-tight text-balance">
          {currentTitle}
        </h2>

        <p className="mt-6 text-lg sm:text-2xl leading-relaxed text-[#D5C9BC] max-w-2xl whitespace-pre-line">
          {currentInstruction}
        </p>

        {(currentHeat || currentCue) && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {currentHeat && (
              <span className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-1.5 text-xs font-bold text-amber-300 uppercase tracking-widest">
                {currentHeat}
              </span>
            )}
            {currentCue && (
              <span className="rounded-xl border border-orange-500/40 bg-orange-500/10 px-4 py-1.5 text-xs font-semibold text-orange-300">
                {currentCue}
              </span>
            )}
          </div>
        )}

        {/* Built-in Step Timer */}
        <div className="mt-10 rounded-2xl border border-[#3E342C] bg-[#1B1613] px-8 py-5 flex flex-col sm:flex-row items-center gap-6 shadow-xl">
          <div className="font-mono text-4xl sm:text-5xl font-bold tabular-nums text-[#FBBF24]">
            {Math.floor(timerSeconds / 60)}:{String(timerSeconds % 60).padStart(2, "0")}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsTimerRunning((p) => !p)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white px-5 py-2.5 text-xs font-bold transition-colors cursor-pointer shadow-md"
            >
              {isTimerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{isTimerRunning ? "Pause Timer" : "Start Timer"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsTimerRunning(false);
                setTimerSeconds(300);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#3E342C] bg-[#201A16] hover:border-[#D97706] text-[#EAE0D5] px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Controls */}
      <div className="flex items-center justify-between border-t border-[#2C241E] px-6 py-5 bg-[#1B1613]">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((p) => Math.max(0, p - 1))}
          className="inline-flex items-center gap-2 rounded-xl border border-[#3E342C] bg-[#201A16] px-5 py-3 text-sm font-semibold text-[#EAE0D5] hover:border-[#D97706] disabled:opacity-30 transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous Step</span>
        </button>

        <span className="text-xs text-[#A39689] hidden sm:inline">
          Use ← → arrow keys to navigate
        </span>

        <button
          type="button"
          disabled={currentIndex === totalStages - 1}
          onClick={() => setCurrentIndex((p) => Math.min(totalStages - 1, p + 1))}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97706] to-[#B45309] hover:from-[#C26605] hover:to-[#9E3E07] px-6 py-3 text-sm font-bold text-white shadow-lg disabled:opacity-30 transition-all cursor-pointer"
        >
          <span>Next Step</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
