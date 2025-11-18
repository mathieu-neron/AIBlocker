const API_BASE = 'http://localhost:8080/api';

export type AILikelihood = 'low' | 'medium' | 'high' | 'very_high';

export type ContentType =
  | 'thumbnail'
  | 'narration'
  | 'script'
  | 'video'
  | 'background_music'
  | 'voice_clone'
  | 'deepfake'
  | 'effects';

export interface AIReport {
  reportId: string;
  contentType: ContentType;
  confidenceLevel: number;
  notes?: string;
  timeSubmitted: number;
  upvoteCount: number;
  downvoteCount: number;
  isVipUser: boolean;
  locked: boolean;
}

export interface VideoStatus {
  videoId: string;
  aiLikelihood: AILikelihood;
  totalReports: number;
  contentTypeSummary: Record<ContentType, number>;
  lastUpdated: number;
}

export interface VideoReports {
  videoId: string;
  reports: AIReport[];
}

export interface VideoReportsSummary {
  videoId: string;
  aiLikelihood: AILikelihood;
  totalReports: number;
  contentTypes: Array<{
    type: ContentType;
    reportCount: number;
    avgConfidence: number;
    upvoteCount: number;
    downvoteCount: number;
  }>;
}

export interface BatchVideoStatus {
  videoHashPrefix: string;
  videoId: string;
  videoIdHash: string;
  aiLikelihood: AILikelihood;
  totalReports: number;
}

// Submit AI report
export async function submitReport(
  videoID: string,
  userID: string,
  contentType: ContentType,
  confidenceLevel: number,
  notes?: string
): Promise<any> {
  const response = await fetch(`${API_BASE}/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      videoID,
      userID,
      contentType,
      confidenceLevel,
      notes,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to submit report: ${response.statusText}`);
  }

  return response.json();
}

// Vote on a report
export async function voteOnReport(
  reportId: string,
  userID: string,
  voteType: number
): Promise<any> {
  const response = await fetch(`${API_BASE}/reports/${reportId}/vote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userID,
      type: voteType,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to vote: ${response.statusText}`);
  }

  return response.json();
}

// Get video AI status
export async function getVideoStatus(hashPrefix: string): Promise<VideoStatus[]> {
  const response = await fetch(`${API_BASE}/videos/${hashPrefix}/status`);

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch video status: ${response.statusText}`);
  }

  return response.json();
}

// Get detailed reports for a video
export async function getVideoReports(
  hashPrefix: string,
  contentType?: ContentType,
  limit?: number,
  sortBy?: 'votes' | 'recent'
): Promise<VideoReports> {
  const params = new URLSearchParams();
  if (contentType) params.append('contentType', contentType);
  if (limit) params.append('limit', limit.toString());
  if (sortBy) params.append('sortBy', sortBy);

  const url = `${API_BASE}/videos/${hashPrefix}/reports${params.toString() ? '?' + params.toString() : ''}`;
  const response = await fetch(url);

  if (response.status === 404) {
    return { videoId: '', reports: [] };
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch video reports: ${response.statusText}`);
  }

  return response.json();
}

// Get aggregated summary of reports by content type
export async function getVideoReportsSummary(hashPrefix: string): Promise<VideoReportsSummary | null> {
  const response = await fetch(`${API_BASE}/videos/${hashPrefix}/reports/summary`);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch video reports summary: ${response.statusText}`);
  }

  return response.json();
}

// Batch get video statuses
export async function getVideosBatch(videoHashPrefixes: string[]): Promise<BatchVideoStatus[]> {
  if (videoHashPrefixes.length === 0) return [];

  const response = await fetch(`${API_BASE}/videos/batch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ videoHashPrefixes }),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch batch: ${response.statusText}`);
  }

  const data = await response.json();
  return data.videos;
}

// Helper to check if video should be blocked based on user sensitivity
export function shouldBlockVideo(
  aiLikelihood: AILikelihood,
  sensitivity: 'strict' | 'normal' | 'permissive' | 'disabled'
): boolean {
  if (sensitivity === 'disabled') return false;

  const likelihoodRank = {
    low: 0,
    medium: 1,
    high: 2,
    very_high: 3,
  };

  const thresholds = {
    strict: 1, // Block medium+
    normal: 2, // Block high+
    permissive: 3, // Block very_high only
  };

  const threshold = thresholds[sensitivity];
  return likelihoodRank[aiLikelihood] >= threshold;
}