import Hero from "./components/hero-section/Hero";
import Skills from "./components/skills-section/Skills";
import Works from "./components/work-section/Works";
import About from "./components/about-section/About";
import Contact from "./components/contact+footer/Contact";
import Footer from "./components/contact+footer/Footer";
import BackToTop from "./components/ui/BackToTop";

export default function Home() {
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
      <Skills />
      <Works />
      <About />
      <Contact />
      <Footer />
      <BackToTop />
    </main>
  );
}
