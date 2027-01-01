export const EMAIL = "jagtapniranjan80@gmail.com";
export const PHONE = "+91 98928 73906";
/** dialable form of PHONE (tel: links must not contain spaces) */
export const PHONE_HREF = "tel:+919892873906";
/** All of the projects live in one Notion workspace, so every project card opens it. */
export const NOTION_URL =
  "https://deciduous-club-298.notion.site/UI-UX-Designs-60d84800da0c4d5fbb2d39f493dd16b1?source=copy_link";

export type Project = {
  slug: string;
  name: string;
  category: string;
  /** Add the real image import here when the asset is available. */
  image?: string;
  /** Where the card goes (the Notion workspace for now; a case-study page later). */
  href?: string;
  caseStudy?: "crox" | "zzz-living";
};

// Order follows the approved Figma frame.
export const PROJECTS: Project[] = [
  {
    slug: "crox",
    name: "Crox",
    category: "Bathing accessories",
    caseStudy: "crox",
  },
  {
    slug: "zzz-livings",
    name: "ZZZ Livings",
    category: "Bedroom accessories",
    caseStudy: "zzz-living",
  },
  {
    slug: "flydex",
    name: "Flydex",
    category: "Flight booking app",
    href: NOTION_URL,
  },
];
