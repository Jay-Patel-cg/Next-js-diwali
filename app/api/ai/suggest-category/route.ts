import { NextResponse } from "next/server";
import { z } from "zod";
import { suggestCategoryWithGemini } from "@/lib/ai";

const requestSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter an item name to suggest a category." },
        { status: 400 }
      );
    }

    const result = await suggestCategoryWithGemini(
      parsed.data.title,
      parsed.data.description
    );

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Unable to suggest category right now." },
      { status: 500 }
    );
  }
}
