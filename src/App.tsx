/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";
import { Header } from "./components/Header";
import { NotFoodCard } from "./components/NotFoodCard";
import { RecipeLoader } from "./components/RecipeLoader";
import { RecipeMagazineCard } from "./components/RecipeMagazineCard";
import { SampleDish, SampleGallery } from "./components/SampleGallery";
import { UploadStudio } from "./components/UploadStudio";
import {
  AnalyzeRecipeResponse,
  DietaryPreference,
  SavedRecipeEntry,
  SpiceLevel,
  TimeAvailable,
} from "./types/recipe";

const THEME_STORAGE_KEY = "snapcook_theme";
const SAVED_STORAGE_KEY = "snapcook_saved_recipes";

async function fileToOptimizedDataUrl(
  file: File
): Promise<{ dataUrl: string; mimeType: string }> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });

  return new Promise<{ dataUrl: string; mimeType: string }>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1024; // Compress to max 1024px longest edge
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve({ dataUrl: rawDataUrl, mimeType: file.type || "image/jpeg" });
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const jpegUrl = canvas.toDataURL("image/jpeg", 0.8); // JPEG quality 0.8
      resolve({ dataUrl: jpegUrl, mimeType: "image/jpeg" });
    };
    img.onerror = () => {
      resolve({ dataUrl: rawDataUrl, mimeType: file.type || "image/jpeg" });
    };
    img.src = rawDataUrl;
  });
}

async function urlToDataUrl(
  url: string
): Promise<{ dataUrl: string; mimeType: string }> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Could not load sample image.");
  }
  const blob = await response.blob();
  const mimeType = blob.type || "image/jpeg";
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not encode sample image."));
    reader.readAsDataURL(blob);
  });
  return { dataUrl, mimeType };
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark") return true;
    if (saved === "light") return false;
    return false;
  });

  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [selectedMimeType, setSelectedMimeType] = useState<string>("image/jpeg");
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const [dietary, setDietary] = useState<DietaryPreference>("any");
  const [servings, setServings] = useState<number>(2);
  const [cuisine, setCuisine] = useState<string>("auto");
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>("medium");
  const [timeAvailable, setTimeAvailable] = useState<TimeAvailable>("any");

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeRecipeResponse | null>(null);
  const [resultImageUrl, setResultImageUrl] = useState<string | null>(null);

  const [savedRecipes, setSavedRecipes] = useState<SavedRecipeEntry[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedRecipeEntry[]) : [];
    } catch {
      return [];
    }
  });

  const resultRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // Ignore
    }
  }, [isDark]);

  const persistSavedRecipes = useCallback((next: SavedRecipeEntry[]) => {
    setSavedRecipes(next);
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
    } catch {
      try {
        window.localStorage.setItem(
          SAVED_STORAGE_KEY,
          JSON.stringify(next.slice(0, 6))
        );
      } catch {
        // Ignore
      }
    }
  }, []);

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const analyzePhoto = useCallback(
    async (
      imageDataUrl: string,
      mimeType: string,
      options?: {
        dietary?: DietaryPreference;
        servings?: number;
        cuisine?: string;
        spiceLevel?: SpiceLevel;
        timeAvailable?: TimeAvailable;
      }
    ) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setErrorMessage(null);
      setResult(null);
      setResultImageUrl(imageDataUrl);

      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);

      // 55 second timeout on client fetch
      const timeoutId = window.setTimeout(() => {
        controller.abort();
      }, 55000);

      try {
        const res = await fetch("/api/analyze-recipe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: imageDataUrl,
            mimeType,
            dietaryPreference: options?.dietary ?? dietary,
            servings: options?.servings ?? servings,
            cuisine: options?.cuisine ?? cuisine,
            spiceLevel: options?.spiceLevel ?? spiceLevel,
            timeAvailable: options?.timeAvailable ?? timeAvailable,
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        let payload: any = null;
        try {
          payload = await res.json();
        } catch {
          // non-json
        }

        if (!res.ok) {
          throw new Error(
            payload?.error || `Server responded with status ${res.status}`
          );
        }

        setResult(payload as AnalyzeRecipeResponse);
      } catch (err: unknown) {
        clearTimeout(timeoutId);
        const errorObj = err as { name?: string; message?: string };
        if (errorObj?.name === "AbortError" || errorObj?.message?.includes("aborted")) {
          setErrorMessage("Recipe generation took too long (timed out after 55s). Please try again or use another photo.");
        } else {
          setErrorMessage(
            errorObj?.message || "Unable to analyze that photo right now. Please try another image or try again."
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [cuisine, dietary, servings, spiceLevel, timeAvailable]
  );

  const handleImageSelected = async (file: File) => {
    setErrorMessage(null);
    setResult(null);
    try {
      const { dataUrl, mimeType } = await fileToOptimizedDataUrl(file);
      setSelectedImageUrl(dataUrl);
      setSelectedMimeType(mimeType);
      setSelectedFileName(file.name);
    } catch {
      setErrorMessage("Could not read that image file. Please try another photo.");
    }
  };

  const handleClearImage = () => {
    setSelectedImageUrl(null);
    setSelectedFileName(null);
    setErrorMessage(null);
  };

  const handleGenerate = () => {
    if (!selectedImageUrl || isLoading) return;
    analyzePhoto(selectedImageUrl, selectedMimeType);
  };

  const handleSelectSample = async (sample: SampleDish) => {
    if (isLoading) return;
    setErrorMessage(null);
    try {
      const { dataUrl, mimeType } = await urlToDataUrl(sample.imageUrl);
      setSelectedImageUrl(dataUrl);
      setSelectedMimeType(mimeType);
      setSelectedFileName(sample.title);
      await analyzePhoto(dataUrl, mimeType);
    } catch {
      setErrorMessage("Unable to load the sample dish right now. Please try uploading your own photo.");
    }
  };

  const handleTryAnother = () => {
    setResult(null);
    setErrorMessage(null);
    setSelectedImageUrl(null);
    setSelectedFileName(null);
    scrollToElement("upload-studio");
  };

  const currentSavedId =
    result?.isFood && result.recipe
      ? `${result.recipe.name}__${result.recipe.servings}`
      : null;

  const isCurrentSaved = currentSavedId
    ? savedRecipes.some((item) => item.id === currentSavedId)
    : false;

  const handleToggleSave = () => {
    if (!result?.isFood || !result.recipe || !resultImageUrl || !currentSavedId) {
      return;
    }
    if (isCurrentSaved) {
      persistSavedRecipes(
        savedRecipes.filter((item) => item.id !== currentSavedId)
      );
    } else {
      const newEntry: SavedRecipeEntry = {
        id: currentSavedId,
        savedAt: new Date().toISOString(),
        imageDataUrl: resultImageUrl,
        detectedSummary: result.detectedSummary,
        recipe: result.recipe,
      };
      persistSavedRecipes([newEntry, ...savedRecipes].slice(0, 12));
    }
  };

  const handleLoadSavedRecipe = (entry: SavedRecipeEntry) => {
    setErrorMessage(null);
    setSelectedImageUrl(entry.imageDataUrl);
    setSelectedFileName(entry.recipe.name);
    setResultImageUrl(entry.imageDataUrl);
    setResult({
      isFood: true,
      detectedSummary: entry.detectedSummary,
      recipe: entry.recipe,
    });
    window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleDeleteSavedRecipe = (id: string) => {
    persistSavedRecipes(savedRecipes.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F3] text-[#1F1A15] dark:bg-[#14110F] dark:text-[#F5EFE6] transition-colors duration-200">
      <Header
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onNavigateSection={scrollToElement}
        savedCount={savedRecipes.length}
      />

      <main className="flex-1 max-w-[1200px] w-full mx-auto">
        <UploadStudio
          selectedImageUrl={selectedImageUrl}
          selectedFileName={selectedFileName}
          dietary={dietary}
          servings={servings}
          cuisine={cuisine}
          spiceLevel={spiceLevel}
          timeAvailable={timeAvailable}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onImageSelected={handleImageSelected}
          onClearImage={handleClearImage}
          onDietaryChange={setDietary}
          onServingsChange={setServings}
          onCuisineChange={setCuisine}
          onSpiceChange={setSpiceLevel}
          onTimeChange={setTimeAvailable}
          onGenerate={handleGenerate}
        />

        <div ref={resultRef} className="scroll-mt-16">
          {isLoading && <RecipeLoader />}

          {!isLoading && errorMessage && (
            <div className="mx-auto max-w-2xl px-4 py-12">
              <div
                role="alert"
                className="rounded-3xl border border-red-200 dark:border-red-900/50 bg-red-50/80 dark:bg-red-950/40 p-8 text-center shadow-lg backdrop-blur-md"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-300">
                  <AlertCircle className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-red-900 dark:text-red-200">
                  Recipe Generation Error
                </h3>
                <p className="mt-2.5 text-sm text-red-800 dark:text-red-300 leading-relaxed">
                  {errorMessage}
                </p>
                <p className="mt-1.5 text-xs text-red-700/80 dark:text-red-400/80 italic">
                  Retrying usually works within a minute.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {selectedImageUrl && (
                    <button
                      type="button"
                      onClick={handleGenerate}
                      className="rounded-xl bg-red-700 hover:bg-red-800 text-white px-5 py-2.5 text-xs font-semibold shadow transition-colors cursor-pointer"
                    >
                      Retry Generation
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleTryAnother}
                    className="rounded-xl border border-red-300 dark:border-red-800 bg-white dark:bg-red-900/40 px-5 py-2.5 text-xs font-semibold text-red-900 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-900/60 transition-colors cursor-pointer"
                  >
                    Try Another Photo
                  </button>
                </div>
              </div>
            </div>
          )}

          {!isLoading && result && !result.isFood && (
            <NotFoodCard
              imageUrl={resultImageUrl}
              detectedSummary={result.detectedSummary}
              message={result.notFoodMessage || ""}
              onTryAnother={handleTryAnother}
            />
          )}

          {!isLoading && result?.isFood && result.recipe && resultImageUrl && (
            <RecipeMagazineCard
              recipe={result.recipe}
              detectedSummary={result.detectedSummary}
              imageUrl={resultImageUrl}
              isSaved={isCurrentSaved}
              currentServings={servings}
              onToggleSave={handleToggleSave}
              onTryAnother={handleTryAnother}
            />
          )}
        </div>

        <SampleGallery
          isLoading={isLoading}
          savedRecipes={savedRecipes}
          onSelectSample={handleSelectSample}
          onLoadSavedRecipe={handleLoadSavedRecipe}
          onDeleteSavedRecipe={handleDeleteSavedRecipe}
        />
      </main>

      <footer className="no-print border-t border-[#E7DEC8]/80 dark:border-[#322A24] bg-[#F7F2E8]/70 dark:bg-[#110E0C]">
        <div className="mx-auto flex max-w-[1200px] flex-col md:flex-row items-center justify-between gap-4 px-4 py-8 sm:px-6 text-xs text-[#7C6D5F] dark:text-[#9D9084]">
          <div className="flex flex-wrap items-center gap-3 text-center md:text-left">
            <span className="font-serif text-base font-semibold text-[#1F1A15] dark:text-[#F5EFE6] whitespace-nowrap shrink-0">
              Snap &amp; Cook
            </span>
            <span className="hidden md:inline" aria-hidden="true">·</span>
            <span className="whitespace-nowrap">Visual Recipe Studio</span>
          </div>

          <p className="text-center md:text-left text-[11px] text-[#8C7B6B] dark:text-[#8C7B6B]">
            Crafted for home cooks · Measurements and nutrition estimates are approximate.
          </p>

          <nav aria-label="Footer navigation" className="flex items-center gap-6 text-xs font-medium">
            <button
              type="button"
              onClick={() => scrollToElement("upload-studio")}
              className="hover:text-[#1F1A15] dark:hover:text-[#F5EFE6] transition-colors cursor-pointer whitespace-nowrap"
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => scrollToElement("sample-gallery")}
              className="hover:text-[#1F1A15] dark:hover:text-[#F5EFE6] transition-colors cursor-pointer whitespace-nowrap"
            >
              Gallery
            </button>
            <button
              type="button"
              onClick={() => scrollToElement("saved-cookbook")}
              className="hover:text-[#1F1A15] dark:hover:text-[#F5EFE6] transition-colors cursor-pointer whitespace-nowrap"
            >
              Cookbook
            </button>
          </nav>
        </div>
      </footer>
    </div>
  );
}
