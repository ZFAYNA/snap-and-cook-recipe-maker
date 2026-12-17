export type DietaryPreference = "any" | "veg" | "non-veg" | "vegan";
export type SpiceLevel = "mild" | "medium" | "hot" | "fire";
export type TimeAvailable = "any" | "15" | "30" | "60";

export interface RecipeIngredient {
  item: string;
  amount: string;
  note?: string;
}

export interface EquipmentItem {
  name: string;
  note?: string;
}

export interface PrepTask {
  task: string;
  ingredient: string;
  technique: string; // e.g. brunoise, julienne, mince, soak, marinate, blanch
  sizeDetail: string; // e.g. "5 mm dice"
  durationMin: number;
  canMakeAhead: boolean;
}

export interface PrepTimelineItem {
  label: string;
  startMin: number;
  durationMin: number;
  type: "prep" | "passive" | "cook";
}

export interface RecipeStep {
  stepNumber: number;
  title: string;
  instruction: string;
  duration?: string;
  durationMin?: number;
  heatLevel?: "low" | "med" | "high";
  donenessCue?: string;
}

export interface RecipeNutrition {
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
}

export interface FlavourProfile {
  sweet: number; // 0-10
  salty: number; // 0-10
  sour: number; // 0-10
  bitter: number; // 0-10
  umami: number; // 0-10
  spicy: number; // 0-10
}

export interface GeneratedRecipe {
  name: string;
  subtitle: string;
  cuisine: string;
  dietary: string;
  difficulty: string;
  prepTime: string;
  cookTime: string;
  totalTime: string;
  servings: number;
  equipment: EquipmentItem[];
  prep: PrepTask[];
  prepTimeline: PrepTimelineItem[];
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  chefTips: string[];
  substitutions: string[];
  flavourProfile: FlavourProfile;
  nutrition: RecipeNutrition;
}

export interface AnalyzeRecipeResponse {
  isFood: boolean;
  detectedSummary: string;
  notFoodMessage?: string;
  recipe?: GeneratedRecipe;
}

export interface SavedRecipeEntry {
  id: string;
  savedAt: string;
  imageDataUrl: string;
  detectedSummary: string;
  recipe: GeneratedRecipe;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
}
