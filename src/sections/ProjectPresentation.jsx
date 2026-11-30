import { useRef, useState } from 'react';
import { BigNumber, Container, Reveal, Rule } from '../components';
import { drawingSources } from '../components/drawing-viewer/media';

const anchorStyle = 'scroll-mt-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson';
const linkFocusStyle = 'break-words text-sm font-heading hover:text-crimson focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson';
const linkStyle = `${linkFocusStyle} w-fit underline decoration-secondary/50 underline-offset-4`;
const metadataStyle = 'text-xs font-heading uppercase leading-relaxed tracking-[0.12em]';
const projectFormats = {
  'case-study': 'Technical case study',
  'focused-study': 'Focused technical study',
  'visualisation-study': 'Visualisation study',
};
const issueLabels = {
  concept: 'Concept',
  working: 'Working',
  final: 'Final',
  'as-built': 'As-built',
};
const statusLabels = {
  conceptual: 'Conceptual',
  ongoing: 'Ongoing',
  completed: 'Completed',
  executed: 'Executed',
};

function readingNumber(index) {
  return String(index + 1).padStart(2, '0');
}

function drawingAnchor(projectAnchor, deliverableId) {
  return `${projectAnchor}--drawing-${deliverableId}`;
}

function figureWidth(item, featured) {
  if (featured) return '';
  if (item.stage === 'detail') return 'max-w-2xl';
  if (item.stage === 'orientation' || item.stage === 'supporting') return 'max-w-3xl';
  return 'max-w-5xl';
}

function DeliverablePreview({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <p className="border-l-2 border-olive bg-paper px-4 py-2.5 text-sm text-secondary sm:px-5">
        Preview unavailable
      </p>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className="block h-auto w-full bg-paper"
      onError={() => setFailed(true)}
    />
  );
}

function DeliverableFigure({ item, index, anchor, featured, visualisation }) {
  const figure = useRef(null);
  const [viewer, setViewer] = useState(null);
  const [viewerLoad, setViewerLoad] = useState('idle');
  const titleId = `${anchor}-title`;
  const issue = issueLabels[item.drawingIssue];
  const preview = item.media.preview?.src;
  const { primary, fallback } = drawingSources(item.media);
  const Viewer = viewer?.Component;

  async function openViewer(event) {
    if (viewerLoad === 'loading') return;
    const opener = event.currentTarget;
    setViewerLoad('loading');
    try {
      const { default: Component } = await import('../components/drawing-viewer/DrawingViewer');
      if (!figure.current?.isConnected) return;
      setViewer({ Component, opener, primary, fallback });
      setViewerLoad('idle');
    } catch {
      setViewerLoad('error');
    }
  }

  return (
    <figure
      ref={figure}
      id={anchor}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={`${anchorStyle} min-w-0 border-t border-stone pt-4 ${figureWidth(item, featured)}`}
    >
      <h3 id={titleId} className="flex items-baseline gap-3 break-words font-sans text-lg font-heading leading-snug text-primary sm:text-xl">
        {!visualisation && (
          <span className="shrink-0 text-xs tabular-nums text-crimson">{readingNumber(index)}</span>
        )}
        <span className="min-w-0">{item.title}</span>
      </h3>
      {issue && <p className={`mt-2 ${metadataStyle} text-secondary`}>Drawing issue: {issue}</p>}
      <div className="mt-4">
        <DeliverablePreview key={preview} src={preview} alt={item.alt} />
      </div>
      {primary && (
        <button type="button" className={`mt-3 ${linkStyle}`}
          aria-label={`View drawing: ${item.title}`}
          aria-busy={viewerLoad === 'loading' || undefined}
          onClick={openViewer}>
          View drawing
        </button>
      )}
      {viewerLoad === 'error' && <p role="alert" className="mt-2 text-sm text-crimson">The drawing viewer could not open. Please try again.</p>}
      {Viewer && (
        <Viewer opener={viewer.opener} primary={viewer.primary} fallback={viewer.fallback}
          figure={figure.current} title={item.title} alt={item.alt}
          issue={issue} caption={item.caption} onClose={() => setViewer(null)} />
      )}
      {item.caption && (
        <figcaption className="mt-3 max-w-prose text-sm leading-relaxed text-secondary">
          {item.caption}
        </figcaption>
      )}
    </figure>
  );
}

function DrawingIndex({ projectAnchor, deliverables, focused }) {
  return (
    <nav aria-labelledby={`${projectAnchor}-index-title`} className="min-w-0 border-t border-stone pt-4">
      <h3 id={`${projectAnchor}-index-title`} className={`${metadataStyle} text-primary`}>Drawings in this project</h3>
      <ol className={`mt-2 grid gap-x-8 ${focused ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-1'}`}>
        {deliverables.map((item, index) => (
          <li key={item.id} className="min-w-0 border-b border-stone/70">
            <a href={`#${drawingAnchor(projectAnchor, item.id)}`} className={`${linkFocusStyle} grid min-h-11 grid-cols-[1.5rem_minmax(0,1fr)] content-center gap-2 py-2`}>
              <span aria-hidden="true" className="text-xs leading-5 tabular-nums text-crimson">{readingNumber(index)}</span>
              <span className="underline decoration-secondary/50 underline-offset-4">{item.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function ProjectPresentation({ project, index, isLast }) {
  const projectAnchor = `project-${project.id}`;
  const titleId = `${project.id}-title`;
  const visualisation = project.presentation === 'visualisation-study';
  const focused = project.presentation === 'focused-study';
  const status = !visualisation && statusLabels[project.progress?.status];
  const contentWidth = focused ? 'max-w-4xl' : visualisation ? 'max-w-5xl' : '';
  const isFirst = index === 0;
  const topPadding = isFirst ? 'pt-6 sm:pt-8' : 'pt-6 sm:pt-8 lg:pt-10';
  const bottomPadding = isLast ? 'pb-10 sm:pb-12' : 'pb-8 sm:pb-10 lg:pb-12';

  return (
    <section
      id={projectAnchor}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={`${anchorStyle} ${topPadding} ${bottomPadding}`}
    >
      <Container>
        <Rule className="mb-6 sm:mb-8" />
        <div className={contentWidth}>
          <div className={`grid gap-8 ${project.presentation === 'case-study' ? 'lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-16' : ''}`}>
            <Reveal className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <span aria-hidden="true"><BigNumber number={index + 1} className="!text-4xl sm:!text-5xl" /></span>
                <p className={`${metadataStyle} ${visualisation ? 'text-olive' : 'text-crimson'}`}>{project.category}</p>
              </div>
              <h2 id={titleId} className="mt-3 text-balance break-words font-sans text-3xl font-heading leading-tight tracking-tight text-primary sm:text-4xl">
                {project.title}
              </h2>
              <p className="mt-4 max-w-prose text-pretty text-base leading-relaxed text-secondary">{project.summary}</p>
              {!visualisation && (
                <p className={`mt-4 ${metadataStyle} text-secondary`}>
                  {projectFormats[project.presentation]}{status && ` · Project status: ${status}`}
                </p>
              )}
            </Reveal>
            {!visualisation && <DrawingIndex projectAnchor={projectAnchor} deliverables={project.deliverables} focused={focused} />}
          </div>

          <div className={`mt-10 grid ${focused ? 'gap-6 sm:gap-8' : 'gap-8 sm:gap-12'}`}>
            {project.deliverables.map((item, drawingIndex) => (
              <DeliverableFigure
                key={item.id}
                item={item}
                index={drawingIndex}
                anchor={drawingAnchor(projectAnchor, item.id)}
                featured={item.id === project.coverDeliverableId}
                visualisation={visualisation}
              />
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
            {!visualisation && <a href={`#${projectAnchor}`} className={linkStyle}>Back to project overview</a>}
            <a href="#works" className={linkStyle}>Back to Selected Works</a>
          </div>
        </div>
        {isLast && <Rule className="mt-8 sm:mt-10" />}
      </Container>
    </section>
  );
}
