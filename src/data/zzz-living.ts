import type { CaseStudyData } from "../components/case-study/types";
const p = "/case-studies/zzz-living/";
const s = (f: string, alt: string, caption?: string) => ({
  src: `${p}${f}.jpg`,
  alt,
  caption,
});

export const zzzLiving: CaseStudyData = {
  slug: "zzz-living",
  theme: "zzz",
  seo: {
    title: "ZZZ Living: Website and Mobile App Case Study",
    description:
      "UI/UX case study for a premium bedding brand: a calm website and mobile app designed in Figma.",
  },
  fonts:
    "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300&family=Inter:wght@300;400;500&display=swap",
  hero: {
    title: "ZZZ",
    suffix: "Living",
    intro:
      "A premium digital experience across web and mobile, built around calm visual hierarchy, effortless product discovery and one consistent way of shopping.",
    meta: [
      { k: "Project", v: "Website and mobile app, client project" },
      { k: "Role", v: "UI/UX Designer" },
      { k: "Platform", v: "Website and iOS app" },
      { k: "Tools", v: "Figma" },
    ],
    // figma: add this project's own share link to show the Figma button
    bg: `${p}hero.jpg`,
  },
  blocks: [
    {
      type: "intro",
      quote: "As considered as the products themselves.",
      title: "The Direction",
      lead: "The experience was designed to feel as considered as the products themselves: quiet, spacious, and focused on the details that matter.",
      body: "Bedding is bought with the hands and the eyes. So the interface steps back, lets the photography carry the warmth, and keeps every screen free of noise.",
    },
    {
      type: "steps",
      title: "Finding the Right Rhythm",
      lead: "The experience follows a simple journey: discover, explore, understand, and decide.",
      steps: [
        {
          t: "Discover",
          d: "A calm home page that opens with the mood of the brand.",
        },
        {
          t: "Explore",
          d: "Collections that invite browsing without filters getting in the way.",
        },
        {
          t: "Understand",
          d: "A product page with room for imagery and the key facts.",
        },
        { t: "Decide", d: "A short, quiet checkout that finishes the job." },
      ],
    },
    {
      type: "stack",
      dark: true,
      title: "The Website",
      lead: "Generous spacing, strong imagery and restrained typography create a premium browsing experience while keeping navigation simple.",
      shots: [
        s("home-1", "ZZZ Living website home page"),
        s("home-2", "Best sellers and collections"),
        s("banner", "Quiet Luxury for Everyday Living banner"),
      ],
    },
    {
      type: "stack",
      title: "Product Discovery",
      lead: "Discovery was kept visual and lightweight, so people can explore collections without unnecessary complexity.",
      shots: [s("collections", "Collections page")],
      caption:
        "Each collection is an image and a name. Nothing else competes for attention.",
    },
    {
      type: "stack",
      dark: true,
      title: "Product Detail",
      lead: "The product page gives imagery the space it needs while keeping essential information and actions within easy reach.",
      shots: [
        s("product", "Signature Cotton Sheet Set product page"),
        s("checkout", "Checkout page"),
      ],
    },
    {
      type: "rail",
      title: "Taking the Experience Smaller",
      lead: "The mobile experience was adapted around touch, smaller screens and focused content, while keeping the visual language of the website.",
      shots: [
        s("m-home", "Mobile home", "Home"),
        s("m-list", "Mobile listing", "Listing"),
        s("m-product", "Mobile product page", "Product"),
        s("m-success", "Order placed", "Order placed"),
        s("m-return", "Returns", "Returns"),
      ],
    },
    {
      type: "pair",
      title: "One System. Two Experiences.",
      lead: "Web and mobile share the same visual language while adapting their layouts and interactions to each platform.",
      wide: s("product", "Product page on web"),
      phone: s("m-product", "Product page on mobile"),
      caption:
        "The same product page. Thumbnails become swipeable images, and the size selector grows to fit a thumb.",
    },
    {
      type: "language",
      title: "The Visual Language",
      lead: "A restrained visual system keeps the experience consistent while the products remain the focus.",
      swatches: [
        { name: "Linen", hex: "#F4F3F0", fg: "#1b1a18" },
        { name: "Oat", hex: "#E6DCCD", fg: "#1b1a18" },
        { name: "Sand", hex: "#D8C2A3", fg: "#1b1a18" },
        { name: "Stone", hex: "#7B766D", fg: "#ffffff" },
        { name: "Ink", hex: "#1B1A18", fg: "#ffffff" },
      ],
      specimens: [
        {
          big: "Aa",
          text: "Inter for interface text, set light and generous.",
          sans: true,
        },
        {
          big: "ZZZ",
          text: "A wide serif wordmark gives the brand its voice.",
        },
      ],
      shots: [s("nav", "Navigation bar"), s("footer", "Footer")],
    },
    {
      type: "triple",
      title: "Small Decisions",
      items: [
        {
          t: "Typography",
          d: "Clear type hierarchy keeps product information easy to scan.",
        },
        {
          t: "Spacing",
          d: "Generous spacing gives the interface its calm and premium character.",
        },
        {
          t: "Components",
          d: "Reusable patterns keep the experience consistent across screens.",
        },
      ],
    },
    {
      type: "gallery",
      dark: true,
      title: "The Final Experience",
      lead: "A consistent digital experience across every screen, from first discovery to product selection.",
      shots: [
        s("shot-1", "Make space for comfort"),
        s("shot-2", "Details that matter"),
        s("shot-3", "Save your favourites"),
        s("shot-4", "Your order at a glance"),
      ],
    },
    {
      type: "contribution",
      title: "My Contribution",
      lead: "I designed the experience from structure to final screens.",
      tags: [
        "UI/UX Design",
        "Website Design",
        "Mobile App Design",
        "User Flows",
        "High-Fidelity UI",
        "Responsive Design",
        "Design System",
      ],
    },
  ],
  next: { slug: "crox", name: "Crox" },
};
