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

export const DIAGNOSIS_UPLOADS_DIR = path.join(baseUploadsDir, 'diagnosis');
if (!fs.existsSync(DIAGNOSIS_UPLOADS_DIR)) {
  fs.mkdirSync(DIAGNOSIS_UPLOADS_DIR, { recursive: true });
}

export const ALLOWED_IMAGE_MIMES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp'
];

export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(DIAGNOSIS_UPLOADS_DIR)) {
      fs.mkdirSync(DIAGNOSIS_UPLOADS_DIR, { recursive: true });
    }
    cb(null, DIAGNOSIS_UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_IMAGE_EXTENSIONS.includes(ext) ? ext : '.jpg';
    const randomHex = crypto.randomBytes(8).toString('hex');
    const fileName = `diag-${Date.now()}-${randomHex}${safeExt}`;
    cb(null, fileName);
  }
});

const fileFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isMimeAllowed = ALLOWED_IMAGE_MIMES.includes(file.mimetype);
  const isExtAllowed = ALLOWED_IMAGE_EXTENSIONS.includes(ext);

  if (!isMimeAllowed || !isExtAllowed) {
    return cb(
      new Error(
        'অননুমোদিত ফাইল ফরম্যাট। শুধুমাত্র JPG, JPEG, PNG এবং WebP ফরম্যাটের ছবি গ্রহণযোগ্য।'
      )
    );
  }

  cb(null, true);
};

export const diagnosisImageUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per image
    files: 5 // Up to 5 images per submission
  }
});
