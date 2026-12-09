import { CATEGORIES } from "@/lib/constants";
import type { ListingCategory, ListingCondition } from "@/types/database";

const CATEGORY_KEYWORDS: Record<ListingCategory, string[]> = {
  Books: [
    "book",
    "textbook",
    "novel",
    "edition",
    "gate",
    "gre",
    "jee",
    "notes",
    "manual",
    "handbook",
    "cormen",
    "korth",
    "physics",
    "chemistry",
    "calculus",
    "coding",
  ],
  Electronics: [
    "laptop",
    "macbook",
    "thinkpad",
    "monitor",
    "keyboard",
    "mouse",
    "headphone",
    "earphone",
    "earbuds",
    "calculator",
    "casio",
    "charger",
    "usb",
    "tablet",
    "ipad",
    "phone",
    "speaker",
    "webcam",
    "ssd",
  ],
  Furniture: [
    "table",
    "desk",
    "chair",
    "lamp",
    "shelf",
    "rack",
    "mattress",
    "stool",
    "bed",
    "beanbag",
    "cupboard",
    "mirror",
  ],
  Stationery: [
    "pen",
    "notebook",
    "drafter",
    "compass",
    "geometry",
    "lab coat",
    "apron",
    "sketchbook",
    "marker",
    "folder",
    "binder",
    "scale",
  ],
  Clothing: [
    "hoodie",
    "jacket",
    "shirt",
    "blazer",
    "suit",
    "jeans",
    "kurta",
    "shoes",
    "sneakers",
    "t-shirt",
    "sweater",
    "cap",
  ],
  Sports: [
    "cycle",
    "bicycle",
    "bike",
    "badminton",
    "racket",
    "racquet",
    "cricket",
    "football",
    "basketball",
    "yoga",
    "dumbbell",
    "gym",
    "helmet",
    "skate",
  ],
  Accessories: [
    "backpack",
    "bag",
    "sleeve",
    "watch",
    "wallet",
    "bottle",
    "sunglasses",
    "organizer",
    "pouch",
    "umbrella",
    "keychain",
  ],
  Other: [],
};

export function suggestCategoryHeuristic(
  title: string,
  description = ""
): ListingCategory {
  const haystack = `${title} ${description}`.toLowerCase();
  let bestCategory: ListingCategory = "Other";
  let bestScore = 0;

  for (const category of CATEGORIES) {
    if (category === "Other") continue;
    const keywords = CATEGORY_KEYWORDS[category];
    let score = 0;
    for (const kw of keywords) {
      if (haystack.includes(kw)) {
        score += kw.includes(" ") ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }

  return bestCategory;
}

export function buildGroundedFallbackDescription(input: {
  title: string;
  condition: ListingCondition;
  category: ListingCategory;
  details: string;
}): string {
  const cleanTitle = input.title.trim();
  const cleanDetails = input.details.trim();
  const conditionSentence: Record<ListingCondition, string> = {
    "Brand New": "It is brand new and unused.",
    "Like New": "It is in like-new condition with minimal signs of use.",
    Good: "It is in good working condition and well maintained.",
    Fair: "It is in fair, functional condition suitable for everyday student use.",
  };

  const parts = [
    `Offering a ${cleanTitle} (${input.category}) for fellow campus students.`,
    conditionSentence[input.condition],
  ];

  if (cleanDetails) {
    const formattedDetails = cleanDetails.endsWith(".")
      ? cleanDetails
      : `${cleanDetails}.`;
    parts.push(`Key details: ${formattedDetails}`);
  }

  parts.push(
    "Available for convenient on-campus pickup or inspection. Feel free to send an enquiry or make an offer!"
  );

  return parts.join(" ");
}

export async function generateDescriptionWithGemini(input: {
  title: string;
  condition: ListingCondition;
  category: ListingCategory;
  details: string;
}): Promise<{ description: string; provider: "gemini" | "fallback" }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      description: buildGroundedFallbackDescription(input),
      provider: "fallback",
    };
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = [
    "You are helping a college student write an honest, concise, friendly marketplace listing description.",
    "STRICT RULE: Use ONLY the facts provided below. Do NOT invent technical specs, dimensions, model numbers, battery health, warranty, or accessories that were not stated.",
    `Item Name: ${input.title}`,
    `Category: ${input.category}`,
    `Condition: ${input.condition}`,
    `Student's Notes / Details: ${input.details || "None provided"}`,
    "Write 2 to 4 clear sentences in plain text (no markdown headings or bullet asterisks) ready for a campus marketplace listing.",
  ].join("\n");

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 220,
        },
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return {
        description: buildGroundedFallbackDescription(input),
        provider: "fallback",
      };
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      return {
        description: buildGroundedFallbackDescription(input),
        provider: "fallback",
      };
    }

    return { description: text, provider: "gemini" };
  } catch {
    return {
      description: buildGroundedFallbackDescription(input),
      provider: "fallback",
    };
  }
}

export async function suggestCategoryWithGemini(
  title: string,
  description = ""
): Promise<{ category: ListingCategory; provider: "gemini" | "fallback" }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      category: suggestCategoryHeuristic(title, description),
      provider: "fallback",
    };
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = [
    `Classify the student marketplace item into EXACTLY ONE of these categories: ${CATEGORIES.join(", ")}.`,
    `Title: ${title}`,
    `Description: ${description || "None"}`,
    "Reply with ONLY the category name.",
  ].join("\n");

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 16 },
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return {
        category: suggestCategoryHeuristic(title, description),
        provider: "fallback",
      };
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
    const matched = CATEGORIES.find(
      (c) => c.toLowerCase() === raw.toLowerCase()
    );

    return {
      category: matched ?? suggestCategoryHeuristic(title, description),
      provider: matched ? "gemini" : "fallback",
    };
  } catch {
    return {
      category: suggestCategoryHeuristic(title, description),
      provider: "fallback",
    };
  }
}
