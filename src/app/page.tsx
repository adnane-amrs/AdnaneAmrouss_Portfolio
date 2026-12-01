import { Hero } from "@/components/sections/Hero";

// Home: the hero (intro card, portrait, quick numbers, tools strip). Every other part of the site is
// its own page: /work, /about, /experience, /skills, /contact (see components/layout/routes.ts).
export default function Home() {
  return (
    <>
      <main>
        <Hero />
      </main>
    </>
  );
}
