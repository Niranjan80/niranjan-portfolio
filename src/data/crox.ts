import type { CaseStudyData } from "../components/case-study/types";
const p = "/case-studies/crox/";
const s = (f: string, alt: string, caption?: string) => ({
  src: `${p}${f}.jpg`,
  alt,
  caption,
});

export const crox: CaseStudyData = {
  slug: "crox",
  theme: "crox",
  seo: {
    title: "Crox: Bathroom Fittings App Case Study",
    description:
      "UI/UX case study for a bathroom fittings shopping app serving homeowners and bulk-buying merchants.",
  },
  fonts:
    "https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;700&display=swap",
  hero: {
    title: "Crox",
    intro:
      "A mobile shopping app for premium bathroom fittings, built for two kinds of buyers: homeowners buying one piece and merchants buying by the carton.",
    meta: [
      { k: "Project", v: "Mobile app" },
      { k: "Role", v: "UI/UX Designer and Frontend Developer" },
      { k: "Platform", v: "Mobile" },
      { k: "Tools", v: "Figma" },
    ],
    // figma: add this project's own share link to show the Figma button
    phones: [
      s("user-select", "Choose your account type"),
      s("merchant-product", "Merchant product page with pack sizes"),
    ],
  },
  blocks: [
    {
      type: "intro",
      quote: "Designed to last.",
      title: "The Direction",
      lead: "Taps, showers and faucets are bought on trust. The app needed to feel as dependable as the brass and chrome it sells.",
      body: "So the interface is plain and sturdy: a bold red brand colour used sparingly, clean product photography on a neutral ground, and large, clear actions.",
    },
    {
      type: "compare",
      title: "Two Buyers, One App",
      lead: "A homeowner replacing one basin mixer and a merchant stocking a shop need different things. Instead of two apps, Crox asks once and adapts.",
      items: [
        {
          shot: s("user-product", "Normal user product page"),
          label: "Normal user",
          text: "Buys single items. One price, one quantity, delivered to the home.",
        },
        {
          shot: s("merchant-product", "Merchant product page"),
          label: "Merchant",
          text: "Buys in bulk. Pricing by pack: a single piece, a box of 40 or a carton of 100.",
        },
      ],
    },
    {
      type: "steps",
      dark: true,
      title: "Choosing Your Account",
      lead: "One early question sets the whole experience. Normal users go straight to shopping. Merchants share a few business details and can keep browsing while the team reviews them.",
      steps: [
        { t: "Sign in", d: "Mobile number and a 4-digit OTP, with resend." },
        { t: "Choose", d: "Normal user or merchant." },
        { t: "Verify", d: "Business name, GST (optional), type and location." },
        {
          t: "Wait gracefully",
          d: "A clear review state, expected in 24 to 48 hours.",
        },
      ],
    },
    {
      type: "rail",
      dark: true,
      title: "From Splash to Approval",
      lead: "The onboarding path, screen by screen.",
      shots: [
        s("splash", "Splash", "Splash"),
        s("login", "Login", "Login"),
        s("user-select", "Account type", "Account type"),
        s("verification", "Merchant verification", "Verification"),
        s("under-review", "Under review", "Under review"),
      ],
    },
    {
      type: "rail",
      title: "Easy to Find, Easy to Narrow Down",
      lead: "Products are grouped the way people think about a bathroom: taps, showers, faucets, accessories. Search suggests as you type, and filters cover price, material, finish and mount type.",
      shots: [
        s("home", "Home", "Home"),
        s("list", "Item list", "Item list"),
        s("filters", "Filters", "Filters"),
        s("search", "Search results", "Search"),
      ],
    },
    {
      type: "rail",
      dark: true,
      title: "Rewarding Repeat Orders",
      lead: "Merchants earn points on every order. A progress bar on the account page shows how close the next gift is, and a pop-up after checkout confirms what was just earned.",
      shots: [
        s("rewards", "Reward progress", "Progress"),
        s("points", "Points earned", "Points earned"),
        s("redeem", "Redeem gift", "Redeem"),
      ],
    },
    {
      type: "rail",
      title: "When a Return Is Needed",
      lead: "Returns are a five-step flow with a clear policy before any photos are asked for: select the item, give a reason, read the policy, upload images, review. After that, a timeline shows where the return stands.",
      shots: [
        s("return-1", "Select item", "Select item"),
        s("return-2", "Reason", "Reason"),
        s("return-3", "Policy", "Policy"),
        s("return-4", "Upload images", "Upload"),
        s("return-5", "Summary", "Summary"),
        s("return-status", "Status timeline", "Status"),
      ],
    },
    {
      type: "language",
      title: "A Small, Sturdy System",
      lead: "Product cards, headers and the bottom bar were built once and reused on every screen, including empty states for the cart, wishlist, orders and returns.",
      swatches: [
        { name: "Crox red", hex: "#EC2F17", fg: "#ffffff" },
        { name: "Black", hex: "#111111", fg: "#ffffff" },
        { name: "White", hex: "#FFFFFF", fg: "#111111" },
        { name: "Light grey", hex: "#EBEBEB", fg: "#111111" },
        { name: "Grey", hex: "#666666", fg: "#ffffff" },
      ],
      specimens: [],
      shots: [s("components", "Component library")],
    },
    {
      type: "stack",
      title: "All the Screens",
      lead: "Every state, from first launch to a completed return.",
      shots: [s("overview", "Overview of all screens")],
    },
    {
      type: "contribution",
      title: "My Contribution",
      lead: "I designed Crox end to end and built the component system.",
      tags: [
        "UI/UX Design",
        "User Flows",
        "Mobile App Design",
        "High-Fidelity UI",
        "Design System",
      ],
    },
  ],
  next: { slug: "zzz-living", name: "ZZZ Living" },
};
