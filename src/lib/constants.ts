export const TAGS = ["All", "Next.js", "TypeScript", "System Design", "Tools"] as const;
export const TAG_OPTIONS = ["Next.js", "TypeScript", "System Design", "Tools"] as const;

export type TagOption = (typeof TAG_OPTIONS)[number];
