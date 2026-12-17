import { RotateCcw } from "lucide-react";

interface NotFoodCardProps {
  imageUrl: string | null;
  detectedSummary: string;
  message: string;
  onTryAnother: () => void;
}

export function NotFoodCard({
  imageUrl,
  detectedSummary,
  message,
  onTryAnother,
}: NotFoodCardProps) {
  return (
    <section
      aria-live="polite"
      className="mx-auto max-w-3xl px-4 py-12 sm:px-6"
    >
      <div className="rounded-3xl border border-[#E6D9C3] dark:border-[#3A3029] bg-white dark:bg-[#1C1714] p-6 sm:p-10 shadow-[0_20px_50px_-24px_rgba(68,42,14,0.12)]">
        <div className="flex flex-col sm:flex-row items-center gap-7">
          {imageUrl && (
            <div className="h-44 w-full sm:h-44 sm:w-48 shrink-0 overflow-hidden rounded-2xl border border-[#E7DEC8] dark:border-[#342B24] bg-[#F5EFE6] dark:bg-[#26201B]">
              <img
                src={imageUrl}
                alt="Uploaded non-food preview"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-90"
              />
            </div>
          )}
          <div className="flex-1 text-center sm:text-left">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#9A4A06] dark:text-[#F59E0B]">
              Empty Plate Notice
            </p>
            <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6] text-balance">
              Hmm, this doesn&apos;t look ready to cook!
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#4E4339] dark:text-[#C8BCB0]">
              {message ||
                "Our chef took a look and didn't spot edible ingredients or a dish in this photo. Try snapping a home-cooked meal, restaurant plate, or fresh produce on your counter."}
            </p>
            {detectedSummary && (
              <p className="mt-2.5 text-xs text-[#7C6D5F] dark:text-[#9D9084]">
                Spotted in frame: {detectedSummary}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <button
                type="button"
                onClick={onTryAnother}
                className="inline-flex items-center gap-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] dark:bg-[#F59E0B] dark:hover:bg-[#D97706] text-white dark:text-[#18120B] px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Try Another Image</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
