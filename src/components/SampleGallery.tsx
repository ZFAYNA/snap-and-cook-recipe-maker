import { ArrowUpRight, BookmarkCheck, Camera, Sliders, Trash2, Utensils } from "lucide-react";
import { SavedRecipeEntry } from "../types/recipe";

export interface SampleDish {
  id: string;
  title: string;
  caption: string;
  category: string;
  imageUrl: string;
}

export const SAMPLE_DISHES: SampleDish[] = [
  {
    id: "pantry-heirloom",
    title: "Heirloom Tomatoes, Garlic & Basil",
    caption: "Turn raw counter ingredients into a complete weeknight pasta or tartine.",
    category: "Raw Ingredients",
    imageUrl: "/src/assets/images/sample_pantry_ingredients_1797498894802.jpg",
  },
  {
    id: "saffron-tagliatelle",
    title: "Saffron Tagliatelle & Blistered Tomatoes",
    caption: "Reverse-engineer a plated restaurant dish down to pasta hydration and sauce.",
    category: "Plated Dish",
    imageUrl: "/src/assets/images/sample_saffron_pasta_1797498894949.jpg",
  },
  {
    id: "spiced-harvest-bowl",
    title: "Roasted Sweet Potato & Tahini Bowl",
    caption: "Decode layered grain bowls with roasted spice blends and dressings.",
    category: "Plant-Forward",
    imageUrl: "/src/assets/images/sample_vegan_bowl_1797498895289.jpg",
  },
];

interface SampleGalleryProps {
  isLoading: boolean;
  savedRecipes: SavedRecipeEntry[];
  onSelectSample: (sample: SampleDish) => void;
  onLoadSavedRecipe: (entry: SavedRecipeEntry) => void;
  onDeleteSavedRecipe: (id: string) => void;
}

export function SampleGallery({
  isLoading,
  savedRecipes,
  onSelectSample,
  onLoadSavedRecipe,
  onDeleteSavedRecipe,
}: SampleGalleryProps) {
  return (
    <div className="no-print">
      {/* Sample Dishes Section */}
      <section
        id="sample-gallery"
        className="mx-auto max-w-6xl px-4 py-16 sm:py-24 border-b border-[#E7DEC8]/80 dark:border-[#2C241E]"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4A06] dark:text-[#F59E0B]">
              Try With One Click
            </p>
            <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
              Test from our test kitchen gallery
            </h2>
          </div>
          <p className="text-sm text-[#6B5E52] dark:text-[#B8ACA0] max-w-md">
            No food photo on hand? Pick any photograph below to see how your
            chosen dietary, serving, and cuisine filters shape the recipe.
          </p>
        </div>

        {/* Responsive grid: 1 col on mobile, 2 cols from 640px, 3 cols from 1024px */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SAMPLE_DISHES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={isLoading}
              onClick={() => onSelectSample(sample)}
              className="group relative flex flex-col text-left overflow-hidden rounded-3xl border border-[#E5D9C5] dark:border-[#342B24] bg-white dark:bg-[#1C1714] transition-all duration-300 hover:-translate-y-1 hover:border-[#D97706]/80 dark:hover:border-[#F59E0B]/70 hover:shadow-[0_20px_45px_-15px_rgba(68,42,14,0.18)] disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE6D8] dark:bg-[#26201B]">
                <img
                  src={sample.imageUrl}
                  alt={sample.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3">
                  <span className="rounded-full border border-white/20 bg-black/40 backdrop-blur-md px-3 py-1 text-[11px] font-semibold tracking-wider text-white uppercase shadow-sm">
                    {sample.category}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors">
                    {sample.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B5E52] dark:text-[#B8ACA0]">
                    {sample.caption}
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                  <span>Cook from this photo</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Saved Cookbook Section */}
      <section
        id="saved-cookbook"
        className="mx-auto max-w-6xl px-4 py-16 sm:py-24 border-b border-[#E7DEC8]/80 dark:border-[#2C241E]"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4A06] dark:text-[#F59E0B]">
              Personal Archive
            </p>
            <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
              Saved Cookbook
            </h2>
          </div>
          <p className="text-sm text-[#6B5E52] dark:text-[#B8ACA0]">
            Bookmarked recipes are stored locally in your browser for quick kitchen access.
          </p>
        </div>

        {savedRecipes.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#DFD2BC] dark:border-[#3A3029] bg-[#FAF6EE]/70 dark:bg-[#191411] p-12 sm:p-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EADBC2] dark:border-[#3F342C] bg-white dark:bg-[#241E1A] text-[#B45309] dark:text-[#F59E0B] shadow-sm">
              <BookmarkCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="font-serif text-xl font-medium text-[#3A3026] dark:text-[#D5C9BC]">
              Your saved recipes appear here
            </p>
            <p className="mt-2 text-sm text-[#7C6D5F] dark:text-[#9D9084] max-w-sm mx-auto">
              Generate any recipe above and click &ldquo;Save Recipe&rdquo; to build your personal cookbook library.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedRecipes.map((entry) => (
              <div
                key={entry.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E5D9C5] dark:border-[#342B24] bg-white dark:bg-[#1C1714] shadow-sm hover:shadow-md transition-shadow"
              >
                <button
                  type="button"
                  onClick={() => onLoadSavedRecipe(entry)}
                  className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE6D8] dark:bg-[#26201B]">
                    <img
                      src={entry.imageDataUrl}
                      alt={entry.recipe.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 pb-4">
                    <p className="text-xs font-medium text-[#7C6D5F] dark:text-[#A39689]">
                      {entry.recipe.cuisine} · {entry.recipe.totalTime} · {entry.recipe.servings} servings
                    </p>
                    <h3 className="mt-2 font-serif text-lg font-semibold text-[#1F1A15] dark:text-[#F5EFE6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors">
                      {entry.recipe.name}
                    </h3>
                  </div>
                </button>
                <div className="flex items-center justify-between border-t border-[#F2ECE1] dark:border-[#2C241E] px-6 py-3.5 bg-[#FCF9F4]/60 dark:bg-[#171310]">
                  <button
                    type="button"
                    onClick={() => onLoadSavedRecipe(entry)}
                    className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Open Recipe
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${entry.recipe.name} from saved cookbook`}
                    onClick={() => onDeleteSavedRecipe(entry.id)}
                    className="rounded-xl border border-red-200 dark:border-red-900/40 p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* How It Works Editorial Strip */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl px-4 py-16 sm:py-24"
      >
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4A06] dark:text-[#F59E0B]">
            Kitchen Workflow
          </p>
          <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
            From photograph to dinner table
          </h2>
        </div>

        {/* 3 workflow steps in 3 columns from 768px with icons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl border border-[#E7DEC8] dark:border-[#342B24] bg-white/70 dark:bg-[#1C1714]/80 p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-serif text-2xl font-bold text-[#B45309] dark:text-[#F59E0B] tabular-nums">
                  01.
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EADBC2] dark:border-[#3F342C] bg-[#FAF4E8] dark:bg-[#251E19] text-[#B45309] dark:text-[#F59E0B]">
                  <Camera className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
                Upload dish or ingredients
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6B5E52] dark:text-[#B8ACA0]">
                Drop a snapshot of a finished plate you want to recreate, or fresh
                groceries spread across your counter.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E7DEC8] dark:border-[#342B24] bg-white/70 dark:bg-[#1C1714]/80 p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-serif text-2xl font-bold text-[#B45309] dark:text-[#F59E0B] tabular-nums">
                  02.
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EADBC2] dark:border-[#3F342C] bg-[#FAF4E8] dark:bg-[#251E19] text-[#B45309] dark:text-[#F59E0B]">
                  <Sliders className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
                Tailor to your table
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6B5E52] dark:text-[#B8ACA0]">
                Set Veg, Non-Veg, or Vegan preferences, scale servings from 1 to
                12, and nudge the cuisine direction if you wish.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E7DEC8] dark:border-[#342B24] bg-white/70 dark:bg-[#1C1714]/80 p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-serif text-2xl font-bold text-[#B45309] dark:text-[#F59E0B] tabular-nums">
                  03.
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EADBC2] dark:border-[#3F342C] bg-[#FAF4E8] dark:bg-[#251E19] text-[#B45309] dark:text-[#F59E0B]">
                  <Utensils className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
                Cook, copy, or print PDF
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6B5E52] dark:text-[#B8ACA0]">
                Check off ingredients as you prep, tap steps as you cook, copy the
                recipe text, or export a clean printable PDF.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
