import { useEffect, useState } from "react";

const LOADING_MESSAGES = [
  "Inspecting ingredients, textures, and plating...",
  "Balancing aromatics, acidity, and seasoning...",
  "Structuring clear, step-by-step kitchen directions...",
  "Finalizing chef's tips and nutrition per serving...",
];

export function RecipeLoader() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      aria-live="polite"
      aria-label="Generating recipe"
      className="mx-auto max-w-5xl px-4 py-12 sm:px-6"
    >
      <div className="rounded-3xl border border-[#E7DEC8] dark:border-[#342B24] bg-white/85 dark:bg-[#1C1714]/90 p-6 sm:p-10 shadow-[0_20px_50px_-24px_rgba(68,42,14,0.12)]">
        {/* Aroma Illustration + Dynamic Chef Status */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#EADBC2] dark:border-[#42362C] bg-[#FAF4E8] dark:bg-[#251E19]">
            <svg
              viewBox="0 0 64 64"
              className="h-11 w-11 text-[#B45309] dark:text-[#F59E0B]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {/* Rising steam lines */}
              <path d="M22 20c0-3 3-4 3-7" className="animate-aroma-1" />
              <path d="M32 18c0-3 3-4 3-7" className="animate-aroma-2" />
              <path d="M42 20c0-3 3-4 3-7" className="animate-aroma-3" />
              {/* Cloche dome */}
              <path d="M12 42a20 20 0 0 1 40 0" />
              <circle cx="32" cy="19" r="2.2" fill="currentColor" />
              <line x1="8" y1="45" x2="56" y2="45" />
            </svg>
          </div>
          <h2 className="mt-5 font-serif text-2xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
            Composing your recipe
          </h2>
          <p className="mt-2 text-sm text-[#6B5E52] dark:text-[#B8ACA0] transition-opacity duration-300">
            {LOADING_MESSAGES[messageIndex]}
          </p>
        </div>

        {/* Magazine Layout Skeleton */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <div className="shimmer-bar aspect-[4/3] w-full rounded-2xl bg-[#EFE6D8] dark:bg-[#28211C]" />
            <div className="grid grid-cols-2 gap-3">
              <div className="shimmer-bar h-16 rounded-xl bg-[#F3ECE1] dark:bg-[#241E1A]" />
              <div className="shimmer-bar h-16 rounded-xl bg-[#F3ECE1] dark:bg-[#241E1A]" />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div className="shimmer-bar h-4 w-40 rounded bg-[#EFE6D8] dark:bg-[#28211C]" />
            <div className="shimmer-bar h-9 w-3/4 rounded-lg bg-[#EFE6D8] dark:bg-[#28211C]" />
            <div className="shimmer-bar h-5 w-full rounded bg-[#F3ECE1] dark:bg-[#241E1A]" />
            <div className="pt-4 space-y-3">
              <div className="shimmer-bar h-20 w-full rounded-2xl bg-[#F3ECE1] dark:bg-[#241E1A]" />
              <div className="shimmer-bar h-20 w-full rounded-2xl bg-[#F3ECE1] dark:bg-[#241E1A]" />
              <div className="shimmer-bar h-20 w-5/6 rounded-2xl bg-[#F3ECE1] dark:bg-[#241E1A]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
