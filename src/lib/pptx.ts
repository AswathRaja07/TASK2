import PptxGenJS from "pptxgenjs";

import { type IntelligenceReport } from "@/types/report";

const pptxTheme = {
  headFontFace: "Space Grotesk",
  bodyFontFace: "Space Grotesk",
  lang: "en-US",
};

const COLORS = {
  background: "0D1426",
  panel: "111C34",
  panelAlt: "152341",
  text: "F3F7FF",
  muted: "A7B1C8",
  accent: "18D6D1",
  accent2: "F9A24A",
  accent3: "8B5CF6",
  grid: "233251",
};

function addFooter(slide: PptxGenJS.Slide, slideNumber: number, generatedAtLabel: string, pptx: PptxGenJS) {
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 6.84,
    w: 13.33,
    h: 0.16,
    line: { color: COLORS.grid, transparency: 35 },
    fill: { color: COLORS.grid, transparency: 60 },
  });

  slide.addText(`Generated ${generatedAtLabel}`, {
    x: 0.4,
    y: 6.9,
    w: 3.8,
    h: 0.18,
    fontFace: "Space Grotesk",
    fontSize: 8.5,
    color: COLORS.muted,
  });

  slide.addText(String(slideNumber).padStart(2, "0"), {
    x: 12.45,
    y: 6.88,
    w: 0.45,
    h: 0.22,
    align: "right",
    fontFace: "Space Grotesk",
    fontSize: 9,
    bold: true,
    color: COLORS.text,
  });
}

function addSlideTitle(slide: PptxGenJS.Slide, title: string, subtitle?: string) {
  slide.addText(title, {
    x: 0.5,
    y: 0.36,
    w: 8.5,
    h: 0.46,
    fontFace: "Space Grotesk",
    fontSize: 22,
    bold: true,
    color: COLORS.text,
  });

  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.5,
      y: 0.82,
      w: 10.5,
      h: 0.28,
      fontFace: "Space Grotesk",
      fontSize: 10,
      color: COLORS.muted,
    });
  }
}

function addMetricCard(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  value: string,
  accentColor: string,
  pptx: PptxGenJS,
) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.08,
    line: { color: COLORS.grid, transparency: 25 },
    fill: { color: COLORS.panel },
  });

  slide.addShape(pptx.ShapeType.rect, {
    x: x + 0.14,
    y: y + 0.14,
    w: 0.08,
    h: h - 0.28,
    line: { color: accentColor, transparency: 100 },
    fill: { color: accentColor },
  });

  slide.addText(label, {
    x: x + 0.3,
    y: y + 0.18,
    w: w - 0.45,
    h: 0.18,
    fontFace: "Space Grotesk",
    fontSize: 9,
    color: COLORS.muted,
  });

  slide.addText(value, {
    x: x + 0.3,
    y: y + 0.42,
    w: w - 0.45,
    h: h - 0.55,
    fontFace: "Space Grotesk",
    fontSize: 17,
    bold: true,
    color: COLORS.text,
  });
}

function addBullets(slide: PptxGenJS.Slide, items: string[], x: number, y: number, w: number, h: number, fontSize = 11) {
  slide.addText(
    items.map((item) => ({ text: item, options: { bullet: { indent: 14 }, hanging: 4 } })),
    {
      x,
      y,
      w,
      h,
      fontFace: "Space Grotesk",
      fontSize,
      color: COLORS.text,
      breakLine: false,
      paraSpaceAfter: 8,
      margin: 0,
      valign: "top",
      fit: "shrink",
    },
  );
}

export async function buildReportPptx(report: IntelligenceReport) {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "GitHub Copilot";
  pptx.company = "Video Competitor Intelligence";
  pptx.subject = "YouTube competitor intelligence report";
  pptx.title = "Video Competitor Intelligence & Report Generator";
  pptx.theme = pptxTheme;

  const slide1 = pptx.addSlide();
  slide1.background = { color: COLORS.background };
  slide1.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 7.5, fill: { color: COLORS.background }, line: { color: COLORS.background, transparency: 100 } });
  slide1.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 7.5, line: { color: COLORS.background, transparency: 100 }, fill: { color: "0B1020", transparency: 15 } });
  slide1.addShape(pptx.ShapeType.ellipse, { x: 9.9, y: 0.55, w: 2.9, h: 2.9, line: { color: COLORS.accent, transparency: 100 }, fill: { color: COLORS.accent, transparency: 88 } });
  slide1.addShape(pptx.ShapeType.ellipse, { x: 8.85, y: 3.3, w: 3.9, h: 3.9, line: { color: COLORS.accent2, transparency: 100 }, fill: { color: COLORS.accent2, transparency: 90 } });
  slide1.addText("Video Competitor Intelligence\n& Report Generator", {
    x: 0.7,
    y: 1.0,
    w: 7.3,
    h: 1.4,
    fontFace: "Space Grotesk",
    fontSize: 24,
    bold: true,
    color: COLORS.text,
    margin: 0,
  });
  slide1.addText(report.inputs.map((input) => input.name).join("  •  "), {
    x: 0.72,
    y: 2.8,
    w: 7.6,
    h: 0.36,
    fontFace: "Space Grotesk",
    fontSize: 13,
    color: COLORS.muted,
  });
  slide1.addText(`Generated ${report.generatedAtLabel}`, {
    x: 0.72,
    y: 3.22,
    w: 4.6,
    h: 0.22,
    fontFace: "Space Grotesk",
    fontSize: 11,
    color: COLORS.muted,
  });
  slide1.addText("Public YouTube data only. Strategic insights, ranking, charts, and PowerPoint export.", {
    x: 0.72,
    y: 3.6,
    w: 6.7,
    h: 0.34,
    fontFace: "Space Grotesk",
    fontSize: 12,
    color: COLORS.text,
  });
  slide1.addShape(pptx.ShapeType.roundRect, { x: 0.72, y: 4.35, w: 4.3, h: 1.15, rectRadius: 0.08, fill: { color: COLORS.panel, transparency: 8 }, line: { color: COLORS.grid, transparency: 30 } });
  slide1.addText("Prepared for decision makers who need a fast, defensible view of the YouTube battlefield.", {
    x: 1.0,
    y: 4.65,
    w: 3.75,
    h: 0.45,
    fontFace: "Space Grotesk",
    fontSize: 12,
    bold: true,
    color: COLORS.text,
    margin: 0,
    fit: "shrink",
  });
  slide1.addText("Version 1.0", {
    x: 0.72,
    y: 6.75,
    w: 1.2,
    h: 0.2,
    fontFace: "Space Grotesk",
    fontSize: 8,
    color: COLORS.muted,
  });

  const slide2 = pptx.addSlide();
  slide2.background = { color: COLORS.background };
  addSlideTitle(slide2, "Executive Summary", "The core findings distilled into a board-ready view.");
  addMetricCard(slide2, 0.55, 1.35, 3.9, 1.0, "Overall leader", report.comparison.overallLeader, COLORS.accent, pptx);
  addMetricCard(slide2, 4.62, 1.35, 3.9, 1.0, "Best engagement", report.comparison.strongestEngagement, COLORS.accent2, pptx);
  addMetricCard(slide2, 8.69, 1.35, 3.95, 1.0, "Most consistent", report.comparison.mostConsistent, COLORS.accent3, pptx);
  slide2.addShape(pptx.ShapeType.roundRect, { x: 0.55, y: 2.65, w: 12.1, h: 2.05, rectRadius: 0.08, fill: { color: COLORS.panel }, line: { color: COLORS.grid, transparency: 25 } });
  slide2.addText("Key strategic observations", {
    x: 0.82,
    y: 2.9,
    w: 4.2,
    h: 0.22,
    fontFace: "Space Grotesk",
    fontSize: 13,
    bold: true,
    color: COLORS.text,
  });
  addBullets(slide2, report.keyInsights.slice(0, 3), 0.9, 3.18, 11.4, 1.2, 10.5);
  slide2.addShape(pptx.ShapeType.roundRect, { x: 0.55, y: 4.95, w: 12.1, h: 1.15, rectRadius: 0.08, fill: { color: COLORS.panelAlt }, line: { color: COLORS.grid, transparency: 25 } });
  slide2.addText(report.executiveSummary, {
    x: 0.82,
    y: 5.2,
    w: 11.3,
    h: 0.62,
    fontFace: "Space Grotesk",
    fontSize: 11,
    color: COLORS.text,
    fit: "shrink",
  });
  addFooter(slide2, 2, report.generatedAtLabel, pptx);

  const slide3 = pptx.addSlide();
  slide3.background = { color: COLORS.background };
  addSlideTitle(slide3, "Channel Comparison", "Subscribers, total views, sample views, and overall score.");
  slide3.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.05, w: 7.15, h: 5.45, rectRadius: 0.08, fill: { color: COLORS.panel }, line: { color: COLORS.grid, transparency: 25 } });
  slide3.addChart(pptx.ChartType.bar, [
    { name: "Subscribers", labels: report.companies.map((company) => company.companyName), values: report.companies.map((company) => company.subscriberCount ?? 0) },
    { name: "Sample avg views", labels: report.companies.map((company) => company.companyName), values: report.companies.map((company) => Math.round(company.averageViews)) },
  ], {
    x: 0.82,
    y: 1.45,
    w: 6.55,
    h: 3.95,
    catAxisLabelFontFace: "Space Grotesk",
    valAxisLabelFontFace: "Space Grotesk",
    showLegend: true,
    showTitle: false,
    showValue: false,
    showCatName: false,
    chartColors: [COLORS.accent, COLORS.accent2],
    gridLine: { color: COLORS.grid, transparency: 45 },
    valAxisMinVal: 0,
    dataLabelColor: COLORS.text,
    dataLabelPosition: "outEnd",
  } as never);
  slide3.addShape(pptx.ShapeType.roundRect, { x: 7.88, y: 1.05, w: 4.9, h: 5.45, rectRadius: 0.08, fill: { color: COLORS.panelAlt }, line: { color: COLORS.grid, transparency: 25 } });
  addBullets(slide3, [
    `Leader by weighted score: ${report.comparison.overallLeader}`,
    "The score blends engagement, cadence, views, subscriber scale, and format diversity.",
    "Top ranked companies can still be challenged on specific dimensions, especially consistency or short-form coverage.",
  ], 8.18, 1.45, 4.35, 1.4, 10.3);
  slide3.addText("Comparison table", {
    x: 8.18,
    y: 3.0,
    w: 2.0,
    h: 0.2,
    fontFace: "Space Grotesk",
    fontSize: 12,
    bold: true,
    color: COLORS.text,
  });
  slide3.addTable(
    [
      ["Company", "Subs", "Views", "Score"],
      ...report.companies.map((company) => [
        company.companyName,
        company.subscriberCount?.toLocaleString() ?? "n/a",
        company.totalViews?.toLocaleString() ?? "n/a",
        company.score.toFixed(1),
      ]),
    ] as never,
    {
      x: 8.18,
      y: 3.3,
      w: 4.35,
      h: 2.6,
      fontFace: "Space Grotesk",
      fontSize: 9,
      color: COLORS.text,
      border: { color: COLORS.grid, pt: 0.8 },
      fill: { color: COLORS.background },
      rowH: 0.36,
      colW: [1.6, 0.9, 1.1, 0.7],
    },
  );
  addFooter(slide3, 3, report.generatedAtLabel, pptx);

  const slide4 = pptx.addSlide();
  slide4.background = { color: COLORS.background };
  addSlideTitle(slide4, "Upload Frequency Analysis", "How often each channel publishes and how tightly spaced the uploads are.");
  slide4.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.05, w: 12.25, h: 5.45, rectRadius: 0.08, fill: { color: COLORS.panel }, line: { color: COLORS.grid, transparency: 25 } });
  slide4.addChart(pptx.ChartType.bar, [
    { name: "Average days between uploads", labels: report.companies.map((company) => company.companyName), values: report.companies.map((company) => Number((company.averageDaysBetweenUploads ?? 0).toFixed(1))) },
    { name: "Consistency score", labels: report.companies.map((company) => company.companyName), values: report.companies.map((company) => Number(company.consistencyScore.toFixed(1))) },
  ], {
    x: 0.82,
    y: 1.4,
    w: 7.15,
    h: 4.25,
    showLegend: true,
    chartColors: [COLORS.accent2, COLORS.accent],
    catAxisLabelFontFace: "Space Grotesk",
    valAxisLabelFontFace: "Space Grotesk",
    gridLine: { color: COLORS.grid, transparency: 45 },
    dataLabelColor: COLORS.text,
    dataLabelPosition: "outEnd",
  } as never);
  slide4.addText("Operational readout", {
    x: 8.35,
    y: 1.52,
    w: 2.3,
    h: 0.2,
    fontFace: "Space Grotesk",
    fontSize: 12,
    bold: true,
    color: COLORS.text,
  });
  addBullets(slide4, [
    `${report.comparison.bestCadence} is the most regular uploader in the set.`,
    "Channels below the group average on cadence should use a recurring cadence instead of sporadic publishing.",
    "Weekly or biweekly publishing is usually enough to maintain surface area without diluting production quality.",
  ], 8.33, 1.82, 3.8, 1.55, 10.2);
  slide4.addText("Active vs inactive channels", {
    x: 8.35,
    y: 3.7,
    w: 2.6,
    h: 0.2,
    fontFace: "Space Grotesk",
    fontSize: 12,
    bold: true,
    color: COLORS.text,
  });
  slide4.addText(report.companies.map((company) => `${company.companyName}: ${company.uploadCount} sampled uploads`).join("\n"), {
    x: 8.35,
    y: 3.98,
    w: 3.6,
    h: 1.0,
    fontFace: "Space Grotesk",
    fontSize: 10,
    color: COLORS.muted,
    fit: "shrink",
  });
  addFooter(slide4, 4, report.generatedAtLabel, pptx);

  const slide5 = pptx.addSlide();
  slide5.background = { color: COLORS.background };
  addSlideTitle(slide5, "Engagement Analysis", "Average views, likes, comments, and engagement efficiency.");
  slide5.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.05, w: 12.25, h: 5.45, rectRadius: 0.08, fill: { color: COLORS.panel }, line: { color: COLORS.grid, transparency: 25 } });
  slide5.addChart(pptx.ChartType.bar, [
    { name: "Engagement rate", labels: report.companies.map((company) => company.companyName), values: report.companies.map((company) => Number(company.engagementRate.toFixed(2))) },
    { name: "Average views", labels: report.companies.map((company) => company.companyName), values: report.companies.map((company) => Math.round(company.averageViews)) },
  ], {
    x: 0.82,
    y: 1.42,
    w: 7.15,
    h: 4.18,
    showLegend: true,
    chartColors: [COLORS.accent, COLORS.accent3],
    catAxisLabelFontFace: "Space Grotesk",
    valAxisLabelFontFace: "Space Grotesk",
    gridLine: { color: COLORS.grid, transparency: 45 },
    dataLabelColor: COLORS.text,
  } as never);
  slide5.addText("What the numbers mean", {
    x: 8.35,
    y: 1.52,
    w: 2.5,
    h: 0.2,
    fontFace: "Space Grotesk",
    fontSize: 12,
    bold: true,
    color: COLORS.text,
  });
  addBullets(slide5, [
    `${report.comparison.strongestEngagement} turns views into reactions most efficiently.`,
    "High views with weak engagement suggest distribution is stronger than content resonance.",
    "When likes and comments are hidden, the report relies on the visible metrics that remain available.",
  ], 8.33, 1.82, 3.8, 1.48, 10.1);
  slide5.addTable(
    [["Company", "Avg views", "Avg likes", "Avg comments"], ...report.companies.map((company) => [
      company.companyName,
      Math.round(company.averageViews).toLocaleString(),
      Math.round(company.averageLikes).toLocaleString(),
      Math.round(company.averageComments).toLocaleString(),
    ])] as never,
    { x: 8.1, y: 3.6, w: 4.25, h: 2.65, fontFace: "Space Grotesk", fontSize: 9, color: COLORS.text, border: { color: COLORS.grid, pt: 0.7 }, fill: { color: COLORS.background }, rowH: 0.36, colW: [1.35, 0.75, 0.7, 0.8] },
  );
  addFooter(slide5, 5, report.generatedAtLabel, pptx);

  const slide6 = pptx.addSlide();
  slide6.background = { color: COLORS.background };
  addSlideTitle(slide6, "Top Performing Videos", "The strongest recent videos by company and why they likely worked.");
  slide6.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.05, w: 12.25, h: 5.45, rectRadius: 0.08, fill: { color: COLORS.panel }, line: { color: COLORS.grid, transparency: 25 } });
  const rows = report.companies.flatMap((company) =>
    company.topVideos.map((video) => [company.companyName, video.title, video.views.toLocaleString(), video.publishedAt.slice(0, 10)]),
  );
  slide6.addTable(
    [["Company", "Top video", "Views", "Date"], ...rows] as never,
    {
      x: 0.8,
      y: 1.45,
      w: 7.9,
      h: 4.8,
      fontFace: "Space Grotesk",
      fontSize: 8.3,
      color: COLORS.text,
      fill: { color: COLORS.background },
      border: { color: COLORS.grid, pt: 0.7 },
      rowH: 0.4,
      colW: [1.2, 3.2, 0.9, 0.9],
    },
  );
  addBullets(slide6, report.companies.flatMap((company) => [`${company.companyName}: ${company.topVideos[0]?.themes[0] ?? "other"} content is currently driving the strongest visible traction.`]).slice(0, 4), 8.95, 1.55, 3.2, 2.0, 9.6);
  slide6.addText("Strong videos tend to share one of three traits: clear search intent, a strong promise in the title, or an event-led reason to watch now.", {
    x: 8.95,
    y: 3.4,
    w: 3.2,
    h: 0.7,
    fontFace: "Space Grotesk",
    fontSize: 10,
    color: COLORS.muted,
    fit: "shrink",
  });
  addFooter(slide6, 6, report.generatedAtLabel, pptx);

  const slide7 = pptx.addSlide();
  slide7.background = { color: COLORS.background };
  addSlideTitle(slide7, "Content Theme Analysis", "The recurring editorial lanes that appear in the sample set.");
  slide7.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.05, w: 12.25, h: 5.45, rectRadius: 0.08, fill: { color: COLORS.panel }, line: { color: COLORS.grid, transparency: 25 } });
  slide7.addChart(pptx.ChartType.bar, report.companies.map((company) => ({
    name: company.companyName,
    labels: company.contentThemes.map((theme) => theme.theme),
    values: company.contentThemes.map((theme) => Number((theme.share * 100).toFixed(1))),
  })), {
    x: 0.82,
    y: 1.4,
    w: 7.15,
    h: 4.2,
    showLegend: true,
    chartColors: [COLORS.accent, COLORS.accent2, COLORS.accent3, "22C55E"],
    catAxisLabelFontFace: "Space Grotesk",
    valAxisLabelFontFace: "Space Grotesk",
    gridLine: { color: COLORS.grid, transparency: 45 },
    dataLabelColor: COLORS.text,
  } as never);
  addBullets(slide7, [
    "Educational channels skew toward tutorials and webinars.",
    "Product-led channels usually need demos plus proof-driven customer stories to avoid sounding repetitive.",
    "If one theme dominates above 45%, the channel should build adjacent formats to widen the audience funnel.",
  ], 8.35, 1.52, 3.8, 1.5, 10.2);
  slide7.addText("Theme mix snapshot", {
    x: 8.35,
    y: 3.55,
    w: 2.4,
    h: 0.2,
    fontFace: "Space Grotesk",
    fontSize: 12,
    bold: true,
    color: COLORS.text,
  });
  slide7.addText(report.companies.map((company) => `${company.companyName}: ${company.contentThemes.map((theme) => theme.theme).join(", ")}`).join("\n\n"), {
    x: 8.35,
    y: 3.85,
    w: 3.8,
    h: 2.0,
    fontFace: "Space Grotesk",
    fontSize: 9.2,
    color: COLORS.muted,
    fit: "shrink",
  });
  addFooter(slide7, 7, report.generatedAtLabel, pptx);

  const slide8 = pptx.addSlide();
  slide8.background = { color: COLORS.background };
  addSlideTitle(slide8, "Gap Analysis", "What is missing, underused, or strategically open in the current competitor set.");
  slide8.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.05, w: 12.25, h: 5.45, rectRadius: 0.08, fill: { color: COLORS.panel }, line: { color: COLORS.grid, transparency: 25 } });
  addBullets(slide8, report.comparison.gaps.concat(report.comparison.opportunities).slice(0, 6), 0.8, 1.5, 6.1, 4.6, 10.5);
  slide8.addShape(pptx.ShapeType.roundRect, { x: 7.2, y: 1.5, w: 5.25, h: 4.4, rectRadius: 0.08, fill: { color: COLORS.panelAlt }, line: { color: COLORS.grid, transparency: 25 } });
  slide8.addText("Best opening for differentiation", {
    x: 7.5,
    y: 1.8,
    w: 3.3,
    h: 0.2,
    fontFace: "Space Grotesk",
    fontSize: 12,
    bold: true,
    color: COLORS.text,
  });
  slide8.addText("Own a repeatable format that competitors are not leaning on, then convert the strongest long-form topic into short-form assets, comparison clips, and customer proof.", {
    x: 7.5,
    y: 2.15,
    w: 4.45,
    h: 1.2,
    fontFace: "Space Grotesk",
    fontSize: 11,
    color: COLORS.text,
    fit: "shrink",
  });
  slide8.addText("If the competitor set is webinar-heavy, a more varied editorial mix creates immediate contrast.", {
    x: 7.5,
    y: 3.45,
    w: 4.1,
    h: 0.8,
    fontFace: "Space Grotesk",
    fontSize: 10.5,
    color: COLORS.muted,
    fit: "shrink",
  });
  addFooter(slide8, 8, report.generatedAtLabel, pptx);

  const slide9 = pptx.addSlide();
  slide9.background = { color: COLORS.background };
  addSlideTitle(slide9, "Strategic Recommendations", "Actionable moves to improve reach, engagement, and content leverage.");
  slide9.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.05, w: 12.25, h: 5.45, rectRadius: 0.08, fill: { color: COLORS.panel }, line: { color: COLORS.grid, transparency: 25 } });
  addBullets(slide9, report.strategicRecommendations.slice(0, 6), 0.8, 1.45, 11.1, 2.2, 10.8);
  slide9.addShape(pptx.ShapeType.roundRect, { x: 0.8, y: 3.95, w: 11.6, h: 1.7, rectRadius: 0.08, fill: { color: COLORS.panelAlt }, line: { color: COLORS.grid, transparency: 25 } });
  slide9.addText("Recommended funnel", { x: 1.08, y: 4.18, w: 2.1, h: 0.2, fontFace: "Space Grotesk", fontSize: 12, bold: true, color: COLORS.text });
  slide9.addText("Discovery clip -> problem framing -> deeper demo/tutorial -> proof asset -> sales conversation.", { x: 1.08, y: 4.53, w: 10.4, h: 0.45, fontFace: "Space Grotesk", fontSize: 11, color: COLORS.text, fit: "shrink" });
  addFooter(slide9, 9, report.generatedAtLabel, pptx);

  const slide10 = pptx.addSlide();
  slide10.background = { color: COLORS.background };
  addSlideTitle(slide10, "Final Ranking", "The weighted score compares engagement, cadence, views, subscriber scale, and diversity.");
  slide10.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.05, w: 12.25, h: 5.45, rectRadius: 0.08, fill: { color: COLORS.panel }, line: { color: COLORS.grid, transparency: 25 } });
  slide10.addChart(pptx.ChartType.bar, [{ name: "Score", labels: report.comparison.ranking.map((entry) => entry.companyName), values: report.comparison.ranking.map((entry) => entry.score) }], {
    x: 0.82,
    y: 1.45,
    w: 7.2,
    h: 4.25,
    chartColors: [COLORS.accent],
    catAxisLabelFontFace: "Space Grotesk",
    valAxisLabelFontFace: "Space Grotesk",
    gridLine: { color: COLORS.grid, transparency: 45 },
    dataLabelColor: COLORS.text,
    dataLabelPosition: "outEnd",
  } as never);
  slide10.addTable(
    [["Rank", "Company", "Score"], ...report.comparison.ranking.map((entry) => [entry.rank.toString(), entry.companyName, entry.score.toFixed(1)])] as never,
    { x: 8.28, y: 1.55, w: 4.1, h: 2.3, fontFace: "Space Grotesk", fontSize: 9, color: COLORS.text, fill: { color: COLORS.background }, border: { color: COLORS.grid, pt: 0.7 }, rowH: 0.38, colW: [0.6, 2.4, 0.6] },
  );
  slide10.addText(`Winner: ${report.comparison.overallLeader}`, { x: 8.28, y: 4.2, w: 3.0, h: 0.26, fontFace: "Space Grotesk", fontSize: 12, bold: true, color: COLORS.text });
  slide10.addText("The ranking is a strategic composite, not a vanity scoreboard. A lower-ranked channel can still win a specific category such as views or cadence.", { x: 8.28, y: 4.55, w: 3.95, h: 0.85, fontFace: "Space Grotesk", fontSize: 10, color: COLORS.muted, fit: "shrink" });
  addFooter(slide10, 10, report.generatedAtLabel, pptx);

  return pptx;
}
