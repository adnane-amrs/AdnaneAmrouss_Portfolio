import type { Metadata } from "next";
import { en } from "@/content/en";
import { site } from "@/content/site";
import { Footer } from "@/components/layout/Footer";
import { PageIntro } from "@/components/layout/PageIntro";
import { About } from "@/components/sections/About";
import { WorldMap } from "@/components/sections/WorldMap";
import { Experience } from "@/components/sections/Experience";
import { Contact } from "@/components/sections/Contact";

const label = en.nav.links.find((link) => link.id === "about")?.label ?? "About";
const title = `${label} | ${site.name}`;
const description = en.about.paragraphs[0];

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <main className="page">
        <PageIntro id="about" />
        <About />
        <WorldMap />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
