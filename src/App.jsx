import { useLayoutEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './sections/Hero';
import SelectedWorks from './sections/SelectedWorks';
import site from './data/site.json';
import projectRecords from './data/projects.json';
import { normaliseProjects } from './data/normaliseProjects';
import ProjectSpread from './sections/ProjectSpread';
import About from './sections/About';
import Contact from './sections/Contact';
import { Seo } from './components';

const projects = normaliseProjects(projectRecords);

function App() {
  useLayoutEffect(() => {
    // A fresh URL can contain a fragment before the client has rendered its target.
    const fragment = window.location.hash.slice(1);
    if (!fragment) return;
    const target = document.getElementById(fragment);
    if (target?.closest('main')) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }, []);

  return (
    <>
      <Seo site={site} />
      <a href="#portfolio-main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:px-4 focus:py-3 focus:text-primary focus:outline focus:outline-2 focus:outline-crimson">
        Skip to main content
      </a>
      <Navbar site={site} />
      <main id="portfolio-main" tabIndex={-1}>
        <Hero site={site} />
        <SelectedWorks site={site} projects={projects} />
        {projects.map((project, index) => (
          <ProjectSpread
            key={project.id}
            project={project}
            index={index}
            isLast={index === projects.length - 1}
          />
        ))}
        <About site={site} />
        <Contact site={site} />
      </main>
    </>
  );
}

export default App;
