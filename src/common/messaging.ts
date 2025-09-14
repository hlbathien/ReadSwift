export type ReaderMessage =
  | { type: 'READSWIFT_REQUEST_SELECTION' }
  | { type: 'READSWIFT_REQUEST_PAGE' }
  | { type: 'READSWIFT_SELECTION_CONTENT'; payload: { text: string } }
  | { type: 'READSWIFT_PAGE_CONTENT'; payload: { text: string } }
  | { type: 'READSWIFT_OPEN_READER' };
