import multer from 'multer';

const storage = multer.memoryStorage();

const fileFilter = (req: any, file: any, cb: any) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only images are allowed'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

export const uploadSingle = upload.single('file');
export const uploadArray = upload.array('files', 5);

const allowedDocMimes = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/markdown',
  'text/csv',
]);

const docFileFilter = (_req: any, file: any, cb: any) => {
  const lower = (file.originalname || '').toLowerCase();
  if (
    allowedDocMimes.has(file.mimetype) ||
    lower.endsWith('.pdf') ||
    lower.endsWith('.pptx') ||
    lower.endsWith('.txt') ||
    lower.endsWith('.md') ||
    lower.endsWith('.csv')
  ) {
    cb(null, true);
  } else {
    cb(new Error('Supported formats: PDF, PPTX, TXT, CSV, or Markdown (.md)'), false);
  }
};

export const uploadDocument = multer({
  storage,
  fileFilter: docFileFilter,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB
  },
}).single('file');
