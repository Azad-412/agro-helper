import multer from 'multer';
import path from 'path';
import fs from 'fs';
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

export const PROBLEM_UPLOADS_DIR = path.join(baseUploadsDir, 'problems');
if (!fs.existsSync(PROBLEM_UPLOADS_DIR)) {
  fs.mkdirSync(PROBLEM_UPLOADS_DIR, { recursive: true });
}

const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const ALLOWED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(PROBLEM_UPLOADS_DIR)) {
      fs.mkdirSync(PROBLEM_UPLOADS_DIR, { recursive: true });
    }
    cb(null, PROBLEM_UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.includes(ext) ? ext : '.jpg';
    const randomSuffix = Math.random().toString(36).substring(2, 10);
    const fileName = `crop-problem-${Date.now()}-${randomSuffix}${safeExt}`;
    cb(null, fileName);
  }
});

const fileFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype) && !ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(new Error('অননুমোদিত ফাইল ফরম্যাট। শুধুমাত্র PNG, JPG, JPEG অথবা WebP ফরম্যাটের ছবি গ্রহণযোগ্য।'));
  }
  cb(null, true);
};

export const problemImageUploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});
