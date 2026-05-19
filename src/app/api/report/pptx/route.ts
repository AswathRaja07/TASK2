import { NextResponse } from "next/server";
import { z } from "zod";

import { buildReportPptx } from "@/lib/pptx";
import { type IntelligenceReport } from "@/types/report";

export const runtime = "nodejs";

const reportSchema = z.object({
  generatedAt: z.string(),
  generatedAtLabel: z.string(),
  inputs: z.array(z.object({ name: z.string() })),
  companies: z.array(
    z.object({
      companyName: z.string(),
      matchedChannelName: z.string(),
      matchedConfidence: z.number(),
      channelId: z.string(),
      channelUrl: z.string(),
      description: z.string(),
      subscriberCount: z.number().nullable(),
      totalVideos: z.number().nullable(),
      totalViews: z.number().nullable(),
      averageViews: z.number(),
      averageLikes: z.number(),
      averageComments: z.number(),
      engagementRate: z.number(),
      uploadCount: z.number(),
      latestUploadDate: z.string().nullable(),
      averageDaysBetweenUploads: z.number().nullable(),
      consistencyScore: z.number(),
      shortFormShare: z.number(),
      contentThemes: z.array(z.object({ theme: z.string(), count: z.number(), share: z.number() })),
      topVideos: z.array(
        z.object({
          videoId: z.string(),
          title: z.string(),
          description: z.string(),
          publishedAt: z.string(),
          url: z.string(),
          durationSeconds: z.number(),
          views: z.number(),
          likes: z.number().nullable(),
          comments: z.number().nullable(),
          engagementRate: z.number(),
          themes: z.array(z.string()),
        }),
      ),
      videosSampled: z.number(),
      dataCoverageNote: z.string(),
      strategicStrengths: z.array(z.string()),
      strategicWeaknesses: z.array(z.string()),
      recommendedMoves: z.array(z.string()),
      score: z.number(),
    }),
  ),
  comparison: z.object({
    overallLeader: z.string(),
    strongestEngagement: z.string(),
    mostConsistent: z.string(),
    bestCadence: z.string(),
    ranking: z.array(z.object({ companyName: z.string(), score: z.number(), rank: z.number() })),
    gaps: z.array(z.string()),
    opportunities: z.array(z.string()),
  }),
  executiveSummary: z.string(),
  keyInsights: z.array(z.string()),
  strategicRecommendations: z.array(z.string()),
  notes: z.array(z.string()),
}) as z.ZodType<IntelligenceReport>;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const report = reportSchema.parse(body.report);
    const pptx = await buildReportPptx(report);
    const buffer = (await pptx.write({ outputType: "nodebuffer" })) as Buffer;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename="video-competitor-intelligence-${report.generatedAt.slice(0, 10)}.pptx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate PowerPoint.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
