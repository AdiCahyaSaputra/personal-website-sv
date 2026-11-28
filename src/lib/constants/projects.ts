export enum ProjectScope {
  Crosva = "Crosva",
  Personal = "Personal",
}

export type Project = {
  slug: string;
  title: string;
  year: string;
  shortYear: string;
  scope: ProjectScope;
  role: string;
  platforms: string;
  summary: string;
  description: string;
  imgUrl: string;
  alt: string;
  demoUrl?: string;
  stack: readonly string[];
  builtHighlights: readonly string[];
  deepDivePrompt: string;
};

export const PROJECTS: readonly Project[] = [
  {
    slug: "yufo-trade",
    title: "Yufo Trade",
    year: "2025",
    shortYear: "'25",
    scope: ProjectScope.Crosva,
    role: "Full-Stack Developer",
    platforms: "Web & Mobile",
    summary:
      "Supply platform built for Australian tradies to order materials and track site deliveries.",
    description:
      "Built the full product ecosystem at Crosva in Adelaide across the mobile app, public landing page, and backend services connecting ordering, delivery, and supplier workflows.",
    imgUrl: "/assets/project/yufo.webp",
    alt: "Yufo Trade web screen showing on-site tradie material ordering and delivery roles",
    demoUrl: "https://yufotrade.com",
    stack: ["React Native (Expo)", "TypeScript", "NestJS", "PostgreSQL"],
    builtHighlights: [
      "Shipped the mobile app, public landing page, and backend services as one connected product.",
      "Connected product ordering, delivery tracking, and supplier workflows across web and mobile.",
    ],
    deepDivePrompt:
      "Ready for your deeper project notes: architecture choices, hardest bug solved, and team scope.",
  },
  {
    slug: "twillink",
    title: "Twillink",
    year: "2025",
    shortYear: "'25",
    scope: ProjectScope.Crosva,
    role: "Full-Stack Developer",
    platforms: "Web",
    summary:
      "Creator storefront where brands send briefs and book UGC packages from one link.",
    description:
      "Developed and maintained Twillink's core web application at Crosva, helping creators show packages, pricing, sample videos, and proof while letting brands send briefs and files.",
    imgUrl: "/assets/project/twillink.webp",
    alt: "Twillink creator storefront interface displaying packages, pricing, and brand brief flows",
    demoUrl: "https://twillink.com",
    stack: ["Next.js", "TypeScript", "TanStack", "PostgreSQL"],
    builtHighlights: [
      "Built and maintained core web features for creator storefronts and brand collaboration.",
      "Structured package pricing, proof galleries, and brief submission flows for fast onboarding.",
    ],
    deepDivePrompt:
      "Ready for your deeper project notes: core features you owned, media handling, and performance wins.",
  },
  {
    slug: "forumgw",
    title: "ForumGW",
    year: "2024",
    shortYear: "'24",
    scope: ProjectScope.Personal,
    role: "Creator & Full-Stack",
    platforms: "Web",
    summary:
      "Open and anonymous community forum built end to end with a type-safe web stack.",
    description:
      "Personal build focused on fast hashtag filtering, clean thread management, and anonymous discussions with full end-to-end type safety.",
    imgUrl: "/assets/project/forumgw.webp",
    alt: "ForumGW interface showing tagged discussion feed, category sidebar, and thread voting",
    demoUrl: "https://forumgw.vercel.app",
    stack: ["TypeScript", "tRPC", "Prisma ORM", "PostgreSQL"],
    builtHighlights: [
      "Designed and shipped the UI, API layer, and database schema solo with strict end-to-end types.",
      "Implemented tag filtering, bilingual toggle, notifications, and lightweight moderation flows.",
    ],
    deepDivePrompt:
      "Ready for your deeper project notes: repo link, schema decisions, and lessons learned shipping solo.",
  },
];

export function findProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
