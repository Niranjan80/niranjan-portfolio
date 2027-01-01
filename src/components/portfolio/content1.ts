// Replace these placeholders with real details.
export const EMAIL = "jagtapniranjan80@gmail.com"; // TODO: replace with Niranjan's real email

export const PHONE = "+91 98928 73906";
export const PHONE_LINK = "tel:+919892873906";

export const GMAIL_COMPOSE_URL =
  "https://mail.google.com/mail/?view=cm&fs=1&to=jagtapniranjan80%40gmail.com";

export const LINKEDIN_URL = "https://www.linkedin.com/"; // TODO: replace with profile URL
export const INSTAGRAM_URL = "https://www.instagram.com/"; // TODO: replace with profile URL

export type Project = {
  slug: string;
  name: string;
  category: string;
  /** Add the real image import here when the asset is available. */
  image?: string;
};

// Order follows the approved Figma frame.
export const PROJECTS: Project[] = [
  { slug: "crox", name: "Crox", category: "Bathing accessories" },
  { slug: "zzz-livings", name: "ZZZ Livings", category: "Bedroom accessories" },
  { slug: "flydex", name: "Flydex", category: "Flight booking app" },
];
