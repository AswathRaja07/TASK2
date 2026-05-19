import {
  type CompanyInput,
  type CompanyMetrics,
  type CompanyReport,
  type ComparisonRankingEntry,
  type IntelligenceReport,
  type VideoMetrics,
} from "@/types/report";
import {
  fetchChannelVideos,
  resolveOfficialChannel,
  summarizeThemeMix,
} from "@/lib/youtube";

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function standardDeviation(values: number[]) {
  if (values.length < 2) {
    return 0;
  }

  const mean = average(values);
  const variance = average(values.map((value) => (value - mean) ** 2));
  return Math.sqrt(variance);
}

function formatCompanyUrl(channelId: string) {
  return `https://www.youtube.com/channel/${channelId}?view_as=subscriber`;
}

function computeUploadGaps(videos: VideoMetrics[]) {
  const timestamps = videos
    .map((video) => new Date(video.publishedAt).getTime())
    .filter((value) => Number.isFinite(value))
    .sort((left, right) => left - right);

  const gaps: number[] = [];
  for (let index = 1; index < timestamps.length; index += 1) {
    gaps.push((timestamps[index] - timestamps[index - 1]) / (1000 * 60 * 60 * 24));
  }

  return gaps;
}

function buildCompanyNarrative(company: CompanyMetrics, allCompanies: CompanyMetrics[]) {
  const peerAverageEngagement = average(allCompanies.map((entry) => entry.engagementRate));
  const peerAverageViews = average(allCompanies.map((entry) => entry.averageViews));
  const peerAverageCadence = average(
    allCompanies.map((entry) => entry.averageDaysBetweenUploads ?? 45),
  );

  const dominantTheme = company.contentThemes[0];
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const recommendations: string[] = [];

  if (company.engagementRate >= peerAverageEngagement * 1.2) {
    strengths.push(
      `Engagement efficiency is above the peer average at ${company.engagementRate.toFixed(2)}%, which suggests the audience is reacting strongly to the current video angles.`,
    );
  } else if (company.engagementRate < peerAverageEngagement * 0.85) {
    weaknesses.push(
      `Engagement is lagging peers at ${company.engagementRate.toFixed(2)}%, so the channel is earning views without converting enough of that attention into reactions.`,
    );
  }

  if (company.averageViews >= peerAverageViews * 1.2) {
    strengths.push(
      `Average views per sampled video are well above the set benchmark, which means the channel has repeatable reach rather than one-off spikes.`,
    );
  } else if (company.averageViews < peerAverageViews * 0.8) {
    weaknesses.push(
      `Average views trail the comparison set, indicating that the current packaging or topics are not consistently breaking through the feed.`,
    );
  }

  if (company.averageDaysBetweenUploads !== null && company.averageDaysBetweenUploads <= peerAverageCadence * 0.8) {
    strengths.push(
      `Posting cadence is faster than the group norm at about ${company.averageDaysBetweenUploads.toFixed(1)} days between uploads, which improves algorithmic surface area.`,
    );
  } else if (company.averageDaysBetweenUploads !== null && company.averageDaysBetweenUploads > peerAverageCadence * 1.25) {
    weaknesses.push(
      `Uploads are spaced at about ${company.averageDaysBetweenUploads.toFixed(1)} days apart, which is slower than the set average and can create audience forgetfulness.`,
    );
  }

  if (company.shortFormShare < 0.12) {
    weaknesses.push(
      "Short-form content is underrepresented, which reduces the channel's ability to capture top-of-funnel discovery on fast-scrolling surfaces.",
    );
    recommendations.push("Test a recurring short-form series that converts the strongest long-form ideas into 30-60 second hooks.");
  }

  if (dominantTheme && dominantTheme.share >= 0.45 && dominantTheme.theme === "webinars") {
    strengths.push(
      "The channel leans heavily into webinars, which is useful for late-stage buyers but can narrow reach if it is the only dominant format.",
    );
    recommendations.push("Pair webinars with shorter clips, teaser edits, and follow-up explainers so the live content can work harder after the event.");
  }

  if (dominantTheme && dominantTheme.share >= 0.45 && dominantTheme.theme === "tutorials") {
    strengths.push(
      "Tutorial-led content is a meaningful pillar, which usually maps well to search-driven intent and problem-solving use cases.",
    );
    recommendations.push("Keep the tutorial backbone, but add more opinionated comparison and case-study content to deepen differentiation.");
  }

  if (company.contentThemes.length <= 2) {
    weaknesses.push("The format mix is narrow, which limits the channel's ability to discover new demand pockets or audience segments.");
    recommendations.push("Broaden the mix with interviews, customer stories, and product walk-throughs to diversify reach.");
  }

  if (strengths.length === 0) {
    strengths.push("The channel has a usable content base with measurable audience response signals and enough data to benchmark further optimization.");
  }

  if (weaknesses.length === 0) {
    weaknesses.push("No severe structural weakness surfaced in the sampled data, so the next gain will likely come from optimization rather than a major strategy reset.");
  }

  if (recommendations.length === 0) {
    recommendations.push("Lean into the formats that already generate the best engagement and repackage them into more frequent, modular releases.");
  }

  return {
    strategicStrengths: strengths,
    strategicWeaknesses: weaknesses,
    recommendedMoves: recommendations,
  };
}

function buildRankingScore(company: CompanyMetrics, peerMetrics: CompanyMetrics[]) {
  const normalizeAscending = (value: number | null, getter: (entry: CompanyMetrics) => number | null) => {
    const values = peerMetrics.map(getter).filter((metric): metric is number => metric !== null);
    if (values.length === 0 || value === null) {
      return 50;
    }

    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    if (minValue === maxValue) {
      return 50;
    }

    return ((value - minValue) / (maxValue - minValue)) * 100;
  };

  const normalizeDescending = (value: number | null, getter: (entry: CompanyMetrics) => number | null) => {
    const values = peerMetrics.map(getter).filter((metric): metric is number => metric !== null);
    if (values.length === 0 || value === null) {
      return 50;
    }

    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    if (minValue === maxValue) {
      return 50;
    }

    return ((maxValue - value) / (maxValue - minValue)) * 100;
  };

  const engagementScore = normalizeAscending(company.engagementRate, (entry) => entry.engagementRate);
  const viewsScore = normalizeAscending(company.averageViews, (entry) => entry.averageViews);
  const subscriberScore = normalizeAscending(company.subscriberCount, (entry) => entry.subscriberCount);
  const cadenceScore = normalizeDescending(company.averageDaysBetweenUploads, (entry) => entry.averageDaysBetweenUploads);
  const diversityScore = clamp((company.contentThemes.length / 6) * 100);
  const shortFormScore = clamp(company.shortFormShare * 100);

  return clamp(
    engagementScore * 0.26 +
      viewsScore * 0.2 +
      cadenceScore * 0.18 +
      subscriberScore * 0.16 +
      diversityScore * 0.1 +
      shortFormScore * 0.1,
  );
}

function buildExecutiveSummary(companies: CompanyMetrics[], ranking: ComparisonRankingEntry[]) {
  const leader = ranking[0]?.companyName ?? "No clear leader";
  const strongestEngagement = [...companies].sort((left, right) => right.engagementRate - left.engagementRate)[0];
  const mostConsistent = [...companies].sort((left, right) => {
    const leftGap = left.averageDaysBetweenUploads ?? Number.POSITIVE_INFINITY;
    const rightGap = right.averageDaysBetweenUploads ?? Number.POSITIVE_INFINITY;
    return leftGap - rightGap;
  })[0];

  return `The comparison points to ${leader} as the strongest overall video competitor, while ${strongestEngagement?.companyName ?? "the set"} converts attention into reactions most efficiently. ${mostConsistent?.companyName ?? "The most consistent channel"} publishes on the steadiest cadence, but the broader opportunity is to combine stronger packaging, more deliberate format variety, and short-form distribution around the highest-performing themes.`;
}

function buildGroupInsights(companies: CompanyMetrics[]) {
  const averageShortForm = average(companies.map((entry) => entry.shortFormShare));
  const webinarHeavy = companies.filter((company) => company.contentThemes.find((theme) => theme.theme === "webinars" && theme.share > 0.35));
  const tutorialHeavy = companies.filter((company) => company.contentThemes.find((theme) => theme.theme === "tutorials" && theme.share > 0.35));
  const podcastCoverage = companies.some((company) => company.contentThemes.some((theme) => theme.theme === "podcasts" && theme.share > 0.15));
  const shortFormCoverage = companies.some((company) => company.shortFormShare > 0.15);

  const insights: string[] = [];

  if (webinarHeavy.length > 0) {
    insights.push(`${webinarHeavy.map((company) => company.companyName).join(", ")} lean heavily into webinar-style content, which often supports deeper sales conversations but can limit reach outside the existing audience.`);
  }

  if (tutorialHeavy.length > 0) {
    insights.push(`${tutorialHeavy.map((company) => company.companyName).join(", ")} have a stronger tutorial orientation, a sign that their channels are built more for search-driven intent than for brand-led storytelling.`);
  }

  if (!podcastCoverage) {
    insights.push("None of the sampled channels show meaningful podcast or interview usage, leaving an obvious thought-leadership opportunity open.");
  }

  if (!shortFormCoverage || averageShortForm < 0.12) {
    insights.push("Short-form usage is thin across the set, so a concise social-first series is a low-cost differentiation lever.");
  }

  if (insights.length === 0) {
    insights.push("The competitor set is relatively balanced, so the largest leverage will come from better topic packaging rather than a complete format overhaul.");
  }

  return insights;
}

export async function buildIntelligenceReport(inputs: CompanyInput[]): Promise<IntelligenceReport> {
  const normalizedInputs = inputs.filter((entry) => entry.name.trim().length > 0);
  if (normalizedInputs.length === 0) {
    throw new Error("At least one company name is required.");
  }

  const resolvedCompanies = await Promise.all(
    normalizedInputs.map(async (entry) => {
      const channel = await resolveOfficialChannel(entry.name);
      if (!channel?.uploadsPlaylistId) {
        throw new Error(`Unable to find a usable YouTube channel for ${entry.name}.`);
      }

      const videos = await fetchChannelVideos(channel.uploadsPlaylistId);
      const themeMix = summarizeThemeMix(videos);
      const uploadedDates = videos.map((video) => new Date(video.publishedAt)).filter((date) => !Number.isNaN(date.getTime()));
      const uploadGaps = computeUploadGaps(videos);
      const averageDaysBetweenUploads = uploadGaps.length > 0 ? average(uploadGaps) : null;
      const shortFormShare = videos.length > 0 ? videos.filter((video) => video.durationSeconds > 0 && video.durationSeconds <= 60).length / videos.length : 0;
      const averageViews = average(videos.map((video) => video.views));
      const likesValues = videos.map((video) => video.likes).filter((value): value is number => value !== null);
      const commentsValues = videos.map((video) => video.comments).filter((value): value is number => value !== null);
      const averageLikes = average(likesValues);
      const averageComments = average(commentsValues);
      const engagementRate = average(videos.map((video) => video.engagementRate));
      const topVideos = [...videos]
        .sort((left, right) => right.views - left.views)
        .slice(0, 3);

      const companyMetrics: CompanyMetrics = {
        companyName: entry.name,
        matchedChannelName: channel.channelTitle,
        matchedConfidence: channel.score,
        channelId: channel.channelId,
        channelUrl: formatCompanyUrl(channel.channelId),
        description: channel.description,
        subscriberCount: channel.subscriberCount,
        totalVideos: channel.totalVideos,
        totalViews: channel.totalViews,
        averageViews,
        averageLikes,
        averageComments,
        engagementRate,
        uploadCount: videos.length,
        latestUploadDate: uploadedDates.length > 0 ? uploadedDates.sort((left, right) => right.getTime() - left.getTime())[0].toISOString() : null,
        averageDaysBetweenUploads,
        consistencyScore: clamp(100 - (standardDeviation(uploadGaps) * 7 + (averageDaysBetweenUploads ?? 30) * 1.1)),
        shortFormShare,
        contentThemes: themeMix,
        topVideos,
        videosSampled: videos.length,
        dataCoverageNote: videos.length < 10
          ? "The channel has limited recent sample coverage in the API window, so insights lean on the latest visible uploads."
          : "Insights use the latest sampled uploads exposed by the YouTube API.",
      };

      return companyMetrics;
    }),
  );

  const companyReports = resolvedCompanies.map((company) => {
    const narrative = buildCompanyNarrative(company, resolvedCompanies);
    const score = buildRankingScore(company, resolvedCompanies);

    return {
      ...company,
      strategicStrengths: narrative.strategicStrengths,
      strategicWeaknesses: narrative.strategicWeaknesses,
      recommendedMoves: narrative.recommendedMoves,
      score,
    } satisfies CompanyReport;
  });

  const ranking: ComparisonRankingEntry[] = [...companyReports]
    .sort((left, right) => right.score - left.score)
    .map((company, index) => ({
      companyName: company.companyName,
      score: company.score,
      rank: index + 1,
    }));

  const overallLeader = ranking[0]?.companyName ?? "No clear leader";
  const strongestEngagement = [...companyReports].sort((left, right) => right.engagementRate - left.engagementRate)[0]?.companyName ?? "No clear leader";
  const mostConsistent = [...companyReports].sort((left, right) => {
    const leftValue = left.averageDaysBetweenUploads ?? Number.POSITIVE_INFINITY;
    const rightValue = right.averageDaysBetweenUploads ?? Number.POSITIVE_INFINITY;
    return leftValue - rightValue;
  })[0]?.companyName ?? "No clear leader";

  const allThemes = companyReports.flatMap((company) => company.contentThemes.map((theme) => theme.theme));
  const missingThemes = [
    "podcasts",
    "case studies",
    "short-form",
    "webinars",
    "tutorials",
    "product demos",
    "thought leadership",
  ].filter((theme) => !allThemes.includes(theme as never));

  const gaps = [
    ...(missingThemes.length > 0
      ? [`No company in the set meaningfully owns: ${missingThemes.join(", ")}.`]
      : []),
    ...companyReports.flatMap((company) =>
      company.shortFormShare < 0.12 ? [`${company.companyName} could add a short-form layer to extend reach beyond the main channel audience.`] : [],
    ),
  ];

  const opportunities = [
    "Build a repeatable short-form series that turns high-value webinar or tutorial moments into snackable clips.",
    "Own at least one format the competitor set underuses, such as customer stories or executive interviews.",
    "Package the strongest topic into a recurring series so the audience can recognize a consistent editorial lane.",
  ];

  const executiveSummary = buildExecutiveSummary(companyReports, ranking);
  const keyInsights = buildGroupInsights(companyReports);
  const strategicRecommendations = companyReports
    .slice()
    .sort((left, right) => right.score - left.score)
    .flatMap((company) => company.recommendedMoves)
    .slice(0, 6);

  return {
    generatedAt: new Date().toISOString(),
    generatedAtLabel: new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date()),
    inputs: normalizedInputs,
    companies: companyReports,
    comparison: {
      overallLeader,
      strongestEngagement,
      mostConsistent,
      bestCadence: mostConsistent,
      ranking,
      gaps,
      opportunities,
    },
    executiveSummary,
    keyInsights,
    strategicRecommendations,
    notes: [
      "All metrics are sourced from public YouTube metadata exposed through the YouTube Data API v3.",
      "Subscriber counts, like counts, or comment counts can be hidden by channel settings, so the analysis gracefully handles missing values.",
      "Channel matching uses a confidence score based on name similarity and channel metadata; review the matched channel names before using the report externally.",
    ],
  } satisfies IntelligenceReport;
}
