import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure the branding uploads directory exists
export const BRANDING_UPLOADS_DIR = path.resolve(__dirname, '../../uploads/branding');

if (!fs.existsSync(BRANDING_UPLOADS_DIR)) {
  fs.mkdirSync(BRANDING_UPLOADS_DIR, { recursive: true });
}

// Allowed MIME types and extensions
const ALLOWED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml'
];

const ALLOWED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.svg'];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(BRANDING_UPLOADS_DIR)) {
      fs.mkdirSync(BRANDING_UPLOADS_DIR, { recursive: true });
    }
    cb(null, BRANDING_UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.includes(ext) ? ext : '.png';
    const randomSuffix = Math.random().toString(36).substring(2, 10);
    const fileName = `agrohelper-logo-${Date.now()}-${randomSuffix}${safeExt}`;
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
    return cb(new Error('অননুমোদিত ফাইল ফরম্যাট। শুধুমাত্র PNG, JPG, WebP অথবা নিরাপদ SVG ফরম্যাট গ্রহণযোগ্য।'));
  }

  cb(null, true);
};

export const logoUploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

/**
 * Validates and sanitizes SVG content against XSS / script execution
 */
export function validateSvgSafety(filePath: string): boolean {
  try {
    const content = fs.readFileSync(filePath, 'utf8').toLowerCase();
    
    // Disallowed dangerous tags and attributes
    const dangerousPatterns = [
      /<script[\s>]/i,
      /<\/script>/i,
      /javascript:/i,
      /onload\s*=/i,
      /onerror\s*=/i,
      /onclick\s*=/i,
      /onmouseover\s*=/i,
      /onfocus\s*=/i,
      /<iframe[\s>]/i,
      /<embed[\s>]/i,
      /<object[\s>]/i,
      /<foreignobject[\s>]/i,
      /xlink:href\s*=\s*["']?data:text\/html/i
    ];

    for (const pattern of dangerousPatterns) {
      if (pattern.test(content)) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}
