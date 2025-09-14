import ePub from 'epubjs';

export async function extractEpubText(fileOrUrl: string | File, onProgress?: (p: number)=>void): Promise<string> {
  const book = ePub(fileOrUrl instanceof File ? URL.createObjectURL(fileOrUrl) : fileOrUrl);
  await book.ready;
  const spineItems = book.spine.spineItems;
  let text = '';
  for (let i=0;i<spineItems.length;i++) {
    const item = spineItems[i];
    const doc = await item.load(book.load.bind(book));
    const bodyText = doc?.querySelector('body')?.innerText || '';
    text += bodyText + '\n';
    item.unload();
    onProgress?.((i+1)/spineItems.length);
  }
  if (fileOrUrl instanceof File) URL.revokeObjectURL(book.url?.toString()||'');
  return text;
}
