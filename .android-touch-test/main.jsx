import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import DrawingViewer from '../src/components/drawing-viewer/DrawingViewer.jsx';
import '../src/index.css';

const fixtures = [
  ['Landscape · 3200 × 2000', 'landscape.svg', 'image'],
  ['Portrait · 1600 × 2500', 'portrait.svg', 'image'],
  ['Wide · 3600 × 900', 'wide.svg', 'image'],
  ['Three-page PDF', 'drawing-test.pdf', 'pdf'],
];

function AndroidTest() {
  const [viewer, setViewer] = useState(null);
  return (
    <article className="mx-auto max-w-2xl space-y-5 px-6 py-10">
      <h1 className="text-3xl font-heading">Android drawing viewer test</h1>
      <p>Temporary geometry fixtures for testing only.</p>
      <ul className="grid gap-3">
        {fixtures.map(([title, file, kind]) => (
          <li key={file}>
            <button type="button" className="min-h-11 w-full border border-stone bg-paper px-4 py-3 text-left font-heading focus-visible:outline focus-visible:outline-crimson"
              onClick={(event) => setViewer({
                title, opener: event.currentTarget,
                primary: { kind, src: '/fixtures/' + file },
              })}>
              Open {title}
            </button>
          </li>
        ))}
      </ul>
      <ol className="list-decimal space-y-2 pl-5">
        <li>At fit, check that all four corner markers are visible.</li>
        <li>Pinch in and out, then lift one finger and keep dragging with the other. Check for jumps.</li>
        <li>Drag to each drawing edge, then tap Reset. Try portrait and landscape phone orientation.</li>
        <li>Open the PDF and repeat on each of the three pages.</li>
      </ol>
      {viewer && <DrawingViewer {...viewer} alt="Temporary sheet with four marked corners" onClose={() => setViewer(null)} />}
    </article>
  );
}

createRoot(document.getElementById('root')).render(<AndroidTest />);
