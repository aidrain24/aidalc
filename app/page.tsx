import Hero from "./components/hero-section/Hero";
import Skills from "./components/skills-section/Skills";
import Works from "./components/work-section/Works";
import About from "./components/about-section/About";
import Contact from "./components/contact+footer/Contact";
import Footer from "./components/contact+footer/Footer";
import BackToTop from "./components/ui/BackToTop";
import { DEFAULT_CODING_SKILLS } from "./data/skillsGraph";
import { getCodingSkills, skillsDbConfigured } from "./lib/skillsDb";

// ISR: homepage stays fast/static; dashboard saves call
// revalidatePath("/") so skill edits appear on next load, and this
// 30s window is only a fallback refresh.
export const revalidate = 30;

async function loadCodingSkills() {
  if (!skillsDbConfigured()) return DEFAULT_CODING_SKILLS;
  try {
    return (await getCodingSkills()) ?? DEFAULT_CODING_SKILLS;
  } catch (error) {
    console.error(
      "homepage: getCodingSkills failed, using defaults",
      error instanceof Error ? `${error.name}: ${error.message}` : error
    );
    return DEFAULT_CODING_SKILLS;
  }
}

export default async function Home() {
  const codingSkills = await loadCodingSkills();
  return (
    <main id="main-content" className="home-shell">
      {/* Ambient animated background layers (decorative only). */}
      <div aria-hidden="true" className="home-bg">
        <span className="home-bg__glow home-bg__glow--teal" />
        <span className="home-bg__glow home-bg__glow--sand" />
        <span className="home-bg__glow home-bg__glow--deep" />
        <span className="home-bg__horizon" />
        <span className="home-bg__sweep" />
      </div>
      <Hero />
      <Skills codingSkills={codingSkills} />
      <Works />
      <About />
      <Contact />
      <Footer />
      <BackToTop />
    </main>
  );
}
