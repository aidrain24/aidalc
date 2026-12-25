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
