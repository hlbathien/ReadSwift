import fs from 'node:fs';
import path from 'node:path';
import Epub from 'epub-gen';

const root = path.resolve(process.cwd(), 'ARTIFACTS/fixtures');
fs.mkdirSync(root, { recursive: true });
const article = fs.readFileSync(path.join(root,'english_article.txt'),'utf8');
const half = Math.ceil(article.length/2);
const punctuation = 'Wow, that escalated quickly. Pneumonoultramicroscopicsilicovolcanoconiosis!';
const mixed = 'In 2025, reading at 500 WPM feels 🚀. Cost: 19.99 USD; gain: +35%.';

const option = {
  title: 'Sample EPUB',
  author: 'Fixture',
  content: [
    { title: 'Ch1', data: article.slice(0,half) },
    { title: 'Ch2', data: article.slice(half) },
    { title: 'Ch3', data: punctuation },
    { title: 'Ch4', data: mixed }
  ],
  output: path.join(root,'sample.epub')
};

await new Epub(option).promise.then(()=> console.log('EPUB fixture written')); 
