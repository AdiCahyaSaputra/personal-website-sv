export enum EmploymentType {
  FullTime = "Full-time",
  PartTime = "Part-time",
}

export type ExperienceItem = {
  role: string;
  company: string;
  location: string;
  period: string;
  shortYear: string;
  year: number;
  startYear: number;
  startMonth: number;
  type: EmploymentType;
  isCurrent?: boolean;
  summary: string;
};

export type EducationItem = {
  degree: string;
  institution: string;
  location: string;
  period: string;
  shortYear: string;
  isCurrent?: boolean;
  note: string;
};

export const EXPERIENCE: readonly ExperienceItem[] = [
  {
    role: "Python Backend Developer",
    company: "PT Claverio Transformasi Digital",
    location: "Jakarta",
    period: "2026 - Present",
    shortYear: "'26",
    year: 2026,
    startYear: 2026,
    startMonth: 1,
    type: EmploymentType.FullTime,
    isCurrent: true,
    summary:
      "First time using Agentic Workflows. Building iQonvert and Servelio",
  },
  {
    role: "Full-Stack Developer",
    company: "Crosva",
    location: "Adelaide · Remote",
    period: "Jun 2025 - Jul 2026",
    shortYear: "'25",
    year: 2025,
    startYear: 2025,
    startMonth: 6,
    type: EmploymentType.PartTime,
    isCurrent: false,
    summary:
      "Built the Yufo Trade mobile, web, and backend ecosystem, also developed Twillink's core web app.",
  },
  {
    role: "Full-Stack Developer",
    company: "PT Enakans Media Teknologi",
    location: "Jakarta",
    period: "Nov 2024 - Feb 2026",
    shortYear: "'24",
    year: 2024,
    startYear: 2024,
    startMonth: 11,
    type: EmploymentType.FullTime,
    summary:
      "Order capture and billing logic, Oracle DB cross-division reporting, and internal dashboard UI/UX refines.",
  },
  {
    role: "Junior Software Engineer",
    company: "PT Pertamina Bina Medika IHC",
    location: "Jakarta",
    period: "Jun 2024 - Sep 2024",
    shortYear: "'24",
    year: 2024,
    startYear: 2024,
    startMonth: 6,
    type: EmploymentType.FullTime,
    summary:
      "Shipped user features for the SIM Clinic app and refactored legacy code to cut tech debt.",
  },
  {
    role: "Full-Stack Web Developer",
    company: "Mitrain ID",
    location: "Bandung · Remote",
    period: "Nov 2023 - Jun 2024",
    shortYear: "'23",
    year: 2023,
    startYear: 2023,
    startMonth: 11,
    type: EmploymentType.PartTime,
    summary:
      "Delivered a responsive B2B web platform ahead of schedule with cross-functional teams.",
  },
  {
    role: "IT Support",
    company: "SMK Pangeran Wijaya Kusuma",
    location: "Jakarta",
    period: "May 2023 - May 2024",
    shortYear: "'23",
    year: 2023,
    startYear: 2023,
    startMonth: 5,
    type: EmploymentType.FullTime,
    summary:
      "Kept school network connectivity, hardware, and daily operational setups running smoothly.",
  },
];

export const EDUCATION: readonly EducationItem[] = [
  {
    degree: "S1 Informatics Engineering",
    institution: "Metaguna University",
    location: "Jakarta",
    period: "2025 - 2029",
    shortYear: "'25",
    isCurrent: true,
    note: "In progress alongside full-time engineering work.",
  },
  {
    degree: "Software Engineering",
    institution: "SMK Pangeran Wijaya Kusuma",
    location: "Jakarta",
    period: "2020 - 2023",
    shortYear: "'20",
    note: "Survive Covid19. Just watch programming tutorials on youtube all day",
  },
];

export function getYearsOfExperience(now: Date = new Date()): number {
  const earliestMonth = EXPERIENCE.reduce((min, item) => {
    const startIndex = item.startYear * 12 + (item.startMonth - 1);
    return Math.min(min, startIndex);
  }, Number.POSITIVE_INFINITY);

  if (!Number.isFinite(earliestMonth)) {
    return 0;
  }

  const currentMonth = now.getFullYear() * 12 + now.getMonth();
  return Math.max(1, Math.floor((currentMonth - earliestMonth) / 12));
}
