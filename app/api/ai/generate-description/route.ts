import { NextResponse } from "next/server";
import { z } from "zod";
import { generateDescriptionWithGemini } from "@/lib/ai";
import { CATEGORIES, CONDITIONS } from "@/lib/constants";
import type { ListingCategory, ListingCondition } from "@/types/database";

const requestSchema = z.object({
  title: z.string().trim().min(2).max(120),
  condition: z.enum(CONDITIONS as [string, ...string[]]),
  category: z.enum(CATEGORIES as [string, ...string[]]),
  details: z.string().trim().max(1000).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide item name, condition, and category." },
        { status: 400 }
      );
    }

    const result = await generateDescriptionWithGemini({
      title: parsed.data.title,
      condition: parsed.data.condition as ListingCondition,
      category: parsed.data.category as ListingCategory,
      details: parsed.data.details,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Unable to generate description right now." },
      { status: 500 }
    );
  }
}
