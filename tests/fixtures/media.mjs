const shapes = [
  ['landscape', 1800, 1200],
  ['portrait', 1000, 1600],
  ['wide', 2400, 600],
];

function svg(name, width, height) {
  const corners = [[24, 24], [width - 24, 24], [24, height - 24], [width - 24, height - 24]];
  const dots = corners.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#925039"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="#fbf9f5"/><rect x="2" y="2" width="${width - 4}" height="${height - 4}" fill="none" stroke="#292a26"/>${dots}<text x="${width / 2}" y="${height / 2}" text-anchor="middle">Phase 7 ${name} test fixture</text></svg>`;
}

function pdf(sizes) {
  const pageRefs = sizes.map((_, i) => `${3 + 2 * i} 0 R`).join(' ');
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${pageRefs}] /Count ${sizes.length} >>`];
  for (const [i, [width, height]] of sizes.entries()) {
    const stream = `0.2 0.2 0.2 RG 2 w 6 6 ${width - 12} ${height - 12} re S\n`;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Contents ${4 + 2 * i} 0 R >>`,
      `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
    );
  }
  let text = '%PDF-1.4\n';
  const offsets = ['0000000000 65535 f \n'];
  for (const [i, object] of objects.entries()) {
    offsets.push(`${String(text.length).padStart(10, '0')} 00000 n \n`);
    text += `${i + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xref = text.length;
  return text + `xref\n0 ${offsets.length}\n${offsets.join('')}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
}

export const fixtures = {
  ...Object.fromEntries(shapes.map(([name, width, height]) => [`qa-phase7-${name}.svg`, svg(name, width, height)])),
  'qa-phase7-single.pdf': pdf([[720, 480]]),
  'qa-phase7-multi.pdf': pdf([[720, 480], [480, 720], [960, 320]]),
  'qa-phase7-invalid.pdf': 'Invalid PDF fixture',
};
