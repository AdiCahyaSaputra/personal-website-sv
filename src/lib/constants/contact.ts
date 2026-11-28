export enum ContactKind {
  Email = "email",
  GitHub = "github",
  LinkedIn = "linkedin",
  Resume = "resume",
}

export type Contact = {
  kind: ContactKind;
  label: string;
  shortLabel: string;
  href: string;
  external: boolean;
};

export const EMAIL_ADDRESS = "adics631@gmail.com";
export const RESUME_URL = "/assets/doc/resume-adi-cahya-saputra.pdf";

export const CONTACTS: readonly Contact[] = [
  {
    kind: ContactKind.Email,
    label: "Email",
    shortLabel: "@",
    href: `mailto:${EMAIL_ADDRESS}`,
    external: false,
  },
  {
    kind: ContactKind.GitHub,
    label: "GitHub",
    shortLabel: "Gh",
    href: "https://github.com/AdiCahyaSaputra",
    external: true,
  },
  {
    kind: ContactKind.LinkedIn,
    label: "LinkedIn",
    shortLabel: "in",
    href: "https://www.linkedin.com/in/adi-cs",
    external: true,
  },
  {
    kind: ContactKind.Resume,
    label: "Résumé",
    shortLabel: "CV",
    href: RESUME_URL,
    external: true,
  },
];
