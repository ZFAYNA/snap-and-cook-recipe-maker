import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const __dirname = import.meta.dirname;

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB limit

// In-memory YouTube video search cache (1 hour TTL)
const youtubeCache = new Map<string, { timestamp: number; videos: any[] }>();
const YOUTUBE_CACHE_TTL = 3600 * 1000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === "" || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("MISSING_GEMINI_API_KEY");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

const recipeResponseSchema = {
  type: "object",
  properties: {
    isFood: {
      type: "boolean",
      description:
        "True if the image shows edible food, plated dishes, beverages, or culinary ingredients. False if it shows non-food objects, scenery, people, pets, or documents.",
    },
    detectedSummary: {
      type: "string",
      description:
        "Concise 1-sentence description of what is visible in the photo.",
    },
    notFoodMessage: {
      type: "string",
      description:
        "Warm, friendly message from a chef explaining why the photo does not appear to be food or cooking ingredients, and inviting the user to share a dish or pantry photo.",
    },
    recipe: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "Evocative magazine-style title for the dish.",
        },
        subtitle: {
          type: "string",
          description: "Appetizing 1-sentence editorial dek describing the dish.",
        },
        cuisine: {
          type: "string",
          description: "Culinary tradition or style, e.g. Italian, Indian, Mediterranean.",
        },
        dietary: {
          type: "string",
          description: "Dietary classification such as Vegetarian, Vegan, or Non-Vegetarian.",
        },
        difficulty: {
          type: "string",
          description: "Easy, Moderate, or Chef's Project.",
        },
        prepTime: { type: "string", description: "Preparation time, e.g. 15 mins." },
        cookTime: { type: "string", description: "Active cooking time, e.g. 25 mins." },
        totalTime: { type: "string", description: "Total time, e.g. 40 mins." },
        servings: { type: "integer", description: "Number of servings." },
        equipment: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string", description: "Equipment name" },
              note: { type: "string", description: "Optional note" },
            },
            required: ["name"],
          },
          description: "Max 5 specialized kitchen tools.",
        },
        prep: {
          type: "array",
          items: {
            type: "object",
            properties: {
              task: { type: "string", description: "Task description" },
              ingredient: { type: "string", description: "Ingredient being prepared" },
              technique: {
                type: "string",
                description: "Culinary technique, e.g. brunoise, julienne, mince, soak, marinate, blanch",
              },
              sizeDetail: { type: "string", description: "e.g. 5 mm dice" },
              durationMin: { type: "integer", description: "Estimated prep time in minutes" },
              canMakeAhead: { type: "boolean", description: "True if can be prepared in advance" },
            },
            required: ["task", "ingredient", "technique", "sizeDetail", "durationMin", "canMakeAhead"],
          },
          description: "Max 8 concise mise en place prep tasks.",
        },
        prepTimeline: {
          type: "array",
          items: {
            type: "object",
            properties: {
              label: { type: "string", description: "Task label" },
              startMin: { type: "integer", description: "Start minute" },
              durationMin: { type: "integer", description: "Duration in minutes" },
              type: { type: "string", description: "prep, passive, or cook" },
            },
            required: ["label", "startMin", "durationMin", "type"],
          },
          description: "Max 6 timeline bars.",
        },
        ingredients: {
          type: "array",
          items: {
            type: "object",
            properties: {
              amount: { type: "string", description: "Quantity and unit" },
              item: { type: "string", description: "Ingredient name" },
              note: { type: "string", description: "Optional note" },
            },
            required: ["amount", "item"],
          },
        },
        steps: {
          type: "array",
          items: {
            type: "object",
            properties: {
              stepNumber: { type: "integer" },
              title: { type: "string", description: "Short action title" },
              instruction: { type: "string", description: "Detailed instruction" },
              duration: { type: "string", description: "e.g. 6 mins" },
              durationMin: { type: "integer", description: "Duration in minutes" },
              heatLevel: { type: "string", description: "low, med, or high" },
              donenessCue: { type: "string", description: "What it should look/smell like" },
            },
            required: ["stepNumber", "title", "instruction"],
          },
          description: "Max 10 concise steps.",
        },
        chefTips: {
          type: "array",
          items: { type: "string" },
          description: "3 chef secrets",
        },
        substitutions: {
          type: "array",
          items: { type: "string" },
          description: "Max 4 smart swaps",
        },
        flavourProfile: {
          type: "object",
          properties: {
            sweet: { type: "number", description: "0-10" },
            salty: { type: "number", description: "0-10" },
            sour: { type: "number", description: "0-10" },
            bitter: { type: "number", description: "0-10" },
            umami: { type: "number", description: "0-10" },
            spicy: { type: "number", description: "0-10" },
          },
          required: ["sweet", "salty", "sour", "bitter", "umami", "spicy"],
        },
        nutrition: {
          type: "object",
          properties: {
            calories: { type: "string", description: "e.g. 420 kcal" },
            protein: { type: "string", description: "e.g. 18 g" },
            carbs: { type: "string", description: "e.g. 46 g" },
            fat: { type: "string", description: "e.g. 16 g" },
            fiber: { type: "string", description: "e.g. 7 g" },
          },
          required: ["calories", "protein", "carbs", "fat", "fiber"],
        },
      },
      required: [
        "name",
        "subtitle",
        "cuisine",
        "dietary",
        "difficulty",
        "prepTime",
        "cookTime",
        "totalTime",
        "servings",
        "ingredients",
        "steps",
        "chefTips",
        "nutrition",
      ],
    },
  },
  required: ["isFood", "detectedSummary"],
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "20mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/recipe-videos", async (req, res) => {
    const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (!query) {
      return res.json({ videos: [] });
    }

    const cached = youtubeCache.get(query);
    if (cached && Date.now() - cached.timestamp < YOUTUBE_CACHE_TTL) {
      return res.json({ videos: cached.videos });
    }

    const youtubeApiKey = process.env.YOUTUBE_API_KEY;
    if (!youtubeApiKey || youtubeApiKey === "your_key_here" || youtubeApiKey.trim() === "") {
      return res.json({ videos: [], configured: false });
    }

    try {
      const ytUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=4&safeSearch=strict&q=${encodeURIComponent(query)}&key=${youtubeApiKey}`;
      const ytRes = await fetch(ytUrl);
      if (!ytRes.ok) {
        throw new Error(`YouTube API returned status ${ytRes.status}`);
      }
      const data = await ytRes.json();
      const items = Array.isArray(data?.items) ? data.items : [];

      const videos = items.map((item: any) => ({
        id: item?.id?.videoId || "",
        title: item?.snippet?.title || "",
        channel: item?.snippet?.channelTitle || "",
        thumbnail: item?.snippet?.thumbnails?.medium?.url || item?.snippet?.thumbnails?.default?.url || "",
      })).filter((v: any) => v.id);

      youtubeCache.set(query, { timestamp: Date.now(), videos });
      return res.json({ videos, configured: true });
    } catch (err) {
      console.error("[YouTube API Error]", err);
      return res.json({ videos: [], configured: true, error: "Failed to fetch videos" });
    }
  });

  app.post("/api/analyze-recipe", async (req, res) => {
    const startTime = Date.now();
    const TOTAL_BUDGET_MS = 50000;
    const apiKeySet = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
    console.log(`[API] /api/analyze-recipe received at ${new Date().toISOString()} | API_KEY set: ${apiKeySet}`);

    try {
      const {
        imageBase64,
        mimeType = "image/jpeg",
        dietaryPreference = "any",
        servings = 2,
        cuisine = "auto",
        spiceLevel = "medium",
        timeAvailable = "any",
      } = req.body ?? {};

      if (typeof imageBase64 !== "string" || imageBase64.trim().length < 32) {
        return res.status(400).json({
          error: "Please provide a valid food or ingredient image.",
        });
      }

      if (imageBase64.length > MAX_IMAGE_BYTES * 1.3) {
        return res.status(400).json({
          error: "Image file is too large. Please upload an image under 10MB.",
        });
      }

      const normalizedMime =
        typeof mimeType === "string" && ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())
          ? mimeType.toLowerCase() === "image/jpg"
            ? "image/jpeg"
            : mimeType.toLowerCase()
          : "image/jpeg";

      const cleanBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;

      const safeServings =
        typeof servings === "number" && Number.isFinite(servings)
          ? Math.min(12, Math.max(1, Math.round(servings)))
          : 2;

      const dietaryInstruction =
        dietaryPreference === "vegan"
          ? "Strictly Vegan (100% plant-based: no meat, poultry, fish, dairy, eggs, or honey)."
          : dietaryPreference === "veg"
            ? "Strictly Vegetarian (no meat, poultry, or seafood; dairy and eggs okay)."
            : dietaryPreference === "non-veg"
              ? "Non-Vegetarian (incorporate complementary meat, poultry, or seafood if appropriate)."
              : "Match the natural dietary profile of what is pictured.";

      const cuisineInstruction =
        typeof cuisine === "string" && cuisine !== "auto" && cuisine.trim().length > 0
          ? `Style the recipe as ${cuisine.trim()} cuisine, honoring authentic techniques and flavor pairings.`
          : "Choose the most authentic and appetizing cuisine style for the pictured food or ingredients.";

      const spiceInstruction = `Spice level preference: ${spiceLevel}.`;
      const timeInstruction =
        timeAvailable !== "any"
          ? `Target total preparation and cooking time: approximately ${timeAvailable} minutes.`
          : "Keep preparation time realistic and efficient.";

      const ai = getGeminiClient();

      const promptText = [
        "Analyze the attached photograph carefully.",
        "First determine whether the image primarily depicts edible food, a plated meal, beverages, baked goods, or raw cooking ingredients.",
        "If it does NOT depict food or cooking ingredients (for instance: a person, pet, laptop, room, landscape, car, document, or household object), set isFood to false, write a warm, friendly, witty chef's note in notFoodMessage inviting them to snap a dish or pantry items instead, and omit recipe.",
        "If it DOES depict food or cooking ingredients, set isFood to true and craft a complete, concise, restaurant-quality recipe.",
        `Target Servings: ${safeServings}. Scale all ingredient quantities and nutrition estimates accurately for ${safeServings} servings.`,
        `Dietary Preference: ${dietaryInstruction}`,
        `Cuisine Direction: ${cuisineInstruction}`,
        spiceInstruction,
        timeInstruction,
        "Provide max 5 equipment items, max 8 concise prep tasks with techniques (brunoise, julienne, mince, soak, marinate, blanch), max 6 timeline bars, flavour fingerprint (0-10 scores), precise measurements, max 10 numbered cooking steps with heatLevel and doneness cues, 3 chef tips, max 4 substitutions, and per-serving nutrition estimates.",
      ].join("\n");

      let rawText: string | undefined = undefined;

      // Helper using Promise timeout wrapper for reliability
      async function callModelWithTimeout(modelName: string, allowedMs: number): Promise<string> {
        return new Promise(async (resolve, reject) => {
          const timer = setTimeout(() => {
            const err = new Error("TIMEOUT");
            err.name = "AbortError";
            reject(err);
          }, allowedMs);

          try {
            console.log(`[API] Attempting model "${modelName}" with timeout ${allowedMs}ms...`);
            const t0 = Date.now();
            const interaction = await ai.interactions.create({
              model: modelName,
              input: [
                {
                  type: "image",
                  mime_type: normalizedMime,
                  data: cleanBase64,
                },
                {
                  type: "text",
                  text: promptText,
                },
              ],
              system_instruction:
                "You are the Executive Test Kitchen Chef and Senior Food Editor at a renowned culinary magazine. Your recipes are rigorous, sensory, reliable, and written with professional mise en place precision. Always return valid JSON matching the requested schema.",
              generation_config: {
                thinking_level: "low",
              },
              response_format: {
                type: "text",
                mime_type: "application/json",
                schema: recipeResponseSchema,
              },
              store: false,
            });

            clearTimeout(timer);
            console.log(`[API] Model "${modelName}" succeeded in ${Date.now() - t0}ms`);
            const text = interaction.output_text?.trim();
            if (!text) {
              reject(new Error(`Model ${modelName} returned empty text.`));
              return;
            }
            resolve(text);
          } catch (err) {
            clearTimeout(timer);
            reject(err);
          }
        });
      }

      // Shared deadline budgeting (50s total budget)
      const elapsedSoFar = Date.now() - startTime;
      const remainingTotal = TOTAL_BUDGET_MS - elapsedSoFar;

      if (remainingTotal <= 12000) {
        return res.status(504).json({
          error: "The kitchen is taking longer than usual, please retry in a moment.",
        });
      }

      const primaryTimeout = Math.min(35000, remainingTotal);

      try {
        rawText = await callModelWithTimeout("gemini-4-hydrogen", primaryTimeout);
      } catch (primaryErr: unknown) {
        const pErr = primaryErr as { name?: string; message?: string; status?: number; code?: number };
        console.warn("[API] Primary gemini-4-hydrogen failed:", {
          name: pErr?.name,
          message: pErr?.message,
          status: pErr?.status || pErr?.code,
        });

        const currentElapsed = Date.now() - startTime;
        const currentRemaining = TOTAL_BUDGET_MS - currentElapsed;

        const isTimeoutOrBusy =
          pErr?.name === "AbortError" ||
          pErr?.message?.includes("aborted") ||
          pErr?.message?.includes("TIMEOUT") ||
          pErr?.status === 503 ||
          pErr?.status === 429 ||
          pErr?.code === 503 ||
          pErr?.code === 429 ||
          pErr?.message?.includes("503") ||
          pErr?.message?.includes("429") ||
          pErr?.message?.includes("high demand");

        if (currentRemaining >= 12000 && (isTimeoutOrBusy || pErr)) {
          console.log(`[API] Retrying with fallback gemini-3.5-flash-lite. Remaining budget: ${currentRemaining}ms`);
          try {
            rawText = await callModelWithTimeout("gemini-3.5-flash-lite", currentRemaining);
          } catch (fallbackErr: unknown) {
            console.error("[API] Fallback gemini-3.5-flash-lite also failed:", fallbackErr);
            throw fallbackErr;
          }
        } else {
          throw primaryErr;
        }
      }

      if (!rawText) {
        throw new Error("The kitchen assistant returned an empty response.");
      }

      let parsed: any;
      try {
        parsed = JSON.parse(rawText);
      } catch (jsonErr: unknown) {
        console.error("[API] JSON.parse failure on raw text:", jsonErr);
        return res.status(502).json({
          error: "The chef returned an unreadable recipe, please retry.",
        });
      }

      console.log(`[API] Success! Total request handled in ${Date.now() - startTime}ms`);
      return res.json(parsed);
    } catch (error: unknown) {
      const err = error as { status?: number; message?: string; name?: string; stack?: string; code?: number };
      console.error("[Recipe API Error Detail]", {
        status: err?.status || err?.code,
        name: err?.name,
        message: err?.message,
        durationMs: Date.now() - startTime,
      });

      if (err?.message === "MISSING_GEMINI_API_KEY") {
        return res.status(500).json({
          error:
            "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets or your .env file.",
        });
      }

      const status = typeof err?.status === "number" ? err.status : err?.code || 500;

      if (err?.name === "AbortError" || err?.message?.includes("aborted") || err?.message?.includes("TIMEOUT")) {
        return res.status(504).json({
          error: "The kitchen is taking longer than usual, please retry in a moment.",
        });
      }

      if (status === 503 || status === 429 || err?.message?.includes("503") || err?.message?.includes("429") || err?.message?.includes("high demand")) {
        return res.status(503).json({
          error: "The kitchen is busy right now, please retry in a moment.",
        });
      }

      if (status === 403 || status === 401) {
        return res.status(status).json({
          error: "The configured Gemini API key could not be authorized. Please check your API key in Settings > Secrets.",
        });
      }

      const safeMsg =
        typeof err?.message === "string" && err.message.length > 0 && !err.message.includes("AI_KEY") && !err.message.includes("key")
          ? err.message
          : "Unable to analyze that photo right now. Please try another image or try again.";

      return res.status(500).json({
        error: safeMsg,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Snap & Cook server listening on http://localhost:${PORT}`);
  });
}

startServer();
