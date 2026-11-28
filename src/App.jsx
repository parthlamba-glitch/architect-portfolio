import Navbar from './components/Navbar';
import Hero from './sections/Hero';
import SelectedWorks from './sections/SelectedWorks';
import site from './data/site.json';
import projects from './data/projects.json';
import ProjectSpread from './sections/ProjectSpread';
import About from './sections/About';
import Contact from './sections/Contact';
import { Seo } from './components';

function App() {
  return (
    <>
      <Seo site={site} />
      <Navbar site={site} />
      <main>
        <Hero site={site} />
        <SelectedWorks site={site} />
        {projects.map((project, index) => (
          <ProjectSpread key={project.id} project={project} index={index} />
        ))}
        <About site={site} />
        <Contact site={site} />
      </main>
    </>
  );
}

export default App;
