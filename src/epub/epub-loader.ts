import ePub, { Book } from 'epubjs';

export async function extractEpubText(fileOrUrl: string | File, onProgress?: (p: number)=>void): Promise<string> {
  const src = fileOrUrl instanceof File ? URL.createObjectURL(fileOrUrl) : fileOrUrl;
  const book: Book = ePub(src) as any;
  await book.ready;
  const spineItems: any[] = (book as any).spine?.spineItems || [];
  let text = '';
  for (let i=0;i<spineItems.length;i++) {
    const item = spineItems[i];
    const doc: Document | null = await item.load(book.load.bind(book));
    const bodyText = doc?.querySelector('body')?.innerText || '';
    text += bodyText + '\n';
    if (typeof item.unload === 'function') item.unload();
    onProgress?.((i+1)/spineItems.length);
  }
  if (fileOrUrl instanceof File) URL.revokeObjectURL(src);
  return text.trim();
}
