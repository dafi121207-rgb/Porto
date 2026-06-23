import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { put } from '@vercel/blob';
import { readDB, writeDB } from './db.js';
import { authMiddleware } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import projectRoutes from './routes/projects.js';
import talkRoutes from './routes/talks.js';
import specimenRoutes from './routes/specimens.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isVercel = !!process.env.VERCEL;

const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer config
const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp|pdf/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext || mime) return cb(null, true);
  cb(new Error('Only images and PDFs are allowed'));
};

const hasBlob = !!process.env.BLOB_READ_WRITE_TOKEN;

let upload;
let handleUpload;

if (isVercel && hasBlob) {
  // Vercel + Blob: memoryStorage for Blob upload
  upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 }, fileFilter });
  handleUpload = async (file) => {
    const blob = await put(file.originalname, file.buffer, {
      access: 'public',
      addRandomSuffix: true,
    });
    return blob.url;
  };
} else {
  // Local OR Vercel without Blob: accept files and store as base64 data URL
  const storage = isVercel ? multer.memoryStorage() : multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, 'uploads')),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    }
  });
  upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 }, fileFilter });
  handleUpload = async (file) => {
    if (isVercel) {
      // No Blob — return data URL (stored inline in DB)
      const mime = file.mimetype || 'image/png';
      const b64 = file.buffer.toString('base64');
      return `data:${mime};base64,${b64}`;
    }
    return `/uploads/${file.filename}`;
  };
}

// Also accept base64 upload via JSON body (fallback for dashboard)
app.post('/api/upload', authMiddleware, async (req, res) => {
  try {
    const { data, mime } = req.body;
    if (data && mime) {
      return res.json({ url: `data:${mime};base64,${data}` });
    }
    // File upload via multer
    upload.single('file')(req, res, async (err) => {
      if (err) return res.status(400).json({ error: err.message });
      if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
      try {
        const url = await handleUpload(req.file);
        res.json({ url });
      } catch (e) {
        res.status(500).json({ error: e.message });
      }
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/upload-multiple', authMiddleware, async (req, res) => {
  try {
    const { files: base64Files } = req.body;
    if (base64Files && Array.isArray(base64Files)) {
      const urls = base64Files.map(f => `data:${f.mime};base64,${f.data}`);
      return res.json({ urls });
    }
    upload.array('files', 20)(req, res, async (err) => {
      if (err) return res.status(400).json({ error: err.message });
      if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'No files uploaded' });
      try {
        const urls = await Promise.all(req.files.map(f => handleUpload(f)));
        res.json({ urls });
      } catch (e) {
        res.status(500).json({ error: e.message });
      }
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/talks', talkRoutes);
app.use('/api/specimens', specimenRoutes);

app.get('/api/check', authMiddleware, (req, res) => {
  res.json({ authenticated: true });
});

async function initAdmin() {
  const db = await readDB();
  const admin = db.users.find(u => u.username === 'admin');
  if (admin && admin.password === '$2a$10$placeholder') {
    const hashed = await bcrypt.hash('admin123', 10);
    admin.password = hashed;
    await writeDB(db);
    console.log('Default admin created: admin / admin123');
  }
}

initAdmin().catch(err => console.error('initAdmin error:', err));

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  if (err) return res.status(400).json({ error: err.message });
  next();
});

export default app;
