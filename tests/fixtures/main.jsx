import { createRoot } from 'react-dom/client';
import { domAnimation, LazyMotion } from 'framer-motion';
import ProjectPresentation from '../../src/sections/ProjectPresentation';
import '../../src/index.css';

const asset = (file, mimeType) => ({ src: '/portfolio-media/qa-phase7-' + file, mimeType });
const image = (name) => asset(name + '.svg', 'image/svg+xml');
const sheet = (name) => asset(name + '.pdf', 'application/pdf');
const cases = [
  ['Landscape', image('landscape')],
  ['Portrait', image('portrait')],
  ['Wide', image('wide')],
  ['Single page', image('landscape'), sheet('single')],
  ['Multiple pages', image('landscape'), sheet('multi')],
  ['Invalid PDF with fallback', image('landscape'), sheet('invalid')],
  ['Broken image', image('missing')],
  ['All media fail', image('missing'), sheet('invalid')],
];
const project = {
  id: 'qa-phase7', title: 'Temporary viewer fixtures', summary: 'Isolated browser regression fixtures.',
  category: 'Technical Documentation', presentation: 'case-study', coverDeliverableId: 'fixture-0',
  deliverables: cases.map(([title, preview, pdf], index) => ({
    id: 'fixture-' + index, title, alt: title + ' geometry fixture', stage: 'documentation',
    drawingIssue: 'working', media: { preview, ...(pdf ? { sheet: pdf } : {}) },
  })),
};

createRoot(document.getElementById('root')).render(
  <LazyMotion features={domAnimation} strict>
    <h1 id="works" tabIndex={-1}>Phase 7 viewer QA</h1>
    <ProjectPresentation project={project} index={0} isLast />
  </LazyMotion>,
);
