export type ContentTheme =
  | "tutorials"
  | "webinars"
  | "product demos"
  | "podcasts"
  | "thought leadership"
  | "short-form"
  | "case studies"
  | "announcements"
  | "other";

export interface CompanyInput {
  name: string;
}

export interface ChannelCandidate {
  channelId: string;
  channelTitle: string;
  description: string;
  customUrl?: string;
  publishedAt?: string;
  thumbnails?: Record<string, { url: string }>;
  score: number;
}

export interface VideoMetrics {
  videoId: string;
  title: string;
  description: string;
  publishedAt: string;
  url: string;
  durationSeconds: number;
  views: number;
  likes: number | null;
  comments: number | null;
  engagementRate: number;
  themes: ContentTheme[];
}

export interface CompanyMetrics {
  companyName: string;
  matchedChannelName: string;
  matchedConfidence: number;
  channelId: string;
  channelUrl: string;
  description: string;
  subscriberCount: number | null;
  totalVideos: number | null;
  totalViews: number | null;
  averageViews: number;
  averageLikes: number;
  averageComments: number;
  engagementRate: number;
  uploadCount: number;
  latestUploadDate: string | null;
  averageDaysBetweenUploads: number | null;
  consistencyScore: number;
  shortFormShare: number;
  contentThemes: Array<{
    theme: ContentTheme;
    count: number;
    share: number;
  }>;
  topVideos: VideoMetrics[];
  videosSampled: number;
  dataCoverageNote: string;
}

export interface CompanyReport extends CompanyMetrics {
  strategicStrengths: string[];
  strategicWeaknesses: string[];
  recommendedMoves: string[];
  score: number;
}

export interface ComparisonRankingEntry {
  companyName: string;
  score: number;
  rank: number;
}

export interface IntelligenceReport {
  generatedAt: string;
  generatedAtLabel: string;
  inputs: CompanyInput[];
  companies: CompanyReport[];
  comparison: {
    overallLeader: string;
    strongestEngagement: string;
    mostConsistent: string;
    bestCadence: string;
    ranking: ComparisonRankingEntry[];
    gaps: string[];
    opportunities: string[];
  };
  executiveSummary: string;
  keyInsights: string[];
  strategicRecommendations: string[];
  notes: string[];
}

export interface AnalysisRequestBody {
  companies: string[];
}
