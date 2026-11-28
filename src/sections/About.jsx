import {
  Container,
  ImageReveal,
  ImageWithLoader,
  Label,
  Reveal,
  Rule,
  SectionTitle,
  ToolIcon,
} from '../components';

function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== '';
}

function About({ site }) {
  const interests = Array.isArray(site.interests) ? site.interests.filter(hasValue) : [];
  const education = Array.isArray(site.education) ? site.education.filter(Boolean) : [];
  const designSkills = Array.isArray(site.designSkills)
    ? site.designSkills.filter(hasValue)
    : [];
  const experience = Array.isArray(site.experience) ? site.experience.filter(Boolean) : [];
  const certifications = Array.isArray(site.certifications)
    ? site.certifications.filter(Boolean)
    : [];
  const competitions = Array.isArray(site.competitions) ? site.competitions.filter(Boolean) : [];
  const softwareSkills = Array.isArray(site.softwareSkills)
    ? site.softwareSkills.filter(Boolean)
    : [];
  const ui = site.ui || {};
  const hasResume = hasValue(site.resumeUrl) && site.resumeUrl !== 'REPLACE_ME';

  return (
    <section id="about" aria-label={ui.aboutTitle} className="scroll-mt-20 bg-paper py-20 sm:py-28 lg:py-32">
      <Container>
        <Rule className="mb-10 sm:mb-14" />
        <Reveal>
          <SectionTitle title={ui.aboutTitle} subtitle={ui.aboutSubtitle} className="mb-12 sm:mb-16" />
        </Reveal>

        <div className="grid gap-14 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.7fr)] md:gap-16 lg:gap-24">
          <Reveal>
            <ImageReveal>
              <ImageWithLoader
                src={site.portrait || undefined}
                alt={hasValue(site.name) ? `${site.name} portrait` : 'Designer portrait'}
                aspectRatio="4 / 5"
                objectFit="cover"
                placeholderLabel="Portrait study"
                className="rounded-[2rem]"
              />
            </ImageReveal>
            {hasValue(site.name) && (
              <h2 className="mt-8 font-sans text-3xl font-heading leading-tight text-primary sm:text-4xl">
                I am {site.name}
              </h2>
            )}
            {hasValue(site.bio) && (
              <p className="mt-5 text-base font-light leading-relaxed text-secondary">
                {site.bio}
              </p>
            )}
            {interests.length > 0 && (
              <div className="mt-10">
                <Label color="text-primary">{ui.interestsTitle}</Label>
                <ul className="mt-4 divide-y divide-stone border-y border-stone">
                  {interests.map((interest) => (
                    <li key={interest} className="py-3 text-sm font-light text-primary">
                      {interest}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>

          <div className="grid gap-12 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-14">
            {education.length > 0 && (
              <InfoBlock title={ui.educationTitle}>
                <div className="space-y-7">
                  {education.map((entry, index) => (
                    <div key={`${entry.degree || 'education'}-${index}`} className="space-y-2">
                      {hasValue(entry.degree) && (
                        <h3 className="font-sans text-lg font-heading text-primary">{entry.degree}</h3>
                      )}
                      {hasValue(entry.institution) && (
                        <p className="text-sm font-light text-secondary">{entry.institution}</p>
                      )}
                      {hasValue(entry.year) && entry.year !== 'REPLACE_ME' && (
                        <p className="text-xs font-heading uppercase tracking-[0.16em] text-crimson">
                          {entry.year}
                        </p>
                      )}
                      {hasValue(entry.details) && (
                        <p className="text-sm font-light leading-relaxed text-secondary">
                          {entry.details}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </InfoBlock>
            )}

            {experience.length > 0 && (
              <InfoBlock title={ui.experienceTitle}>
                <div className="space-y-7">
                  {experience.map((entry, index) => (
                    <div key={`${entry.role || 'experience'}-${index}`} className="space-y-2">
                      {hasValue(entry.role) && (
                        <h3 className="font-sans text-lg font-heading text-primary">{entry.role}</h3>
                      )}
                      {hasValue(entry.organization) && (
                        <p className="text-sm font-light text-secondary">{entry.organization}</p>
                      )}
                      {hasValue(entry.duration) && entry.duration !== 'REPLACE_ME' && (
                        <p className="text-xs font-heading uppercase tracking-[0.16em] text-crimson">
                          {entry.duration}
                        </p>
                      )}
                      {hasValue(entry.description) && (
                        <p className="text-sm font-light leading-relaxed text-secondary">
                          {entry.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </InfoBlock>
            )}

            {designSkills.length > 0 && (
              <InfoBlock title={ui.designSkillsTitle}>
                <ul className="space-y-3">
                  {designSkills.map((skill) => (
                    <li key={skill} className="flex items-start gap-3 text-sm font-light text-primary">
                      <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 bg-crimson" />
                      {skill}
                    </li>
                  ))}
                </ul>
              </InfoBlock>
            )}

            {competitions.length > 0 && (
              <InfoBlock title={ui.competitionsTitle}>
                <div className="space-y-7">
                  {competitions.map((entry, index) => (
                    <div key={`${entry.name || 'competition'}-${index}`} className="space-y-2">
                      {hasValue(entry.name) && (
                        <h3 className="font-sans text-lg font-heading text-primary">{entry.name}</h3>
                      )}
                      {hasValue(entry.achievement) && entry.achievement !== 'REPLACE_ME' && (
                        <p className="text-sm font-light text-secondary">{entry.achievement}</p>
                      )}
                      {hasValue(entry.year) && entry.year !== 'REPLACE_ME' && (
                        <p className="text-xs font-heading uppercase tracking-[0.16em] text-crimson">
                          {entry.year}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </InfoBlock>
            )}

            {certifications.length > 0 && (
              <InfoBlock title={ui.certificationsTitle}>
                <div className="space-y-7">
                  {certifications.map((entry, index) => (
                    <div key={`${entry.name || 'certification'}-${index}`} className="space-y-2">
                      {hasValue(entry.name) && (
                        <h3 className="font-sans text-lg font-heading text-primary">{entry.name}</h3>
                      )}
                      {hasValue(entry.issuer) && entry.issuer !== 'REPLACE_ME' && (
                        <p className="text-sm font-light text-secondary">{entry.issuer}</p>
                      )}
                      {hasValue(entry.year) && entry.year !== 'REPLACE_ME' && (
                        <p className="text-xs font-heading uppercase tracking-[0.16em] text-crimson">
                          {entry.year}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </InfoBlock>
            )}

            {softwareSkills.length > 0 && (
              <InfoBlock title={ui.softwareSkillsTitle}>
                <div className="flex flex-wrap justify-start gap-x-4 gap-y-6">
                  {softwareSkills.map((software, index) => (
                    <ToolIcon
                      key={`${software.name || 'software'}-${index}`}
                      icon={software.icon}
                      name={software.name}
                    />
                  ))}
                </div>
              </InfoBlock>
            )}

            {hasResume && (
              <div className="sm:col-span-2">
                <a
                  href={site.resumeUrl}
                  download
                  className="inline-flex items-center gap-3 border-b border-primary pb-2 font-sans text-sm font-heading uppercase tracking-[0.14em] text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson"
                >
                  <span aria-hidden="true">↓</span>
                  Download Resume (PDF)
                </a>
              </div>
            )}
          </div>
        </div>
        <Rule className="mt-16 sm:mt-24" />
      </Container>
    </section>
  );
}

function InfoBlock({ title, children }) {
  return (
    <Reveal className="border-t border-stone pt-5">
      <section aria-label={title}>
      <h3 className="mb-6 font-sans text-xs font-heading uppercase tracking-[0.18em] text-primary">
        {title}
      </h3>
      {children}
      </section>
    </Reveal>
  );
}

export default About;
