import Hero from "./components/hero-section/Hero";
import Services from "./components/services-section/Services";
import Works from "./components/work-section/Works";
import About from "./components/about-section/About";
import Contact from "./components/contact+footer/Contact";
import Footer from "./components/contact+footer/Footer";
import BackToTop from "./components/ui/BackToTop";

export default function Home() {
  return (
    <main>
      <Hero />
      <Services />
      <Works />
      <About />
      <Contact />
      <Footer />
      <BackToTop />
    </main>
  );
}
