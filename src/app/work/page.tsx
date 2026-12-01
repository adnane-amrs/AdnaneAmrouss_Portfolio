import type { Metadata } from "next";
import { en } from "@/content/en";
import { site } from "@/content/site";
import { Footer } from "@/components/layout/Footer";
import { PageIntro } from "@/components/layout/PageIntro";
import { Projects } from "@/components/sections/Projects";
import { Contact } from "@/components/sections/Contact";

const label = en.nav.links.find((link) => link.id === "projects")?.label ?? "Projects";
const title = `${label} | ${site.name}`;
const description = en.sections.workIntro;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/work" },
};

export default function ProjectsPage() {
  return (
    <>
      <main className="page">
        <PageIntro id="projects" />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
