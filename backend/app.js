import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { put } from '@vercel/blob';
import { isKvAvailable } from './kv.js';
import { readDB, writeDB } from './db.js';
import { authMiddleware } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import projectRoutes from './routes/projects.js';
import talkRoutes from './routes/talks.js';
import specimenRoutes from './routes/specimens.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isVercel = isKvAvailable();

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

let upload;
let handleUpload;

if (isVercel) {
  // Vercel: use memoryStorage so we get file.buffer for Blob upload
  upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 }, fileFilter });
  handleUpload = async (file) => {
    const blob = await put(file.originalname, file.buffer, {
      access: 'public',
      addRandomSuffix: true,
    });
    return blob.url;
  };
} else {
  // Local: save to disk
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, 'uploads')),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    }
  });
  upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 }, fileFilter });
  handleUpload = async (file) => `/uploads/${file.filename}`;
}

app.post('/api/upload', authMiddleware, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  try {
    const url = await handleUpload(req.file);
    res.json({ url });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/upload-multiple', authMiddleware, upload.array('files', 20), async (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'No files uploaded' });
  try {
    const urls = await Promise.all(req.files.map(f => handleUpload(f)));
    res.json({ urls });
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
