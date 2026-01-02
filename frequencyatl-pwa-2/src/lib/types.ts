export type PostKind = "news" | "feature" | "photo";

export type PostSummary = {
  kind: PostKind;
  title: string;
  url: string;
  date?: string; // ISO
  author?: string;
  subtitle?: string;
  image?: string;
  location?: string;
};

export type EventSummary = {
  id: string;
  title: string;
  url: string;
  startDate?: string; // ISO
  venue?: string;
  location?: string; // "Atlanta, GA"
  address?: string;
  lineup?: string[];
};
