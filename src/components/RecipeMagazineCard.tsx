import { useEffect, useState } from "react";
import {
  Bookmark,
  Check,
  ChefHat,
  Copy,
  FileDown,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Timer,
} from "lucide-react";
import { GeneratedRecipe } from "../types/recipe";
import { CookModeModal } from "./CookModeModal";
import { PrepStation } from "./PrepStation";
import { RecipeVideoSection } from "./RecipeVideoSection";

interface RecipeMagazineCardProps {
  recipe: GeneratedRecipe;
  detectedSummary: string;
  imageUrl: string;
  isSaved: boolean;
  currentServings: number;
  onToggleSave: () => void;
  onTryAnother: () => void;
}

function scaleAmount(amountStr: string, baseServings: number, targetServings: number): string {
  if (!baseServings || baseServings <= 0 || baseServings === targetServings) {
    return amountStr;
  }
  const ratio = targetServings / baseServings;

  return amountStr.replace(/(\d+(?:\.\d+)?|\d+\/\d+|\d+-\d+)/g, (match) => {
    if (match.includes("-")) {
      const parts = match.split("-").map((p) => parseFloat(p));
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        const scaledMin = Math.round(parts[0] * ratio * 10) / 10;
        const scaledMax = Math.round(parts[1] * ratio * 10) / 10;
        return `${scaledMin}-${scaledMax}`;
      }
      return match;
    }
    if (match.includes("/")) {
      const [num, den] = match.split("/").map((p) => parseFloat(p));
      if (!isNaN(num) && !isNaN(den) && den !== 0) {
        const val = (num / den) * ratio;
        if (Math.abs(val - 0.5) < 0.08) return "1/2";
        if (Math.abs(val - 0.25) < 0.08) return "1/4";
        if (Math.abs(val - 0.75) < 0.08) return "3/4";
        if (Math.abs(val - 0.33) < 0.08) return "1/3";
        if (Math.abs(val - 0.66) < 0.08) return "2/3";
        return String(Math.round(val * 10) / 10);
      }
      return match;
    }
    const num = parseFloat(match);
    if (isNaN(num)) return match;
    const scaled = num * ratio;
    return scaled >= 10 ? Math.round(scaled).toString() : (Math.round(scaled * 10) / 10).toString();
  });
}

function formatRecipeAsText(recipe: GeneratedRecipe): string {
  const lines: string[] = [
    recipe.name.toUpperCase(),
    recipe.subtitle,
    "",
    `${recipe.cuisine} | ${recipe.dietary} | ${recipe.difficulty}`,
    `Prep: ${recipe.prepTime} | Cook: ${recipe.cookTime} | Total: ${recipe.totalTime} | Servings: ${recipe.servings}`,
    "",
    "EQUIPMENT",
    ...(recipe.equipment || []).map((e) => `- ${e.name}${e.note ? ` (${e.note})` : ""}`),
    "",
    "MISE EN PLACE PREP",
    ...(recipe.prep || []).map((p) => `- ${p.task}: ${p.ingredient} [${p.technique}] (${p.durationMin}m)`),
    "",
    "INGREDIENTS",
    ...recipe.ingredients.map(
      (ing) => `- ${ing.amount} ${ing.item}${ing.note ? ` (${ing.note})` : ""}`
    ),
    "",
    "PREPARATION STEPS",
    ...recipe.steps.map(
      (step) =>
        `${String(step.stepNumber).padStart(2, "0")}. ${step.title}${step.duration ? ` (${step.duration})` : ""}\n    ${step.instruction}${step.heatLevel ? ` [Heat: ${step.heatLevel}]` : ""}`
    ),
    "",
    "CHEF'S TIPS",
    ...recipe.chefTips.map((tip) => `* ${tip}`),
    "",
    "SMART SUBSTITUTIONS",
    ...(recipe.substitutions || []).map((sub) => `* ${sub}`),
    "",
    "NUTRITION (PER SERVING)",
    `Calories: ${recipe.nutrition.calories} | Protein: ${recipe.nutrition.protein} | Carbs: ${recipe.nutrition.carbs} | Fat: ${recipe.nutrition.fat} | Fiber: ${recipe.nutrition.fiber}`,
  ];
  return lines.join("\n");
}

export function RecipeMagazineCard({
  recipe,
  detectedSummary,
  imageUrl,
  isSaved,
  currentServings,
  onToggleSave,
  onTryAnother,
}: RecipeMagazineCardProps) {
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [activeTimerStep, setActiveTimerStep] = useState<number | null>(null);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [cookModeOpen, setCookModeOpen] = useState<boolean>(false);

  const baseServings = recipe.servings || 2;

  useEffect(() => {
    setCheckedIngredients({});
    setCompletedSteps({});
    setCopied(false);
    setShared(false);
    setActiveTimerStep(null);
    setIsTimerRunning(false);
  }, [recipe.name, currentServings]);

  useEffect(() => {
    let interval: number | undefined;
    if (isTimerRunning && timerSecondsLeft > 0) {
      interval = window.setInterval(() => {
        setTimerSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [isTimerRunning, timerSecondsLeft]);

  const startStepTimer = (stepNumber: number, durationStr?: string) => {
    let seconds = 300;
    if (durationStr) {
      const matchNum = durationStr.match(/(\d+)/);
      if (matchNum) {
        const val = parseInt(matchNum[1], 10);
        if (durationStr.toLowerCase().includes("hour") || durationStr.toLowerCase().includes("hr")) {
          seconds = val * 3600;
        } else {
          seconds = val * 60;
        }
      }
    }
    setActiveTimerStep(stepNumber);
    setTimerSecondsLeft(seconds);
    setIsTimerRunning(true);
  };

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleStep = (stepNumber: number) => {
    setCompletedSteps((prev) => ({ ...prev, [stepNumber]: !prev[stepNumber] }));
  };

  const checkedCount = Object.values(checkedIngredients).filter(Boolean).length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatRecipeAsText(recipe));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const el = document.createElement("textarea");
      el.value = formatRecipeAsText(recipe);
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: recipe.name,
      text: `${recipe.subtitle} — Recipe by Snap & Cook`,
      url: window.location.href,
    };
    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        setShared(true);
        window.setTimeout(() => setShared(false), 2200);
        return;
      } catch {
        // Fallback
      }
    }
    handleCopy();
  };

  const handleSavePdf = () => {
    window.print();
  };

  // Flavour Fingerprint radar chart calculations (6 axes: sweet, salty, sour, bitter, umami, spicy)
  const fp = recipe.flavourProfile || { sweet: 5, salty: 5, sour: 5, bitter: 2, umami: 6, spicy: 4 };
  const axes = [
    { label: "Sweet", val: fp.sweet },
    { label: "Salty", val: fp.salty },
    { label: "Sour", val: fp.sour },
    { label: "Bitter", val: fp.bitter },
    { label: "Umami", val: fp.umami },
    { label: "Spicy", val: fp.spicy },
  ];
  const center = 50;
  const radius = 35;
  const points = axes.map((ax, i) => {
    const angle = (Math.PI * 2 / axes.length) * i - Math.PI / 2;
    const r = (ax.val / 10) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return `${x},${y}`;
  }).join(" ");

  return (
    <section
      id="recipe-result"
      aria-label="Generated recipe"
      className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 relative"
    >
      {/* Cook Mode Modal Overlay */}
      {cookModeOpen && (
        <CookModeModal recipe={recipe} onClose={() => setCookModeOpen(false)} />
      )}

      {/* Action Toolbar */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCookModeOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97706] to-[#B45309] hover:from-[#C26605] hover:to-[#9E3E07] px-4 py-2 text-xs font-bold text-white shadow-md transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Start Cook Mode</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DFD2BC] dark:border-[#3D322A] bg-white dark:bg-[#1E1916] px-4 py-2 text-xs font-semibold text-[#2E261F] dark:text-[#EFE6DA] hover:border-[#D97706] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#B45309]" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DFD2BC] dark:border-[#3D322A] bg-white dark:bg-[#1E1916] px-4 py-2 text-xs font-semibold text-[#2E261F] dark:text-[#EFE6DA] hover:border-[#D97706] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {shared ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Shared</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-[#B45309]" />
                <span>Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSavePdf}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DFD2BC] dark:border-[#3D322A] bg-white dark:bg-[#1E1916] px-4 py-2 text-xs font-semibold text-[#2E261F] dark:text-[#EFE6DA] hover:border-[#D97706] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileDown className="h-3.5 w-3.5 text-[#B45309]" />
            <span>Save as PDF</span>
          </button>

          <button
            type="button"
            onClick={onToggleSave}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isSaved
                ? "border-[#D97706] bg-[#FEF3C7]/70 dark:bg-[#78350F]/40 text-[#92400E] dark:text-[#FCD34D]"
                : "border-[#DFD2BC] dark:border-[#3D322A] bg-white dark:bg-[#1E1916] text-[#2E261F] dark:text-[#EFE6DA] hover:border-[#D97706]"
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`} />
            <span>{isSaved ? "Saved to Cookbook" : "Save Recipe"}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onTryAnother}
          className="inline-flex items-center gap-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Try Another Image</span>
        </button>
      </div>

      {/* Sticky Mini Table of Contents on Desktop */}
      <nav aria-label="Recipe sections" className="no-print hidden lg:flex items-center gap-4 mb-6 rounded-2xl border border-[#E5D9C5] dark:border-[#362C25] bg-white/90 dark:bg-[#1B1613]/90 backdrop-blur-md px-6 py-3.5 shadow-sm sticky top-20 z-30">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#9A4A06] dark:text-[#F59E0B]">
          Jump to:
        </span>
        <a href="#prep-station-section" className="text-xs font-medium text-[#5C4F43] dark:text-[#C5B8AA] hover:text-[#B45309]">Prep Station</a>
        <span>·</span>
        <a href="#ingredients-section" className="text-xs font-medium text-[#5C4F43] dark:text-[#C5B8AA] hover:text-[#B45309]">Ingredients</a>
        <span>·</span>
        <a href="#method-section" className="text-xs font-medium text-[#5C4F43] dark:text-[#C5B8AA] hover:text-[#B45309]">Method</a>
        <span>·</span>
        <a href="#video-section" className="text-xs font-medium text-[#5C4F43] dark:text-[#C5B8AA] hover:text-[#B45309]">Video</a>
        <span>·</span>
        <a href="#nutrition-section" className="text-xs font-medium text-[#5C4F43] dark:text-[#C5B8AA] hover:text-[#B45309]">Nutrition</a>
      </nav>

      {/* Active Timer Pill Bar if timer running */}
      {activeTimerStep !== null && (
        <div className="no-print mb-4 flex items-center justify-between rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 px-5 py-3 text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-3">
            <Timer className="h-5 w-5 animate-spin text-[#B45309]" />
            <span className="text-sm font-semibold">
              Step {activeTimerStep} Timer:{" "}
              <span className="font-mono tabular-nums">
                {Math.floor(timerSecondsLeft / 60)}m {String(timerSecondsLeft % 60).padStart(2, "0")}s
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsTimerRunning((prev) => !prev)}
              className="rounded-lg bg-amber-200/80 px-3 py-1 text-xs font-semibold cursor-pointer"
            >
              {isTimerRunning ? "Pause" : "Resume"}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTimerStep(null);
                setIsTimerRunning(false);
              }}
              className="text-xs font-medium underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Restaurant Chef's Ticket Header Style Card */}
      <article className="print-container overflow-hidden rounded-3xl border border-[#E5D9C5] dark:border-[#362C25] bg-[#FFFDF9] dark:bg-[#1B1613] shadow-2xl relative">
        {/* Perforated top edge decorative styling */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-[#D97706]/40 to-transparent border-b border-dashed border-[#D97706]/40" />

        {/* Ticket Header Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE6D8] dark:border-[#2E251F] px-6 sm:px-10 py-4 bg-[#FAF5EC] dark:bg-[#201A16] text-xs font-mono text-[#7C6D5F] dark:text-[#A39689]">
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#1F1A15] dark:text-[#F5EFE6]">
              TICKET #{Math.floor(1000 + Math.random() * 9000)}
            </span>
            <span>·</span>
            <span>{new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
          </div>
          <div className="flex items-center gap-3">
            {/* Ink-stamp style diet badge */}
            <span className="rounded-lg border-2 border-dashed border-[#9A4A06] dark:border-[#F59E0B] px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest text-[#9A4A06] dark:text-[#F59E0B] rotate-[-2deg]">
              {recipe.dietary}
            </span>
          </div>
        </div>

        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border-b border-[#EFE6D8] dark:border-[#2E251F]">
          <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.06em] mb-2">
                <span className="rounded-md border border-[#EADBC2] dark:border-[#4A3B2C] bg-[#FAF4E8] dark:bg-[#271F19] px-2.5 py-1 text-[#9A4A06] dark:text-[#FBBF24]">
                  {recipe.cuisine}
                </span>
                <span className="text-[#7C6D5F] dark:text-[#9D9084] pl-1">
                  · {recipe.difficulty}
                </span>
              </div>

              {/* Dish Title with Hand-drawn SVG Underline */}
              <div>
                <h2
                  className="font-serif font-bold tracking-tight text-[#1F1A15] dark:text-[#F7F1E8] text-balance leading-[1.12]"
                  style={{ fontSize: "clamp(1.9rem, 3.2vw, 2.85rem)" }}
                >
                  {recipe.name}
                </h2>
                <svg className="w-48 h-3 text-[#D97706] mt-1 opacity-80" viewBox="0 0 200 12" fill="none" aria-hidden="true">
                  <path d="M2 9C50 3 150 3 198 9C140 10 60 10 2 9Z" fill="currentColor" />
                </svg>
              </div>

              <p className="mt-3.5 font-serif italic text-lg leading-relaxed text-[#5C4F43] dark:text-[#C5B8AA]">
                {recipe.subtitle}
              </p>

              {detectedSummary && (
                <p className="mt-3 text-xs text-[#7C6D5F] dark:text-[#9D9084]">
                  Identified from photo: {detectedSummary}
                </p>
              )}
            </div>

            {/* Flavour Fingerprint Radar Chart in Header */}
            <div className="mt-6 flex items-center gap-5 rounded-2xl border border-[#EFE6D8] dark:border-[#2E251F] bg-[#FAF5EC]/60 dark:bg-[#1E1916] p-4">
              <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
                  <polygon points="50,15 80,32 80,68 50,85 20,68 20,32" fill="none" stroke="currentColor" className="text-[#D97706]/30" strokeWidth="1" />
                  <polygon points="50,32 65,41 65,59 50,68 35,59 35,41" fill="none" stroke="currentColor" className="text-[#D97706]/20" strokeWidth="1" />
                  <polygon points={points} fill="rgba(217, 119, 6, 0.25)" stroke="#D97706" strokeWidth="2" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9A4A06] dark:text-[#F59E0B]">
                  Flavour Fingerprint
                </p>
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-medium text-[#5C4F43] dark:text-[#C5B8AA]">
                  <span>Sweet: <strong className="text-[#1F1A15] dark:text-white">{fp.sweet}</strong></span>
                  <span>Salty: <strong className="text-[#1F1A15] dark:text-white">{fp.salty}</strong></span>
                  <span>Sour: <strong className="text-[#1F1A15] dark:text-white">{fp.sour}</strong></span>
                  <span>Umami: <strong className="text-[#1F1A15] dark:text-white">{fp.umami}</strong></span>
                  <span>Spicy: <strong className="text-[#1F1A15] dark:text-white">{fp.spicy}</strong></span>
                </div>
              </div>
            </div>

            {/* 4-Column Culinary Telemetry Strip */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[#EFE6D8] dark:border-[#2E251F] pt-6">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#857566]">Prep Time</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-[#1F1A15] dark:text-[#F5EFE6]">{recipe.prepTime}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#857566]">Cook Time</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-[#1F1A15] dark:text-[#F5EFE6]">{recipe.cookTime}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#857566]">Total Time</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-[#9A4A06]">{recipe.totalTime}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#857566]">Yield</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-[#1F1A15] dark:text-[#F5EFE6]">{currentServings} servings</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#EFE6D8] dark:bg-[#241E1A]">
            <img src={imageUrl} alt={recipe.name} referrerPolicy="no-referrer" className="h-full w-full object-cover lg:absolute lg:inset-0" />
          </div>
        </div>

        {/* Prep Station Section BEFORE Cooking Steps */}
        <div id="prep-station-section" className="p-6 sm:p-10 border-b border-[#EFE6D8] dark:border-[#2E251F]">
          <PrepStation
            equipment={recipe.equipment || []}
            prepTasks={recipe.prep || []}
            prepTimeline={recipe.prepTimeline || []}
          />
        </div>

        {/* Two-Column Magazine Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Rail: Ingredient Checklist & Nutrition */}
          <div id="ingredients-section" className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#EFE6D8] dark:border-[#2E251F] p-6 sm:p-9 bg-[#FCF9F4] dark:bg-[#171310]">
            <div className="flex items-baseline justify-between gap-2 mb-5">
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
                  Ingredients
                </h3>
                <p className="text-xs text-[#7C6D5F] dark:text-[#A39689] mt-0.5">
                  Amounts scaled for {currentServings} servings
                </p>
              </div>
              <span className="text-xs font-medium tabular-nums text-[#7C6D5F]">
                {checkedCount} of {recipe.ingredients.length} prepped
              </span>
            </div>

            <ul className="divide-y divide-[#EFE6D8]/80 dark:divide-[#2A221C]">
              {recipe.ingredients.map((ing, idx) => {
                const isChecked = !!checkedIngredients[idx];
                const scaledAmt = scaleAmount(ing.amount, baseServings, currentServings);
                return (
                  <li key={`${ing.item}-${idx}`} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => toggleIngredient(idx)}
                      aria-pressed={isChecked}
                      className="group flex w-full items-start gap-3 text-left py-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309] rounded-md"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          isChecked
                            ? "border-[#B45309] bg-[#B45309] text-white"
                            : "border-[#CFC1AA] dark:border-[#4A3E35] bg-white dark:bg-[#231D18]"
                        }`}
                      >
                        {isChecked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </span>
                      <span
                        className={`text-[15px] leading-snug transition-opacity ${
                          isChecked ? "line-through opacity-50 text-[#7C6D5F]" : "text-[#2A221B] dark:text-[#EAE0D5]"
                        }`}
                      >
                        <span className="font-semibold tabular-nums text-[#1F1A15] dark:text-[#F7F1E8]">
                          {scaledAmt}
                        </span>{" "}
                        {ing.item}
                        {ing.note && <span className="text-[#7C6D5F]">, {ing.note}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Per-Serving Nutrition Table */}
            <div id="nutrition-section" className="print-break-avoid mt-9 rounded-2xl border border-[#E7DEC8] dark:border-[#342B24] bg-white dark:bg-[#1E1916] p-5">
              <div className="flex items-baseline justify-between mb-3.5">
                <h4 className="font-serif text-base font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
                  Nutrition
                </h4>
                <span className="text-[11px] uppercase tracking-[0.1em] text-[#857566]">Per Serving</span>
              </div>
              <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
                <div className="flex items-baseline justify-between border-b border-[#F2ECE1] dark:border-[#2C241E] pb-1.5">
                  <dt className="text-[#6B5E52]">Calories</dt>
                  <dd className="font-semibold tabular-nums text-[#1F1A15] dark:text-[#F5EFE6]">{recipe.nutrition.calories}</dd>
                </div>
                <div className="flex items-baseline justify-between border-b border-[#F2ECE1] dark:border-[#2C241E] pb-1.5">
                  <dt className="text-[#6B5E52]">Protein</dt>
                  <dd className="font-semibold tabular-nums text-[#1F1A15] dark:text-[#F5EFE6]">{recipe.nutrition.protein}</dd>
                </div>
                <div className="flex items-baseline justify-between border-b border-[#F2ECE1] dark:border-[#2C241E] pb-1.5">
                  <dt className="text-[#6B5E52]">Carbs</dt>
                  <dd className="font-semibold tabular-nums text-[#1F1A15] dark:text-[#F5EFE6]">{recipe.nutrition.carbs}</dd>
                </div>
                <div className="flex items-baseline justify-between border-b border-[#F2ECE1] dark:border-[#2C241E] pb-1.5">
                  <dt className="text-[#6B5E52]">Fat</dt>
                  <dd className="font-semibold tabular-nums text-[#1F1A15] dark:text-[#F5EFE6]">{recipe.nutrition.fat}</dd>
                </div>
                <div className="col-span-2 flex items-baseline justify-between pt-0.5">
                  <dt className="text-[#6B5E52]">Dietary Fiber</dt>
                  <dd className="font-semibold tabular-nums text-[#1F1A15] dark:text-[#F5EFE6]">{recipe.nutrition.fiber}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right Rail: Oversized Numerals Method & Chef's Tips */}
          <div id="method-section" className="lg:col-span-7 p-6 sm:p-9">
            <div className="flex items-baseline justify-between gap-2 mb-6">
              <h3 className="font-serif text-xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
                Preparation Method
              </h3>
              <span className="no-print text-xs text-[#7C6D5F]">
                Tap step to check off · Click timer to track
              </span>
            </div>

            <ol className="space-y-6">
              {recipe.steps.map((step) => {
                const done = !!completedSteps[step.stepNumber];
                const isTimingThis = activeTimerStep === step.stepNumber;
                return (
                  <li key={step.stepNumber} className="print-break-avoid">
                    <div
                      className={`w-full text-left rounded-3xl border p-5 sm:p-6 transition-all ${
                        done
                          ? "border-[#E5D9C5]/70 dark:border-[#2E261F] bg-[#FAF6EE]/60 dark:bg-[#171310]/60 opacity-60"
                          : "border-[#E7DEC8] dark:border-[#342B24] bg-[#FCF9F4]/60 dark:bg-[#211B17] hover:border-[#D97706]/60"
                      }`}
                    >
                      <div className="flex items-start gap-4 sm:gap-6">
                        {/* Oversized Playfair Numerals for steps */}
                        <button
                          type="button"
                          onClick={() => toggleStep(step.stepNumber)}
                          className={`font-serif text-3xl sm:text-4xl font-bold tabular-nums leading-none pt-0.5 select-none cursor-pointer ${
                            done ? "text-[#9A4A06]/50" : "text-[#B45309] dark:text-[#F59E0B]"
                          }`}
                        >
                          {String(step.stepNumber).padStart(2, "0")}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => toggleStep(step.stepNumber)}
                              className={`text-base font-semibold text-left cursor-pointer ${
                                done ? "line-through text-[#7C6D5F]" : "text-[#1F1A15] dark:text-[#F7F1E8]"
                              }`}
                            >
                              {step.title}
                            </button>
                            <div className="flex items-center gap-2">
                              {step.heatLevel && (
                                <span className="rounded-lg bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300 uppercase">
                                  {step.heatLevel} heat
                                </span>
                              )}
                              {step.duration && (
                                <button
                                  type="button"
                                  title="Start timer for this step"
                                  onClick={() => startStepTimer(step.stepNumber, step.duration)}
                                  className={`no-print inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                                    isTimingThis
                                      ? "bg-[#B45309] text-white"
                                      : "bg-[#EFE6D8] dark:bg-[#2A221C] text-[#5C4F43] dark:text-[#C2B6A9] hover:bg-[#D97706] hover:text-white"
                                  }`}
                                >
                                  <Timer className="h-3.5 w-3.5" />
                                  <span>{step.duration}</span>
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="mt-2.5 text-[15px] leading-relaxed text-[#433930] dark:text-[#D5C9BC]">
                            {step.instruction}
                          </p>

                          {step.donenessCue && (
                            <p className="mt-3 text-xs font-medium text-[#9A4A06] dark:text-[#FBBF24] bg-[#FAF4E8] dark:bg-[#271F19] rounded-xl px-3 py-2 border border-[#EADBC2] dark:border-[#42362E]">
                              🎯 <strong>Doneness cue:</strong> {step.donenessCue}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Smart Substitutions Box */}
            {recipe.substitutions && recipe.substitutions.length > 0 && (
              <div className="print-break-avoid mt-8 rounded-3xl border border-[#D6C4A5] dark:border-[#423528] bg-[#F5EFE6]/80 dark:bg-[#1E1916] p-6">
                <div className="flex items-center gap-2.5 mb-3">
                  <Sparkles className="h-4 w-4 text-[#B45309]" />
                  <h4 className="font-serif text-lg font-semibold text-[#1F1A15] dark:text-[#F7F1E8]">
                    Pantry Substitutions
                  </h4>
                </div>
                <ul className="space-y-2 text-sm leading-relaxed text-[#5C4F43] dark:text-[#C8BCB0]">
                  {recipe.substitutions.map((sub, index) => (
                    <li key={index} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B45309]" />
                      <span>{sub}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Chef's Tips Editorial Box */}
            {recipe.chefTips.length > 0 && (
              <div className="print-break-avoid mt-6 rounded-3xl border border-[#EAD5AE] dark:border-[#523A1C] bg-[#FDF7EB] dark:bg-[#231B12] p-6">
                <div className="flex items-center gap-2.5 mb-3">
                  <ChefHat className="h-4 w-4 text-[#B45309]" />
                  <h4 className="font-serif text-lg font-semibold text-[#1F1A15] dark:text-[#F7F1E8]">
                    Chef&apos;s Kitchen Notes
                  </h4>
                </div>
                <ul className="space-y-2.5 text-sm leading-relaxed text-[#4E4032] dark:text-[#D8CBB8]">
                  {recipe.chefTips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B45309]" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Recipe Video Section (Hidden in print via no-print) */}
        <div id="video-section" className="no-print p-6 sm:p-10 border-t border-[#EFE6D8] dark:border-[#2E251F] bg-[#FAF5EC]/50 dark:bg-[#15110E]">
          <RecipeVideoSection recipeName={recipe.name} cuisine={recipe.cuisine} />
        </div>
      </article>
    </section>
  );
}
