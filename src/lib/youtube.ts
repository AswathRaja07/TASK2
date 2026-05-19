import { type ChannelCandidate, type ContentTheme, type VideoMetrics } from "@/types/report";

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";
const SAMPLE_VIDEO_LIMIT = 25;

function requireApiKey() {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error("YOUTUBE_API_KEY is missing from the environment.");
  }

  return apiKey;
}

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value: string) {
  return normalizeText(value)
    .split(" ")
    .filter((word) => word.length > 1 && !["the", "and", "for", "with", "from"].includes(word));
}

function jaccardSimilarity(left: string, right: string) {
  const leftTokens = new Set(tokenize(left));
  const rightTokens = new Set(tokenize(right));

  if (leftTokens.size === 0 || rightTokens.size === 0) {
    return 0;
  }

  let intersection = 0;
  for (const token of leftTokens) {
    if (rightTokens.has(token)) {
      intersection += 1;
    }
  }

  const union = new Set([...leftTokens, ...rightTokens]).size;
  return intersection / union;
}

function scoreChannelCandidate(companyName: string, candidate: ChannelCandidate) {
  const normalizedCompany = normalizeText(companyName);
  const normalizedTitle = normalizeText(candidate.channelTitle);
  const normalizedDescription = normalizeText(candidate.description);
  const normalizedUrl = normalizeText(candidate.customUrl ?? "");

  const exactMatch = normalizedTitle.includes(normalizedCompany) ? 0.45 : 0;
  const tokenSimilarity = jaccardSimilarity(normalizedCompany, normalizedTitle);
  const descriptionMatch = normalizedDescription.includes(normalizedCompany) ? 0.22 : 0;
  const urlMatch = normalizedUrl.includes(normalizedCompany.replace(/\s+/g, "")) ? 0.12 : 0;
  const officialSignal = /official|corp|company|brand|tv|channel/.test(normalizedDescription) ? 0.08 : 0;

  return Math.min(1, exactMatch + tokenSimilarity * 0.5 + descriptionMatch + urlMatch + officialSignal);
}

async function fetchYouTubeJson<T>(pathname: string, params: Record<string, string | number | undefined>) {
  const apiKey = requireApiKey();
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }

  searchParams.set("key", apiKey);

  const response = await fetch(`${YOUTUBE_API_BASE}/${pathname}?${searchParams.toString()}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`YouTube API request failed (${response.status}): ${body}`);
  }

  return (await response.json()) as T;
}

export async function searchChannelCandidates(companyName: string) {
  type SearchResponse = {
    items?: Array<{
      id?: {
        channelId?: string;
      };
      snippet?: {
        channelTitle?: string;
        description?: string;
        channelId?: string;
        publishedAt?: string;
        thumbnails?: Record<string, { url: string }>;
      };
    }>;
  };

  const response = await fetchYouTubeJson<SearchResponse>("search", {
    part: "snippet",
    q: companyName,
    type: "channel",
    maxResults: 8,
    order: "relevance",
    safeSearch: "none",
  });

  const candidates = (response.items ?? [])
    .map((item) => {
      const snippet = item.snippet;
      const channelId = item.id?.channelId ?? snippet?.channelId;
      if (!channelId || !snippet?.channelTitle) {
        return null;
      }

      const candidate: ChannelCandidate = {
        channelId,
        channelTitle: snippet.channelTitle,
        description: snippet.description ?? "",
        publishedAt: snippet.publishedAt,
        thumbnails: snippet.thumbnails,
        score: 0,
      };

      return {
        ...candidate,
        score: scoreChannelCandidate(companyName, candidate),
      };
    })
    .filter((candidate): candidate is ChannelCandidate => candidate !== null)
    .sort((left, right) => right.score - left.score);

  return candidates;
}

export async function resolveOfficialChannel(companyName: string) {
  type ChannelResponse = {
    items?: Array<{
      id?: string;
      snippet?: {
        title?: string;
        description?: string;
        customUrl?: string;
        publishedAt?: string;
        thumbnails?: Record<string, { url: string }>;
      };
      statistics?: {
        subscriberCount?: string;
        videoCount?: string;
        viewCount?: string;
      };
      contentDetails?: {
        relatedPlaylists?: {
          uploads?: string;
        };
      };
    }>;
  };

  const candidates = await searchChannelCandidates(companyName);
  if (candidates.length === 0) {
    return null;
  }

  const bestCandidate = candidates[0];
  const response = await fetchYouTubeJson<ChannelResponse>("channels", {
    part: "snippet,statistics,contentDetails",
    id: bestCandidate.channelId,
    maxResults: 1,
  });

  const channel = response.items?.[0];
  if (!channel?.id || !channel.snippet) {
    return null;
  }

  return {
    channelId: channel.id,
    channelTitle: channel.snippet.title ?? bestCandidate.channelTitle,
    description: channel.snippet.description ?? bestCandidate.description,
    customUrl: channel.snippet.customUrl ?? undefined,
    publishedAt: channel.snippet.publishedAt ?? bestCandidate.publishedAt,
    thumbnails: channel.snippet.thumbnails,
    score: bestCandidate.score,
    subscriberCount: channel.statistics?.subscriberCount ? Number(channel.statistics.subscriberCount) : null,
    totalVideos: channel.statistics?.videoCount ? Number(channel.statistics.videoCount) : null,
    totalViews: channel.statistics?.viewCount ? Number(channel.statistics.viewCount) : null,
    uploadsPlaylistId: channel.contentDetails?.relatedPlaylists?.uploads ?? null,
  };
}

function parseDurationToSeconds(duration: string) {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) {
    return 0;
  }

  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  return hours * 3600 + minutes * 60 + seconds;
}

function uniqueValues(values: string[]) {
  return Array.from(new Set(values));
}

const THEME_KEYWORDS: Array<{ theme: ContentTheme; patterns: RegExp[] }> = [
  { theme: "tutorials", patterns: [/tutorial/, /how to/, /guide/, /walkthrough/, /training/, /learn/ ] },
  { theme: "webinars", patterns: [/webinar/, /live/, /session/, /masterclass/, /summit/, /conference/ ] },
  { theme: "product demos", patterns: [/demo/, /product tour/, /showcase/, /feature/, /launch/, /overview/ ] },
  { theme: "podcasts", patterns: [/podcast/, /interview/, /conversation/, /talk/, /roundtable/ ] },
  { theme: "thought leadership", patterns: [/strategy/, /future/, /trend/, /insight/, /vision/, /state of/ ] },
  { theme: "short-form", patterns: [/shorts?/, /reel/, /quick/, /60 seconds?/, /tips?/, /snippet/ ] },
  { theme: "case studies", patterns: [/case study/, /customer story/, /results/, /success story/, /testimonial/ ] },
  { theme: "announcements", patterns: [/announce/, /launch/, /update/, /news/, /release/, /event/ ] },
];

export function classifyThemes(text: string) {
  const normalized = normalizeText(text);
  const themes = new Set<ContentTheme>();

  for (const entry of THEME_KEYWORDS) {
    if (entry.patterns.some((pattern) => pattern.test(normalized))) {
      themes.add(entry.theme);
    }
  }

  if (themes.size === 0) {
    themes.add("other");
  }

  return Array.from(themes);
}

function countThemeWeights(entries: VideoMetrics[]) {
  const weights = new Map<ContentTheme, number>();

  for (const video of entries) {
    for (const theme of video.themes) {
      weights.set(theme, (weights.get(theme) ?? 0) + 1);
    }
  }

  return weights;
}

export async function fetchChannelVideos(uploadsPlaylistId: string) {
  type PlaylistItemsResponse = {
    items?: Array<{
      snippet?: {
        resourceId?: {
          videoId?: string;
        };
        title?: string;
        description?: string;
        publishedAt?: string;
      };
    }>;
  };

  type VideosResponse = {
    items?: Array<{
      id?: string;
      snippet?: {
        title?: string;
        description?: string;
        publishedAt?: string;
      };
      statistics?: {
        viewCount?: string;
        likeCount?: string;
        commentCount?: string;
      };
      contentDetails?: {
        duration?: string;
      };
    }>;
  };

  const playlistResponse = await fetchYouTubeJson<PlaylistItemsResponse>("playlistItems", {
    part: "snippet,contentDetails",
    playlistId: uploadsPlaylistId,
    maxResults: SAMPLE_VIDEO_LIMIT,
  });

  const videoIds = uniqueValues(
    (playlistResponse.items ?? [])
      .map((item) => item.snippet?.resourceId?.videoId)
      .filter((videoId): videoId is string => Boolean(videoId)),
  );

  if (videoIds.length === 0) {
    return [] as VideoMetrics[];
  }

  const videosResponse = await fetchYouTubeJson<VideosResponse>("videos", {
    part: "snippet,statistics,contentDetails",
    id: videoIds.join(","),
    maxResults: SAMPLE_VIDEO_LIMIT,
  });

  const videos = (videosResponse.items ?? [])
    .map((item) => {
      const snippet = item.snippet;
      if (!item.id || !snippet?.title || !snippet.publishedAt) {
        return null;
      }

      const views = item.statistics?.viewCount ? Number(item.statistics.viewCount) : 0;
      const likes = item.statistics?.likeCount ? Number(item.statistics.likeCount) : null;
      const comments = item.statistics?.commentCount ? Number(item.statistics.commentCount) : null;
      const durationSeconds = item.contentDetails?.duration
        ? parseDurationToSeconds(item.contentDetails.duration)
        : 0;
      const themes = classifyThemes(`${snippet.title} ${snippet.description ?? ""}`);
      const engagementRate = views > 0 && likes !== null && comments !== null
        ? ((likes + comments) / views) * 100
        : 0;

      return {
        videoId: item.id,
        title: snippet.title,
        description: snippet.description ?? "",
        publishedAt: snippet.publishedAt,
        url: `https://www.youtube.com/watch?v=${item.id}`,
        durationSeconds,
        views,
        likes,
        comments,
        engagementRate,
        themes,
      } satisfies VideoMetrics;
    })
    .filter((video): video is VideoMetrics => video !== null)
    .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));

  return videos;
}

export function summarizeThemeMix(videos: VideoMetrics[]) {
  const weights = countThemeWeights(videos);
  const total = Array.from(weights.values()).reduce((sum, count) => sum + count, 0);

  return Array.from(weights.entries())
    .map(([theme, count]) => ({
      theme,
      count,
      share: total > 0 ? count / total : 0,
    }))
    .sort((left, right) => right.count - left.count);
}
