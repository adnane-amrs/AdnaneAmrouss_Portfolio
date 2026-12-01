import type { Metadata } from "next";
import { en } from "@/content/en";
import { site } from "@/content/site";
import { Footer } from "@/components/layout/Footer";
import { PageIntro } from "@/components/layout/PageIntro";
import { Experience } from "@/components/sections/Experience";
import { Contact } from "@/components/sections/Contact";

const label = en.nav.links.find((link) => link.id === "experience")?.label ?? "Experience";
const title = `${label} | ${site.name}`;
const description = en.experience.label;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/experience" },
};

export default function ExperiencePage() {
  return (
    <>
      <main className="page">
        <PageIntro id="experience" />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
