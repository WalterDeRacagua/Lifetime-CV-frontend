export interface Stats {
  totalVisits: number;
  visitsLast30Days: number;
  unreadMessages: number;
  byDay: { day: string; visits: number }[];
  byPath: { path: string; visits: number }[];
  byLanguage: { language: string; visits: number }[];
}

export interface GithubSummary {
  username: string;
  publicRepos: number | null;
  repos: {
    name: string;
    url: string;
    description: string | null;
    language: string | null;
    stars: number;
    pushedAt: string;
  }[];
}
