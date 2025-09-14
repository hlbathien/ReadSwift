import { PDFDocument, StandardFonts } from 'pdf-lib';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.cwd(), 'ARTIFACTS/fixtures');
fs.mkdirSync(root, { recursive: true });

const articlePath = path.join(root, 'english_article.txt');
if (!fs.existsSync(articlePath)) {
  const sample = Array.from({ length: 8 }).map((_,i)=>`Paragraph ${i+1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque 2025 data ${i}.`).join('\n\n');
  fs.writeFileSync(articlePath, sample, 'utf8');
}
// Additional required text fixtures
const punctuationPath = path.join(root, 'punctuation_longword.txt');
if (!fs.existsSync(punctuationPath)) fs.writeFileSync(punctuationPath, 'Wow, that escalated quickly. Pneumonoultramicroscopicsilicovolcanoconiosis!', 'utf8');
const rtlPath = path.join(root, 'rtl_arabic.txt');
if (!fs.existsSync(rtlPath)) fs.writeFileSync(rtlPath, 'هذا اختبار للقراءة السريعة باستخدام عرض الكلمات المتتابعة. هل تعمل المحاذاة والسرعة بشكل صحيح؟', 'utf8');
const mixedPath = path.join(root, 'mixed_scripts.txt');
if (!fs.existsSync(mixedPath)) fs.writeFileSync(mixedPath, 'In 2025, reading at 500 WPM feels 🚀. Cost: 19.99 USD; gain: +35%.', 'utf8');

const text = fs.readFileSync(articlePath, 'utf8');
const paragraphs = text.split(/\n\n+/);

const doc = await PDFDocument.create();
const font = await doc.embedFont(StandardFonts.Helvetica);
for (let i=0;i<paragraphs.length;i++) {
  const page = doc.addPage();
  const { width, height } = page.getSize();
  page.drawText(paragraphs[i], { x: 50, y: height - 80, size: 12, font, lineHeight: 14, maxWidth: width - 100 });
}
const pdfBytes = await doc.save();
fs.writeFileSync(path.join(root, 'sample.pdf'), pdfBytes);
console.log('PDF fixture written');
