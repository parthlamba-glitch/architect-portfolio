import projects from '../data/projects.json';
import {
  BigNumber,
  Container,
  ImageReveal,
  Reveal,
  ImageWithLoader,
  SectionTitle,
  StaggerContainer,
  TagUnderline,
} from '../components';

function SelectedWorks({ site }) {
  const { worksTitle, worksSubtitle } = site.ui;

  return (
    <section id="works" aria-label={worksTitle} className="py-20 sm:py-28 lg:py-32">
      <Container>
        <Reveal>
          <SectionTitle
            title={worksTitle}
            subtitle={worksSubtitle}
            className="mb-12 sm:mb-16"
          />
        </Reveal>

        {projects.length > 0 && (
          <StaggerContainer className="-mx-6 flex snap-x snap-mandatory gap-8 overflow-x-auto px-6 pb-6 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-16 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3">
            {projects.map((project, index) => (
              <Reveal
                key={project.id}
                className="min-w-[min(82vw,24rem)] snap-start md:min-w-0"
              >
                <a
                  href={`#project-${project.id}`}
                  aria-label={`View ${project.title}`}
                  className="group relative block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-crimson"
                >
                  <div className="relative overflow-hidden">
                    <BigNumber
                      number={index + 1}
                      className="absolute -left-2 -top-5 z-10 sm:-left-4 sm:-top-7"
                    />
                    <ImageReveal>
                      <ImageWithLoader
                        src={project.cover}
                        alt={`${project.title} — ${project.type}`}
                        aspectRatio="4 / 3"
                        placeholderLabel="Project image"
                        placeholderNumber={index + 1}
                        className="[&>img]:transition-transform [&>img]:duration-700 [&>img]:ease-out group-hover:[&>img]:scale-[1.05]"
                      />
                    </ImageReveal>
                  </div>
                  <div className="mt-6 flex items-start justify-between gap-5">
                    <h3 className="relative max-w-[16rem] font-sans text-xl font-heading leading-tight text-primary sm:text-2xl">
                      {project.title}
                      <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />
                    </h3>
                    <span className="shrink-0 pt-1 text-sm font-light text-secondary transition-colors duration-300 group-hover:text-crimson">
                      {project.year}
                    </span>
                  </div>
                  <TagUnderline className="mt-4 uppercase tracking-[0.16em]">
                    {project.category}
                  </TagUnderline>
                </a>
              </Reveal>
            ))}
          </StaggerContainer>
        )}
      </Container>
    </section>
  );
}

export default SelectedWorks;
