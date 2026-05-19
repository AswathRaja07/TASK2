import { NextResponse } from "next/server";
import { z } from "zod";

import { buildIntelligenceReport } from "@/lib/analysis";

const requestSchema = z.object({
  companies: z.array(z.string().min(2)).min(2).max(5),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.parse(body);
    const report = await buildIntelligenceReport(parsed.companies.map((name) => ({ name })));

    return NextResponse.json({ report });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to build report.";
    const status = message.includes("YOUTUBE_API_KEY") ? 500 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}