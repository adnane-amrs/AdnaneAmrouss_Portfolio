import type { Metadata } from "next";
import { en } from "@/content/en";
import { site } from "@/content/site";
import { Footer } from "@/components/layout/Footer";
import { SkillIndex } from "@/components/sections/SkillIndex";
import { Contact } from "@/components/sections/Contact";

const label = en.nav.links.find((link) => link.id === "skills")?.label ?? "Skills";
const title = `${label} | ${site.name}`;
const description = en.sections.skillsIntro;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/skills" },
};

export default function SkillsPage() {
  return (
    <>
      {/* No top padding: the skill index is a full screen that starts at the very top */}
      <main>
        <SkillIndex />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
