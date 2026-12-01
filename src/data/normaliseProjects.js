const groups = {
  'technical-documentation': 'Technical Documentation',
  'interior-visualisation': 'Interior Visualisation',
};

const kinds = new Set([
  'plan', 'ceiling-plan', 'reflected-ceiling-plan', 'lighting-plan', 'furniture-layout',
  'elevation', 'section', 'construction-detail', 'furniture-detail', 'tile-setting-out',
  'sheet', 'sketch', 'diagram', 'material-board', 'model-view', 'render', 'photograph',
]);
const stages = new Set(['orientation', 'documentation', 'detail', 'visualisation', 'supporting']);
const issues = new Set(['concept', 'working', 'final', 'as-built']);
const presentations = new Set(['case-study', 'focused-study', 'visualisation-study']);
const contexts = new Set(['studio', 'academic', 'personal', 'unknown']);
const statuses = new Set(['conceptual', 'ongoing', 'completed', 'executed', 'unknown']);
const evidenceTypes = new Set(['owner-confirmed', 'documented']);
const mediaExtensions = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'image/avif': ['avif'],
  'image/svg+xml': ['svg'],
  'application/pdf': ['pdf'],
};
const keyPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const pathPattern = /^\/portfolio-media\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.[a-z0-9]+$/;
const hasText = (value) => typeof value === 'string' && value.trim().length > 0;

function requireValid(condition, message) {
  if (!condition) throw new Error(`Portfolio data: ${message}`);
}

function validateMedia(media, label, publicFiles) {
  requireValid(media && typeof media === 'object' && !Array.isArray(media), `${label}: invalid media`);
  requireValid(Object.keys(media).length === 0 || Object.hasOwn(media, 'preview'), `${label}: preview required for non-empty media`);
  for (const [role, asset] of Object.entries(media)) {
    if (role === 'additionalPreviews') continue;
    requireValid(['preview', 'thumbnail', 'detail', 'sheet'].includes(role), `${label}: unknown media role ${role}`);
    validateAsset(asset, role, label, publicFiles);
  }
  if (!Object.hasOwn(media, 'additionalPreviews')) return;

  requireValid(Array.isArray(media.additionalPreviews) && media.additionalPreviews.length > 0
    && hasText(media.preview.label), `${label}: multiple previews require a first-sheet label`);
  const sources = new Set([media.preview.src]);
  for (const asset of media.additionalPreviews) {
    validateAsset(asset, 'additional preview', label, publicFiles);
    requireValid(hasText(asset.label) && hasText(asset.alt) && !sources.has(asset.src),
      `${label}: additional previews require a label, alt text and a distinct path`);
    sources.add(asset.src);
  }
}

function validateAsset(asset, role, label, publicFiles) {
  const { src, mimeType, width, height } = asset ?? {};
  requireValid(typeof src === 'string' && pathPattern.test(src), `${label}: invalid ${role} path`);
  const extension = src.split('.').at(-1);
  requireValid(
    Object.hasOwn(mediaExtensions, mimeType) && mediaExtensions[mimeType].includes(extension)
      && (role === 'sheet') === (mimeType === 'application/pdf'),
    `${label}: invalid ${role} media format`,
  );
  requireValid((width === undefined && height === undefined)
    || (role !== 'sheet' && Number.isInteger(width) && width > 0 && Number.isInteger(height) && height > 0),
  `${label}: invalid ${role} dimensions`);
  requireValid(!publicFiles || publicFiles.has(src), `${label}: missing ${role} file ${src}`);
}

export function normaliseProjects(records, publicFiles) {
  requireValid(Array.isArray(records), 'expected an array of projects');
  const projectIds = new Set();
  return records.map((project) => {
    const id = project?.id;
    requireValid(typeof id === 'string' && keyPattern.test(id) && !projectIds.has(id), `invalid or duplicate project ID ${id}`);
    projectIds.add(id);
    if (!Object.hasOwn(project, 'deliverables')) return project;

    requireValid(hasText(project.title) && hasText(project.summary), `${id}: title and summary are required`);
    requireValid(Object.hasOwn(groups, project.group), `${id}: unknown group`);
    requireValid(presentations.has(project.presentation), `${id}: invalid presentation`);
    requireValid(
      (project.presentation === 'visualisation-study') === (project.group === 'interior-visualisation'),
      `${id}: presentation does not match group`,
    );
    requireValid(contexts.has(project.context), `${id}: invalid context`);
    const { status, evidence } = project.progress ?? {};
    requireValid(statuses.has(status), `${id}: invalid progress status`);
    requireValid(
      (evidence === undefined && status !== 'executed') || evidenceTypes.has(evidence),
      `${id}: invalid or missing progress evidence`,
    );
    requireValid(Array.isArray(project.deliverables) && project.deliverables.length > 0, `${id}: deliverables are required`);

    const deliverableIds = new Set();
    for (const item of project.deliverables) {
      const label = `${id}/${item?.id}`;
      requireValid(
        typeof item?.id === 'string' && keyPattern.test(item.id) && !deliverableIds.has(item.id),
        `${label}: invalid or duplicate deliverable ID`,
      );
      deliverableIds.add(item.id);
      requireValid(kinds.has(item.kind) && stages.has(item.stage), `${label}: invalid kind or stage`);
      requireValid(item.drawingIssue === undefined || issues.has(item.drawingIssue), `${label}: invalid drawing issue`);
      requireValid(hasText(item.title) && hasText(item.alt), `${label}: title and alt text are required`);
      requireValid(item.caption === undefined || hasText(item.caption), `${label}: invalid caption`);
      validateMedia(item.media, label, publicFiles);
    }

    const cover = project.deliverables.find((item) => item.id === project.coverDeliverableId);
    requireValid(cover, `${id}: cover deliverable does not exist`);
    const gallery = project.deliverables
      .filter((item) => project.presentation !== 'visualisation-study' || item.id !== cover.id)
      .map((item) => ({ id: item.id, title: item.title, image: item.media.preview?.src, alt: item.alt, caption: item.caption }));

    return {
      ...project,
      category: groups[project.group],
      descriptions: [project.summary],
      cover: cover.media.preview?.src,
      cardCover: cover.media.thumbnail?.src ?? cover.media.preview?.src,
      coverAlt: cover.alt,
      gallery,
    };
  });
}
