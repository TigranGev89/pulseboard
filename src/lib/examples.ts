import type { TagOption } from "@/lib/constants";

export type ExampleLink = {
  url: string;
  tag: TagOption;
  blurb: string;
  accent: string;
};

/** Curated public links used as visual demos — fetched live when loaded. */
export const EXAMPLE_LINKS: ExampleLink[] = [
  {
    url: "https://nextjs.org/docs/app",
    tag: "Next.js",
    blurb: "App Router docs — Server Components & routing.",
    accent: "#0f9f8a",
  },
  {
    url: "https://www.typescriptlang.org/docs/handbook/intro.html",
    tag: "TypeScript",
    blurb: "Official handbook — types for everyday coding.",
    accent: "#3178c6",
  },
  {
    url: "https://github.com/donnemartin/system-design-primer",
    tag: "System Design",
    blurb: "Scalable systems primer for interviews & architecture.",
    accent: "#102a43",
  },
  {
    url: "https://tailwindcss.com/docs",
    tag: "Tools",
    blurb: "Utility-first CSS docs used to style this board.",
    accent: "#0b7c6b",
  },
];
