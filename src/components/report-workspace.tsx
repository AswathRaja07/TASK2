"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Download, Loader2, Sparkles, Wand2 } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

import { ReportCharts } from "@/components/report-charts";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { type IntelligenceReport } from "@/types/report";

const schema = z.object({
  company: z.string().min(2, "Enter your company name."),
  competitor1: z.string().optional(),
  competitor2: z.string().optional(),
  competitor3: z.string().optional(),
  competitor4: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const loadingSteps = ["Fetching channels", "Analysing engagement", "Building strategy report", "Generating PowerPoint"];

function formatMetric(value: number | null | undefined, suffix = "") {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "n/a";
  }

  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value)}${suffix}`;
}

async function downloadPptx(report: IntelligenceReport) {
  const response = await fetch("/api/report/pptx", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ report }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Failed to generate PowerPoint.");
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `video-competitor-intelligence-${new Date().toISOString().slice(0, 10)}.pptx`;
  anchor.click();
  window.URL.revokeObjectURL(url);
}

export function ReportWorkspace() {
  const [report, setReport] = useState<IntelligenceReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [stepMessage, setStepMessage] = useState(loadingSteps[0]);
  const [pptLoading, setPptLoading] = useState(false);

  const { register, handleSubmit, control } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { company: "", competitor1: "", competitor2: "", competitor3: "", competitor4: "" },
  });

  const watchedValues = useWatch({
    control,
    defaultValue: { company: "", competitor1: "", competitor2: "", competitor3: "", competitor4: "" },
  });

  const competitors = [watchedValues.competitor1, watchedValues.competitor2, watchedValues.competitor3, watchedValues.competitor4]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value));

  async function onSubmit(values: FormValues) {
    const companies = [values.company, values.competitor1, values.competitor2, values.competitor3, values.competitor4]
      .map((value) => value?.trim())
      .filter((value): value is string => Boolean(value));

    if (companies.length < 2) {
      toast.error("Enter your company and at least one competitor.");
      return;
    }

    setLoading(true);
    setStepIndex(0);
    setStepMessage(loadingSteps[0]);
    setReport(null);

    const stepTimer = window.setInterval(() => {
      setStepIndex((current) => {
        const next = Math.min(current + 1, loadingSteps.length - 1);
        setStepMessage(loadingSteps[next]);
        return next;
      });
    }, 2200);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companies }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Analysis failed.");
      }

      const data = (await response.json()) as { report: IntelligenceReport };
      setReport(data.report);
      toast.success("Report generated from live YouTube data.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unexpected error.");
    } finally {
      window.clearInterval(stepTimer);
      setLoading(false);
      setStepIndex(loadingSteps.length - 1);
      setStepMessage(loadingSteps[loadingSteps.length - 1]);
    }
  }

  async function handleCopyInsights() {
    if (!report) {
      return;
    }

    const text = [`Overall leader: ${report.comparison.overallLeader}`, ...report.keyInsights, ...report.strategicRecommendations].join("\n");
    await navigator.clipboard.writeText(text);
    toast.success("Insights copied to clipboard.");
  }

  async function handleDownloadPptx() {
    if (!report) {
      return;
    }

    setPptLoading(true);
    try {
      await downloadPptx(report);
      toast.success("PowerPoint downloaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to download PowerPoint.");
    } finally {
      setPptLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 -z-10 subtle-grid opacity-60" />
      <div className="absolute left-0 top-0 -z-10 h-72 w-72 rounded-full bg-violet-400/18 blur-3xl" />
      <div className="absolute right-0 top-24 -z-10 h-80 w-80 rounded-full bg-fuchsia-300/18 blur-3xl" />

      <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 py-6 lg:px-8">
        <header className="glass-panel rounded-[32px] border border-violet-200 p-4 shadow-2xl shadow-violet-500/10">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs uppercase tracking-[0.28em] text-violet-700/90">
                <Sparkles className="h-3.5 w-3.5" />
                Public YouTube data only
              </div>
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">
                Video Competitor Intelligence <span className="gradient-text">& Report Generator</span>
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-7 text-violet-950/70 md:text-lg">
                Compare up to four companies against your own brand using real YouTube channel and video data, then export a client-ready PowerPoint with strategic observations, charts, and recommendations.
              </p>
            </div>
            <div className="flex items-center gap-3 self-start md:self-auto">
              <ThemeToggle />
              <Badge variant="secondary" className="border-violet-200 bg-violet-50 px-3 py-1 text-violet-900">
                Export timestamp included
              </Badge>
            </div>
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-violet-200 bg-white/90">
            <CardHeader>
              <CardTitle>Run a live competitor analysis</CardTitle>
              <CardDescription>
                Enter your company and up to four competitor names. The app resolves likely official YouTube channels, pulls public metadata, and builds the report from actual channel behavior.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
                <div className="grid gap-4 md:grid-cols-2">
                  <Input placeholder="Your company name" {...register("company")} />
                  <Input placeholder="Competitor 1" {...register("competitor1")} />
                  <Input placeholder="Competitor 2" {...register("competitor2")} />
                  <Input placeholder="Competitor 3" {...register("competitor3")} />
                  <Input placeholder="Competitor 4" {...register("competitor4")} />
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button type="submit" size="lg" className="bg-primary text-primary-foreground" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                    Generate report
                  </Button>
                  <Button type="button" variant="outline" size="lg" onClick={handleCopyInsights} disabled={!report}>
                    <Copy className="h-4 w-4" />
                    Copy insights
                  </Button>
                  <Button type="button" variant="accent" size="lg" onClick={handleDownloadPptx} disabled={!report || pptLoading}>
                    {pptLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    Download PPTX
                  </Button>
                </div>
              </form>

              <AnimatePresence>
                {loading && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 12 }}
                    className="mt-6 rounded-3xl border border-violet-200 bg-violet-50 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between text-sm text-violet-900/75">
                      <span>{stepMessage}</span>
                      <span>{Math.round(((stepIndex + 1) / loadingSteps.length) * 100)}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-violet-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-purple-300 transition-all duration-700"
                        style={{ width: `${((stepIndex + 1) / loadingSteps.length) * 100}%` }}
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-violet-700">
                      {loadingSteps.map((message, index) => (
                        <span
                          key={message}
                          className={`rounded-full border px-3 py-1 ${index <= stepIndex ? "border-violet-300 bg-violet-100 text-violet-900" : "border-violet-200 bg-white text-violet-500"}`}
                        >
                          {message}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          <Card className="border-violet-200 bg-white/90">
            <CardHeader>
              <CardTitle>How it works</CardTitle>
              <CardDescription>
                This workflow uses live public metadata and a deterministic scoring model to turn raw channel facts into strategy.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-3xl border border-violet-200 bg-violet-50 p-4">
                <h3 className="mb-2 text-sm font-semibold text-violet-950">1. Channel matching</h3>
                <p className="text-sm leading-6 text-violet-950/70">
                  Company names are searched against YouTube channels, then scored for likelihood of being the official brand channel.
                </p>
              </div>
              <div className="rounded-3xl border border-violet-200 bg-violet-50 p-4">
                <h3 className="mb-2 text-sm font-semibold text-violet-950">2. Metrics collection</h3>
                <p className="text-sm leading-6 text-violet-950/70">
                  Subscriber counts, video counts, views, upload cadence, engagement, and sample video performance are fetched directly from YouTube.
                </p>
              </div>
              <div className="rounded-3xl border border-violet-200 bg-violet-50 p-4">
                <h3 className="mb-2 text-sm font-semibold text-violet-950">3. Strategic synthesis</h3>
                <p className="text-sm leading-6 text-violet-950/70">
                  The report identifies leaders, content gaps, format concentration, and actionable opportunities to differentiate your video strategy.
                </p>
              </div>
              <Separator className="bg-violet-200" />
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-3xl border border-violet-200 bg-white p-4">
                  <div className="text-xs uppercase tracking-[0.24em] text-violet-700/80">Competitors entered</div>
                  <div className="mt-2 text-2xl font-semibold text-violet-950">{competitors.length}</div>
                </div>
                <div className="rounded-3xl border border-violet-200 bg-white p-4">
                  <div className="text-xs uppercase tracking-[0.24em] text-violet-700/80">Report status</div>
                  <div className="mt-2 text-2xl font-semibold text-violet-950">{report ? "Ready" : "Waiting"}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {report && (
          <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="border-violet-200 bg-white/90">
                <CardContent className="p-5">
                  <div className="text-sm text-violet-700">Leader</div>
                  <div className="mt-2 text-xl font-semibold">{report.comparison.overallLeader}</div>
                </CardContent>
              </Card>
              <Card className="border-violet-200 bg-white/90">
                <CardContent className="p-5">
                  <div className="text-sm text-violet-700">Best engagement</div>
                  <div className="mt-2 text-xl font-semibold">{report.comparison.strongestEngagement}</div>
                </CardContent>
              </Card>
              <Card className="border-violet-200 bg-white/90">
                <CardContent className="p-5">
                  <div className="text-sm text-violet-700">Most consistent</div>
                  <div className="mt-2 text-xl font-semibold">{report.comparison.mostConsistent}</div>
                </CardContent>
              </Card>
              <Card className="border-violet-200 bg-white/90">
                <CardContent className="p-5">
                  <div className="text-sm text-violet-700">Generated at</div>
                  <div className="mt-2 text-xl font-semibold">{report.generatedAtLabel}</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
              <Card className="border-violet-200 bg-white/90">
                <CardHeader>
                  <CardTitle>Executive summary</CardTitle>
                  <CardDescription>{report.executiveSummary}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3 lg:grid-cols-3">
                    {report.companies.map((company) => (
                      <div key={company.companyName} className="rounded-3xl border border-violet-200 bg-violet-50 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-medium text-violet-950">{company.companyName}</div>
                            <div className="text-xs text-violet-700">{company.matchedChannelName}</div>
                          </div>
                          <Badge variant="accent" className="bg-violet-200 text-violet-950">
                            {company.score.toFixed(1)}
                          </Badge>
                        </div>
                        <div className="mt-4 space-y-2 text-sm text-violet-950/75">
                          <div>Engagement: {formatMetric(company.engagementRate, "%")}</div>
                          <div>Avg views: {formatMetric(company.averageViews)}</div>
                          <div>Cadence: {company.averageDaysBetweenUploads === null ? "n/a" : `${company.averageDaysBetweenUploads.toFixed(1)} days`}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-violet-200 bg-white/90">
                <CardHeader>
                  <CardTitle>Strategic notes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {report.keyInsights.map((insight) => (
                    <div key={insight} className="rounded-3xl border border-violet-200 bg-violet-50 p-4 text-sm leading-6 text-violet-950/75">
                      {insight}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <ReportCharts report={report} />

            <div className="grid gap-6 xl:grid-cols-2">
              <Card className="border-violet-200 bg-white/90">
                <CardHeader>
                  <CardTitle>Comparison table</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-hidden rounded-3xl border border-violet-200">
                    <table className="min-w-full divide-y divide-violet-100 text-sm">
                      <thead className="bg-violet-50 text-left text-xs uppercase tracking-[0.2em] text-violet-700">
                        <tr>
                          <th className="px-4 py-3">Company</th>
                          <th className="px-4 py-3">Subs</th>
                          <th className="px-4 py-3">Views</th>
                          <th className="px-4 py-3">Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-violet-100">
                        {report.companies.map((company) => (
                          <tr key={company.companyName} className="bg-transparent">
                            <td className="px-4 py-3 font-medium text-violet-950">{company.companyName}</td>
                            <td className="px-4 py-3 text-violet-950/75">{company.subscriberCount?.toLocaleString() ?? "n/a"}</td>
                            <td className="px-4 py-3 text-violet-950/75">{company.totalViews?.toLocaleString() ?? "n/a"}</td>
                            <td className="px-4 py-3 text-violet-950/75">{company.score.toFixed(1)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-violet-200 bg-white/90">
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                  <CardDescription>Turn the data into a practical publishing plan.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {report.strategicRecommendations.map((recommendation, index) => (
                    <div key={`${index}-${recommendation}`} className="rounded-3xl border border-violet-200 bg-violet-50 p-4 text-sm leading-6 text-violet-950/75">
                      {recommendation}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </motion.section>
        )}
      </section>
    </main>
  );
}
