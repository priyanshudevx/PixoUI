import type { Metadata } from "next";
import { Landing } from "./landing";

const title = "PixoUI — components for AI products, installed as your own code";
const description =
  "A free, token-driven design system for AI products: 63 components (36 core + 27 AI), 1,709 icons, light/dark and lively/quiet themes with nine accents, installed as source through a shadcn-compatible registry.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "PixoUI",
    "design system",
    "AI components",
    "React components",
    "shadcn registry",
    "Tailwind CSS",
    "animated icons",
  ],
  openGraph: {
    title,
    description,
    type: "website",
    siteName: "PixoUI",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function Home() {
  return <Landing />;
}
