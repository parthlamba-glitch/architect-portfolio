import {
  Container,
  ImageReveal,
  Reveal,
  ImageWithLoader,
  SectionTitle,
} from '../components';

function SelectedWorks({ site, projects }) {
  const { worksTitle, worksSubtitle } = site.ui;

  return (
    <section id="works" tabIndex={-1} aria-label={worksTitle} className="py-14 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-crimson sm:py-20">
      <Container>
        <Reveal>
          <SectionTitle
            title={worksTitle}
            subtitle={worksSubtitle}
            className="mb-8 sm:mb-10"
          />
        </Reveal>

        {projects.length > 0 && (
          <ol className="grid gap-x-8 gap-y-3 sm:grid-cols-2 sm:gap-y-8 lg:grid-cols-3">
            {projects.map((project, index) => {
              const visualisation = project.group === 'interior-visualisation';
              const unavailable = project.coverDeliverableId && !project.cardCover && !project.cover;
              const categoryTone = visualisation ? 'text-olive' : 'text-crimson';
              return (
                <li key={project.id} className="min-w-0 border-t border-stone">
                  <a
                    href={`#project-${project.id}`}
                    className="group grid h-full grid-cols-[2rem_minmax(0,1fr)] items-start gap-x-2 px-1 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson sm:gap-x-3 sm:py-5"
                  >
                    <span aria-hidden="true" className={`pt-px text-sm font-heading tabular-nums ${categoryTone}`}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-xs font-heading uppercase leading-snug tracking-[0.12em] ${categoryTone}`}>{project.category}</p>
                        <span aria-hidden="true" className="shrink-0 text-sm leading-none text-secondary group-hover:text-crimson">↓</span>
                      </div>
                      <h3 className="mt-2 break-words font-sans text-lg font-heading leading-tight text-primary group-hover:underline group-hover:decoration-stone group-hover:underline-offset-4 sm:text-xl">
                        {project.title}
                      </h3>
                      {project.year && <p className="mt-2 text-sm text-secondary">{project.year}</p>}
                      {unavailable ? (
                        <p className="mt-3 border-l-2 border-stone pl-3 text-sm text-secondary">
                          Preview unavailable
                        </p>
                      ) : (
                        <ImageReveal className="mt-4 overflow-hidden">
                          <ImageWithLoader
                            src={project.cardCover ?? project.cover}
                            alt={project.coverAlt ?? `${project.title} — ${project.type}`}
                            aspectRatio="4 / 3"
                            objectFit={project.coverDeliverableId ? 'contain' : 'cover'}
                            placeholderLabel="Project image"
                            unavailableLabel={project.coverDeliverableId ? 'Preview unavailable' : undefined}
                            placeholderNumber={project.coverDeliverableId ? undefined : index + 1}
                          />
                        </ImageReveal>
                      )}
                    </div>
                  </a>
                </li>
              );
            })}
          </ol>
        )}
      </Container>
    </section>
  );
}

export default SelectedWorks;
