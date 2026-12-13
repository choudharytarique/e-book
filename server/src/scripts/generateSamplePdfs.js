const fs = require('fs');
const path = require('path');

const EBOOK_DIR = path.resolve(__dirname, '../../storage/ebooks');
fs.mkdirSync(EBOOK_DIR, { recursive: true });

function escapePdfText(str) {
  return String(str).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function buildMultiPagePdf(title, author, pagesContent) {
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  const fontId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const boldFontId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  const pageIds = [];
  const pagesPlaceholderIdx = objects.length;
  addObj(''); // placeholder for /Pages

  pagesContent.forEach((lines, idx) => {
    const streamLines = [
      'BT',
      '/F2 18 Tf',
      '56 760 Td',
      `(${escapePdfText(idx === 0 ? title : `${title} — Chapter ${idx}`)}) Tj`,
      '/F1 11 Tf',
      '0 -24 Td',
      `(${escapePdfText(`By ${author} | BOOKORA Digital Edition | Page ${idx + 1} of ${pagesContent.length}`)}) Tj`,
      '0 -32 Td',
    ];

    lines.forEach((line) => {
      streamLines.push(`(${escapePdfText(line)}) Tj`);
      streamLines.push('0 -18 Td');
    });

    streamLines.push('ET');
    const stream = streamLines.join('\n');
    const contentId = addObj(`<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesPlaceholderIdx + 1} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${fontId} 0 R /F2 ${boldFontId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  });

  objects[pagesPlaceholderIdx] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesPlaceholderIdx + 1} 0 R >>`);

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj, i) => {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

const SAMPLE_BOOKS = [
  { file: 'the-midnight-architect.pdf', title: 'The Midnight Architect', author: 'Aarav Mehta' },
  { file: 'neon-minds.pdf', title: 'Neon Minds: Designing for 2030', author: 'Maya Krishnan' },
  { file: 'compound-capital-india.pdf', title: 'Compound Capital India', author: 'Rohan Deshmukh' },
  { file: 'prompt-to-product.pdf', title: 'Prompt to Product', author: 'Elena Vance' },
  { file: 'chrome-horizon.pdf', title: 'Chrome Horizon', author: 'Kabir Sen' },
  { file: 'zero-friction-focus.pdf', title: 'Zero Friction Focus', author: 'Dr. Nisha Kapoor' },
  { file: 'bookora-starter-playbook.pdf', title: 'BOOKORA Starter: Digital Reading Playbook', author: 'BOOKORA Editorial' },
  { file: 'mobile-first-engineering.pdf', title: 'Mobile-First Engineering', author: 'Vikram Nair' },
];

for (const b of SAMPLE_BOOKS) {
  const pages = [
    [
      'Welcome to your BOOKORA digital edition.',
      'This sample eBook PDF is served securely from private storage.',
      'Use the in-app reader controls to zoom, switch themes, and save bookmarks.',
      '',
      'Table of Contents:',
      '1. Foundations & Core Principles',
      '2. Practical Frameworks for Daily Execution',
      '3. Real-World Case Studies & Blueprints',
      '4. Summary & Next Steps',
    ],
    [
      'Chapter 1: Foundations & Core Principles',
      'Every great system starts with clarity of intent and disciplined execution.',
      'When designing for mobile-first readers, speed and typography matter equally.',
      'Keep your reading sessions focused, highlight key insights, and review weekly.',
    ],
    [
      'Chapter 2: Practical Frameworks',
      '1. Define the problem before choosing the tool.',
      '2. Build small, verifiable feedback loops.',
      '3. Protect deep focus blocks from constant notifications.',
      '4. Compound your knowledge by writing brief summaries after each chapter.',
    ],
    [
      'Chapter 3: Putting It Into Practice',
      'Apply one idea from this chapter within the next 24 hours.',
      'Bookmark this page in BOOKORA to track your implementation progress.',
    ],
    [
      'Closing Notes — Discover. Read. Grow.',
      'Thank you for reading with BOOKORA.',
      'Explore more titles in your personal digital library anytime.',
    ],
  ];

  const buf = buildMultiPagePdf(b.title, b.author, pages);
  fs.writeFileSync(path.join(EBOOK_DIR, b.file), buf);
}

console.log(`Generated ${SAMPLE_BOOKS.length} valid sample PDFs in ${EBOOK_DIR}`);
