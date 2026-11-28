export enum SkillGroup {
  Backend = "Backend",
  WebMobile = "Web & Mobile",
  DataInfra = "Data & Infra",
  Tools = "Tools",
}

export type TechStack = {
  icon: string;
  name: string;
  group: SkillGroup;
  projectSlugs?: readonly string[];
  invertInLight?: boolean;
};

export const SKILL_GROUPS: readonly SkillGroup[] = [
  SkillGroup.Backend,
  SkillGroup.WebMobile,
  SkillGroup.DataInfra,
  SkillGroup.Tools,
];

export const TECH_STACKS: readonly TechStack[] = [
  {
    icon: "/assets/tech-stack/typescript.svg",
    name: "TypeScript",
    group: SkillGroup.Backend,
    projectSlugs: ["yufo-trade", "twillink", "forumgw"],
  },
  {
    icon: "/assets/tech-stack/python.svg",
    name: "Python",
    group: SkillGroup.Backend,
  },
  {
    icon: "/assets/tech-stack/go.svg",
    name: "Golang",
    group: SkillGroup.Backend,
  },
  {
    icon: "/assets/tech-stack/nestjs.svg",
    name: "NestJS",
    group: SkillGroup.Backend,
    projectSlugs: ["yufo-trade"],
  },
  {
    icon: "/assets/tech-stack/django.svg",
    name: "Django",
    group: SkillGroup.Backend,
  },
  {
    icon: "/assets/tech-stack/laravel.svg",
    name: "Laravel",
    group: SkillGroup.Backend,
  },
  {
    icon: "/assets/tech-stack/trpc.svg",
    name: "tRPC",
    group: SkillGroup.Backend,
    projectSlugs: ["forumgw"],
  },
  {
    icon: "/assets/tech-stack/svelte.svg",
    name: "SvelteKit",
    group: SkillGroup.WebMobile,
  },
  {
    icon: "/assets/tech-stack/nextjs2.svg",
    name: "Next.js",
    group: SkillGroup.WebMobile,
    projectSlugs: ["twillink"],
    invertInLight: true,
  },
  {
    icon: "/assets/tech-stack/expo.svg",
    name: "Expo / React Native",
    group: SkillGroup.WebMobile,
    projectSlugs: ["yufo-trade"],
    invertInLight: true,
  },
  {
    icon: "/assets/tech-stack/tanstack.webp",
    name: "TanStack",
    group: SkillGroup.WebMobile,
    projectSlugs: ["twillink"],
  },
  {
    icon: "/assets/tech-stack/pgsql.svg",
    name: "PostgreSQL",
    group: SkillGroup.DataInfra,
    projectSlugs: ["yufo-trade", "twillink", "forumgw"],
  },
  {
    icon: "/assets/tech-stack/prisma-orm.svg",
    name: "Prisma ORM",
    group: SkillGroup.DataInfra,
    projectSlugs: ["forumgw"],
    invertInLight: true,
  },
  {
    icon: "/assets/tech-stack/redis.svg",
    name: "Redis",
    group: SkillGroup.DataInfra,
  },
  {
    icon: "/assets/tech-stack/docker.svg",
    name: "Docker",
    group: SkillGroup.DataInfra,
  },
  {
    icon: "/assets/tech-stack/git.svg",
    name: "Git",
    group: SkillGroup.DataInfra,
  },
  {
    icon: "/assets/tech-stack/neovim.svg",
    name: "Neovim",
    group: SkillGroup.Tools,
  },
  {
    icon: "/assets/tech-stack/zed.svg",
    name: "Zed",
    group: SkillGroup.Tools,
    invertInLight: true,
  },
  {
    icon: "/assets/tech-stack/codex.svg",
    name: "Codex",
    group: SkillGroup.Tools,
  },
  {
    icon: "/assets/tech-stack/figma.svg",
    name: "Figma",
    group: SkillGroup.Tools,
  },
];

const TECH_NAME_ALIASES: Readonly<Record<string, string>> = {
  "react native (expo)": "Expo / React Native",
};

export function findTechStack(label: string): TechStack | undefined {
  const normalized = label.trim().toLowerCase();
  const canonicalName = TECH_NAME_ALIASES[normalized];

  return TECH_STACKS.find((stack) => {
    const stackLower = stack.name.toLowerCase();
    return (
      stackLower === normalized ||
      (canonicalName !== undefined && stack.name === canonicalName)
    );
  });
}
