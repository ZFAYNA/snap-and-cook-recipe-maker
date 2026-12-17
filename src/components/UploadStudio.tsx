import React, { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Minus, Plus, RefreshCw, Trash2, UtensilsCrossed } from "lucide-react";
import { DietaryPreference, SpiceLevel, TimeAvailable } from "../types/recipe";

export const HERO_BACKDROP_URL =
  "/src/assets/images/hero_culinary_backdrop_1797498894128.jpg";

const CUISINE_OPTIONS = [
  { value: "auto", label: "Chef's Choice (Auto)" },
  { value: "Italian", label: "Italian" },
  { value: "Mediterranean", label: "Mediterranean" },
  { value: "Indian", label: "Indian" },
  { value: "Mexican", label: "Mexican" },
  { value: "Chinese", label: "Chinese" },
  { value: "Japanese", label: "Japanese" },
  { value: "Thai", label: "Thai" },
  { value: "American", label: "American" },
  { value: "French", label: "French" },
  { value: "Middle Eastern", label: "Middle Eastern" },
];

const DIETARY_OPTIONS: { value: DietaryPreference; label: string }[] = [
  { value: "any", label: "Any" },
  { value: "veg", label: "Veg" },
  { value: "non-veg", label: "Non-Veg" },
  { value: "vegan", label: "Vegan" },
];

const SPICE_OPTIONS: { value: SpiceLevel; label: string }[] = [
  { value: "mild", label: "Mild" },
  { value: "medium", label: "Medium" },
  { value: "hot", label: "Hot" },
  { value: "fire", label: "Fire 🔥" },
];

const TIME_OPTIONS: { value: TimeAvailable; label: string }[] = [
  { value: "any", label: "Any Time" },
  { value: "15", label: "15 Mins" },
  { value: "30", label: "30 Mins" },
  { value: "60", label: "60+ Mins" },
];

interface UploadStudioProps {
  selectedImageUrl: string | null;
  selectedFileName: string | null;
  dietary: DietaryPreference;
  servings: number;
  cuisine: string;
  spiceLevel: SpiceLevel;
  timeAvailable: TimeAvailable;
  isLoading: boolean;
  errorMessage: string | null;
  onImageSelected: (file: File) => void;
  onClearImage: () => void;
  onDietaryChange: (dietary: DietaryPreference) => void;
  onServingsChange: (servings: number) => void;
  onCuisineChange: (cuisine: string) => void;
  onSpiceChange: (spice: SpiceLevel) => void;
  onTimeChange: (time: TimeAvailable) => void;
  onGenerate: () => void;
}

export function UploadStudio({
  selectedImageUrl,
  selectedFileName,
  dietary,
  servings,
  cuisine,
  spiceLevel,
  timeAvailable,
  isLoading,
  errorMessage,
  onImageSelected,
  onClearImage,
  onDietaryChange,
  onServingsChange,
  onCuisineChange,
  onSpiceChange,
  onTimeChange,
  onGenerate,
}: UploadStudioProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith("image/")) {
      setInlineError("Please upload a valid image file (JPEG, PNG, WebP, GIF).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setInlineError("Image is larger than 8MB. Please select a smaller photo or compress it.");
      return;
    }
    setInlineError(null);
    onImageSelected(file);
  };

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const file = items[i].getAsFile();
          if (file) {
            const dt = new DataTransfer();
            dt.items.add(file);
            handleFiles(dt.files);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <section
      id="upload-studio"
      className="no-print relative overflow-hidden border-b border-[#E7DEC8]/80 dark:border-[#2C241E]"
    >
      {/* Subtle culinary linen & saffron editorial backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src={HERO_BACKDROP_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-25 dark:opacity-12"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FBF8F3]/80 via-[#FBF8F3]/90 to-[#FBF8F3] dark:from-[#14110F]/85 dark:via-[#14110F]/92 dark:to-[#14110F]" />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20">
        {/* Soft Saffron Radial Glow Behind Headline */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 w-[650px] h-[300px] bg-gradient-to-tr from-amber-500/20 via-orange-500/15 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* Floating Tilted Food Photos at Desktop Edges (Hidden below lg) */}
        <div className="hidden lg:block absolute top-16 left-2 w-28 h-28 rounded-2xl overflow-hidden shadow-xl border-2 border-white/80 dark:border-white/20 rotate-[-6deg] animate-pulse pointer-events-none">
          <img
            src="/src/assets/images/sample_saffron_pasta_1797498894949.jpg"
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="hidden lg:block absolute top-24 right-2 w-28 h-28 rounded-2xl overflow-hidden shadow-xl border-2 border-white/80 dark:border-white/20 rotate-[8deg] animate-pulse pointer-events-none">
          <img
            src="/src/assets/images/sample_vegan_bowl_1797498895289.jpg"
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Hero Header */}
        <div className="relative mx-auto max-w-2xl text-center mb-10">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#9A4A06] dark:text-[#F59E0B] mb-3">
            Visual Culinary Studio
          </p>
          <h1
            className="font-serif font-semibold tracking-tight text-[#1F1A15] dark:text-[#F7F1E8] text-balance leading-[1.12]"
            style={{ fontSize: "clamp(2.3rem, 4.5vw, 3.75rem)" }}
          >
            Snap a dish or pantry counter, cook like a chef.
          </h1>
          <p className="mt-4 text-base sm:text-[17px] leading-relaxed text-[#5C4F43] dark:text-[#C2B6A9] max-w-xl mx-auto">
            Drop or paste any food photo below. We identify what is on your table
            and compose a tailored, kitchen-tested recipe with measurements,
            steps, tips, and nutrition.
          </p>

          {/* 3 Small Trust Chips under subtitle */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-[#7C6D5F] dark:text-[#A39689]">
            <span className="rounded-full border border-[#E2D6C3] dark:border-[#382E27] bg-white/70 dark:bg-[#1E1916]/80 px-3 py-1">
              Any cuisine
            </span>
            <span aria-hidden="true">·</span>
            <span className="rounded-full border border-[#E2D6C3] dark:border-[#382E27] bg-white/70 dark:bg-[#1E1916]/80 px-3 py-1">
              Diet-aware
            </span>
            <span aria-hidden="true">·</span>
            <span className="rounded-full border border-[#E2D6C3] dark:border-[#382E27] bg-white/70 dark:bg-[#1E1916]/80 px-3 py-1">
              Nutrition included
            </span>
          </div>
        </div>

        {/* Central Glassmorphic Drag & Drop Card */}
        <div className="mx-auto max-w-3xl rounded-3xl border border-[#E5D9C5]/90 dark:border-[#3A3029] bg-white/80 dark:bg-[#1E1916]/85 backdrop-blur-2xl shadow-[0_24px_60px_-20px_rgba(68,42,14,0.16)] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)] p-6 sm:p-8 transition-all duration-200">
          {/* Dropzone */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Upload a food or ingredient photo by clicking, dropping, or pasting from clipboard"
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragging(false);
            }}
            onDrop={handleDrop}
            className={`group relative flex flex-col items-center justify-center rounded-2xl border-2 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
              isDragging
                ? "border-solid border-[#D97706] bg-[#FEF3C7]/60 dark:bg-[#78350F]/35 scale-[1.01]"
                : selectedImageUrl
                  ? "border-solid border-[#DFD2BC] dark:border-[#3F342D] bg-[#FAF6EE]/80 dark:bg-[#171310]/80 p-4 sm:p-6"
                  : "border-dashed border-[#D9CBB5] dark:border-[#42362E] bg-[#FAF6EE]/70 dark:bg-[#181411]/70 hover:border-[#D97706] dark:hover:border-[#F59E0B] px-6 py-10 sm:py-12"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => handleFiles(e.target.files)}
            />

            {selectedImageUrl ? (
              <div className="flex w-full flex-col sm:flex-row items-center gap-6">
                <div className="relative h-48 w-full sm:h-44 sm:w-60 shrink-0 overflow-hidden rounded-2xl border border-[#E5D9C5] dark:border-[#3A3029] bg-[#EFE6D8] dark:bg-[#26201C] shadow-md">
                  <img
                    src={selectedImageUrl}
                    alt={selectedFileName || "Selected food preview"}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col items-center sm:items-start text-center sm:text-left min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A4A06] dark:text-[#F59E0B]">
                    Photo Ready
                  </p>
                  <p className="mt-1 font-serif text-xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6] truncate max-w-full">
                    {selectedFileName || "Selected culinary photo"}
                  </p>
                  <p className="mt-1.5 text-sm text-[#6B5E52] dark:text-[#B8ACA0]">
                    Customize your dietary, serving, and spice filters below.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD0BC] dark:border-[#42362E] bg-white dark:bg-[#251F1B] px-3.5 py-2 text-xs font-semibold text-[#3A3026] dark:text-[#EAE0D5] hover:border-[#D97706] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Change</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onClearImage();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/30 px-3.5 py-2 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center">
                <div className={`mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EADBC2] dark:border-[#3F342C] bg-white dark:bg-[#241E1A] text-[#B45309] dark:text-[#F59E0B] shadow-sm ${isDragging ? "animate-bounce" : "group-hover:scale-105"} transition-transform duration-200`}>
                  <ImagePlus className="h-7 w-7" aria-hidden="true" />
                </div>
                <p className="font-serif text-xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
                  {isDragging ? "Drop your photo here!" : "Drop photo, click to browse, or paste (Ctrl+V)"}
                </p>
                <p className="mt-1.5 text-sm text-[#6B5E52] dark:text-[#B8ACA0]">
                  Supports JPG, PNG, WebP, GIF up to 8MB
                </p>
                <div className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#9A4A06] dark:text-[#F59E0B]">
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Finished dishes, restaurant plates, or raw groceries</span>
                </div>
              </div>
            )}
          </div>

          {/* Inline Validation Error */}
          {inlineError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-800 dark:text-amber-200"
            >
              {inlineError}
            </div>
          )}

          {/* Filter Grid: 2-Column Layout on desktop with well-spaced pills and padding */}
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Left Column: Dietary Preference & Spice Level */}
            <div className="space-y-4">
              {/* Dietary Filter */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5C4F43] dark:text-[#B8ACA0] mb-2">
                  Dietary Preference
                </label>
                <div
                  role="group"
                  aria-label="Dietary preference"
                  className="grid grid-cols-4 gap-1.5 rounded-2xl border border-[#E5D9C5] dark:border-[#382E27] bg-[#F5EFE6]/80 dark:bg-[#161210] p-1.5"
                >
                  {DIETARY_OPTIONS.map((opt) => {
                    const active = dietary === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onDietaryChange(opt.value)}
                        className={`rounded-xl px-3 py-2 text-xs font-medium transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                          active
                            ? "bg-white dark:bg-[#2B241F] text-[#9A4A06] dark:text-[#FBBF24] shadow-sm font-semibold"
                            : "text-[#6B5E52] dark:text-[#A39689] hover:text-[#1F1A15] dark:hover:text-[#F5EFE6]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Spice Level Filter */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5C4F43] dark:text-[#B8ACA0] mb-2">
                  Spice Level
                </label>
                <div
                  role="group"
                  aria-label="Spice level"
                  className="grid grid-cols-4 gap-1.5 rounded-2xl border border-[#E5D9C5] dark:border-[#382E27] bg-[#F5EFE6]/80 dark:bg-[#161210] p-1.5"
                >
                  {SPICE_OPTIONS.map((opt) => {
                    const active = spiceLevel === opt.value;
                    const isFire = opt.value === "fire";
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onSpiceChange(opt.value)}
                        className={`rounded-xl px-3 py-2 text-xs font-medium transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                          active
                            ? isFire
                              ? "bg-red-600 text-white dark:bg-red-700 shadow-md ring-2 ring-red-400/60 font-bold animate-pulse"
                              : "bg-white dark:bg-[#2B241F] text-[#9A4A06] dark:text-[#FBBF24] shadow-sm font-semibold"
                            : "text-[#6B5E52] dark:text-[#A39689] hover:text-[#1F1A15] dark:hover:text-[#F5EFE6]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Servings, Time Available & Cuisine */}
            <div className="space-y-4">
              {/* Servings Stepper */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5C4F43] dark:text-[#B8ACA0] mb-2">
                  Servings ({servings})
                </label>
                <div className="flex h-[46px] items-center justify-between rounded-2xl border border-[#E5D9C5] dark:border-[#382E27] bg-[#F5EFE6]/80 dark:bg-[#161210] px-3">
                  <button
                    type="button"
                    aria-label="Decrease servings"
                    disabled={servings <= 1}
                    onClick={() => onServingsChange(Math.max(1, servings - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-[#5C4F43] dark:text-[#C2B6A9] hover:bg-white dark:hover:bg-[#2B241F] disabled:opacity-35 transition-colors cursor-pointer"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="text-sm font-semibold tabular-nums text-[#1F1A15] dark:text-[#F5EFE6]">
                    {servings} {servings === 1 ? "serving" : "servings"}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase servings"
                    disabled={servings >= 12}
                    onClick={() => onServingsChange(Math.min(12, servings + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-[#5C4F43] dark:text-[#C2B6A9] hover:bg-white dark:hover:bg-[#2B241F] disabled:opacity-35 transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Time Available / Cuisine Row */}
              <div className="grid grid-cols-2 gap-3">
                {/* Time Available Filter */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5C4F43] dark:text-[#B8ACA0] mb-2">
                    Max Time
                  </label>
                  <select
                    value={timeAvailable}
                    onChange={(e) => onTimeChange(e.target.value as TimeAvailable)}
                    className="h-[46px] w-full rounded-2xl border border-[#E5D9C5] dark:border-[#382E27] bg-[#F5EFE6]/80 dark:bg-[#161210] px-3 text-xs font-medium text-[#1F1A15] dark:text-[#F5EFE6] focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-[#D97706]/30 cursor-pointer"
                  >
                    {TIME_OPTIONS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Cuisine Select */}
                <div>
                  <label
                    htmlFor="cuisine-select"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5C4F43] dark:text-[#B8ACA0] mb-2"
                  >
                    Cuisine Style
                  </label>
                  <select
                    id="cuisine-select"
                    value={cuisine}
                    onChange={(e) => onCuisineChange(e.target.value)}
                    className="h-[46px] w-full rounded-2xl border border-[#E5D9C5] dark:border-[#382E27] bg-[#F5EFE6]/80 dark:bg-[#161210] px-3 text-xs font-medium text-[#1F1A15] dark:text-[#F5EFE6] focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-[#D97706]/30 cursor-pointer"
                  >
                    {CUISINE_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200"
            >
              {errorMessage}
            </div>
          )}

          {/* Primary Action Row with solid saffron-to-terracotta gradient button */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-[#EFE6D8] dark:border-[#322A24]">
            <p className="text-xs text-[#7C6D5F] dark:text-[#A39689]">
              {!selectedImageUrl ? (
                <span className="text-amber-700 dark:text-amber-400 font-medium">Add a photo first to craft your recipe.</span>
              ) : (
                <span>Photo loaded · Ready to craft recipe.</span>
              )}
            </p>
            <button
              type="button"
              disabled={!selectedImageUrl || isLoading}
              onClick={onGenerate}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl font-semibold text-sm px-7 py-3.5 shadow-lg transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D97706] ${
                !selectedImageUrl || isLoading
                  ? "bg-[#EAE4DC] dark:bg-[#25201C] text-[#8C7B6B] dark:text-[#8C7B6B] border border-[#DDD4C5] dark:border-[#382E27] cursor-not-allowed shadow-none"
                  : "bg-gradient-to-r from-[#D97706] to-[#B45309] hover:from-[#C26605] hover:to-[#9E3E07] text-white shadow-amber-600/25 hover:-translate-y-0.5"
              }`}
            >
              {!selectedImageUrl ? (
                <ImagePlus className="h-4 w-4 opacity-60" aria-hidden="true" />
              ) : (
                <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isLoading ? "Crafting Recipe..." : "Craft Recipe"}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
