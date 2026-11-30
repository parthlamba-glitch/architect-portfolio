import { useState } from 'react';
import {
  BigNumber,
  Container,
  ImageWithLoader,
  Label,
  Lightbox,
  ImageReveal,
  Reveal,
  Rule,
  StaggerContainer,
  TagUnderline,
  ToolIcon,
} from '../components';
import ProjectPresentation from './ProjectPresentation';

const toolNames = {
  autocad: 'AutoCAD',
  blender: 'Blender',
  figma: 'Figma',
  illustrator: 'Adobe Illustrator',
  photoshop: 'Adobe Photoshop',
  sketchup: 'SketchUp',
};

function ProjectSpread({ project, index, isLast }) {
  if (Array.isArray(project.deliverables)) {
    return <ProjectPresentation project={project} index={index} isLast={isLast} />;
  }

  return <LegacyProjectSpread project={project} index={index} />;
}

function LegacyProjectSpread({ project, index }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const descriptions = Array.isArray(project.descriptions) ? project.descriptions : [];
  const tools = Array.isArray(project.tools) ? project.tools : [];
  const gallery = Array.isArray(project.gallery) ? project.gallery : [];

  const inspectable = gallery.filter((item) => item.image);

  return (
    <section
      id={`project-${project.id}`}
      aria-labelledby={`${project.id}-title`}
      className="scroll-mt-20 py-16 sm:py-24 lg:py-32"
    >
      <Container>
        <Rule className="mb-10 sm:mb-14" />
        <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:gap-8 lg:grid-cols-3 lg:gap-16">
          <Reveal className="order-2 min-w-0 md:order-1">
            <div className="relative mb-6 hidden h-24 sm:h-28 md:block">
              <BigNumber number={index + 1} className="absolute -left-2 -top-3" />
            </div>
            <h2
              id={`${project.id}-title`}
              className="break-words font-sans text-3xl font-heading leading-tight text-primary sm:text-4xl"
            >
              {project.title}
            </h2>
            {(project.category || project.year) && (
              <p className="mt-4 font-sans text-xs font-heading uppercase tracking-[0.18em] text-crimson">
                {[project.category, project.year].filter(Boolean).join(' — ')}
              </p>
            )}
            {descriptions.length > 0 && (
              <div className="mt-8 space-y-4 text-base font-light leading-relaxed text-secondary">
                {descriptions.map((description, descriptionIndex) => (
                  <p key={`${project.id}-description-${descriptionIndex}`}>{description}</p>
                ))}
              </div>
            )}
            {tools.length > 0 && (
              <div className="mt-10">
                <Label color="text-primary">Tools used</Label>
                <div className="mt-5 flex flex-wrap justify-start gap-x-4 gap-y-6">
                  {tools.map((tool) => (
                    <ToolIcon key={tool} icon={tool} name={toolNames[tool] || tool} />
                  ))}
                </div>
              </div>
            )}
          </Reveal>

          <ImageReveal className="order-1 min-w-0 md:order-2 lg:col-span-2">
            {project.cover && (
              <div className="relative">
                <ImageWithLoader
                  src={project.cover}
                  alt={project.coverAlt ?? `${project.title} — ${project.type || 'Interior design project'}`}
                  aspectRatio="4 / 3"
                  placeholderLabel="Project image"
                  placeholderNumber={index + 1}
                />
                <div className="md:hidden">
                  <BigNumber number={index + 1} className="absolute -left-2 -top-5 z-10" />
                </div>
              </div>
            )}
          </ImageReveal>
        </div>

        {gallery.length > 0 && (
          <div className="mt-12 sm:mt-16">
            <div className="mb-6 flex items-center justify-between gap-5">
              <TagUnderline>Gallery</TagUnderline>
              <span className="text-xs font-light text-secondary">
                {`${gallery.length} ${gallery.length === 1 ? 'image' : 'images'}`}
              </span>
            </div>
            <StaggerContainer className="grid gap-6 sm:grid-cols-2">
              {gallery.map((item, galleryIndex) => {
                const title = item.title?.trim() || `Gallery item ${galleryIndex + 1}`;
                const image = (
                  <ImageWithLoader
                    src={item.image}
                    alt={item.alt ?? `${project.title} gallery image ${galleryIndex + 1}`}
                    aspectRatio="4 / 3"
                    placeholderLabel={title}
                    unavailableLabel={`${title} — Preview unavailable`}
                    placeholderNumber={galleryIndex + 1}
                  />
                );
                const lightboxPosition = inspectable.indexOf(item);

                return (
                  <Reveal key={item.id ?? `${project.id}-gallery-${galleryIndex}`}>
                    <figure>
                      {lightboxPosition < 0 ? image : (
                        <button
                          type="button"
                          className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-crimson"
                          aria-label={`Open ${title}`}
                          onClick={() => setLightboxIndex(lightboxPosition)}
                        >
                          {image}
                        </button>
                      )}
                      {(item.image || item.caption) && (
                        <figcaption className="mt-3 text-sm font-light leading-relaxed text-secondary">
                          {item.image && <span className="block font-heading">{title}</span>}
                          {item.caption}
                        </figcaption>
                      )}
                    </figure>
                  </Reveal>
                );
              })}
            </StaggerContainer>
          </div>
        )}
        <Rule className="mt-12 sm:mt-16" />
      </Container>

      {lightboxIndex !== null && (
        <Lightbox
          images={inspectable}
          initialIndex={lightboxIndex}
          projectTitle={project.title}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </section>
  );
}

export default ProjectSpread;
