import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Locate uploads directory consistent with app.ts
const directServerUploads = path.resolve(__dirname, '../../uploads');
const localUploads = path.resolve(process.cwd(), 'uploads');
const serverPrefixUploads = path.resolve(process.cwd(), 'server/uploads');

let baseUploadsDir = directServerUploads;
if (fs.existsSync(serverPrefixUploads)) {
  baseUploadsDir = serverPrefixUploads;
} else if (fs.existsSync(localUploads)) {
  baseUploadsDir = localUploads;
}

export const AI_CHAT_UPLOADS_DIR = path.join(baseUploadsDir, 'ai_chat');
if (!fs.existsSync(AI_CHAT_UPLOADS_DIR)) {
  fs.mkdirSync(AI_CHAT_UPLOADS_DIR, { recursive: true });
}

// Supported MIME types and extensions
export const ALLOWED_IMAGE_MIMES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp'
];

export const ALLOWED_DOC_MIMES = [
  'application/pdf',
  'text/plain',
  'text/csv'
];

export const ALLOWED_ALL_MIMES = [...ALLOWED_IMAGE_MIMES, ...ALLOWED_DOC_MIMES];

export const ALLOWED_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.pdf',
  '.txt',
  '.csv'
];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(AI_CHAT_UPLOADS_DIR)) {
      fs.mkdirSync(AI_CHAT_UPLOADS_DIR, { recursive: true });
    }
    cb(null, AI_CHAT_UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.includes(ext) ? ext : '.bin';
    const randomHex = crypto.randomBytes(8).toString('hex');
    const fileName = `ai-${Date.now()}-${randomHex}${safeExt}`;
    cb(null, fileName);
  }
});

const fileFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isMimeAllowed = ALLOWED_ALL_MIMES.includes(file.mimetype);
  const isExtAllowed = ALLOWED_EXTENSIONS.includes(ext);

  if (!isMimeAllowed || !isExtAllowed) {
    return cb(
      new Error(
        'অননুমোদিত ফাইল ফরম্যাট। শুধুমাত্র ছবি (JPG, PNG, WebP) এবং ডকুমেন্ট (PDF, TXT, CSV) গ্রহণযোগ্য।'
      )
    );
  }

  cb(null, true);
};

export const aiAttachmentUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per file
    files: 3 // Max 3 files per message
  }
});
