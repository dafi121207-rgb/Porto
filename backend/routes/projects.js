import { Router } from 'express';
import { readDB, writeDB } from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  const db = await readDB();
  res.json(db.projects);
});

router.get('/:id', async (req, res) => {
  const db = await readDB();
  const project = db.projects.find(p => p.id === parseInt(req.params.id));
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(project);
});

router.post('/', authMiddleware, async (req, res) => {
  const db = await readDB();
  const project = {
    id: Date.now(),
    title: req.body.title || 'Untitled',
    category: req.body.category || '',
    description: req.body.description || '',
    fullDescription: req.body.fullDescription || '',
    year: req.body.year || '',
    role: req.body.role || '',
    images: req.body.images || [],
    thumbnail: req.body.thumbnail || null,
    color: req.body.color || '#000000',
    featured: req.body.featured || false,
    createdAt: new Date().toISOString()
  };
  db.projects.unshift(project);
  await writeDB(db);
  res.json(project);
});

router.put('/:id', authMiddleware, async (req, res) => {
  const db = await readDB();
  const idx = db.projects.findIndex(p => p.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });
  db.projects[idx] = { ...db.projects[idx], ...req.body, id: db.projects[idx].id };
  await writeDB(db);
  res.json(db.projects[idx]);
});

router.delete('/:id', authMiddleware, async (req, res) => {
  const db = await readDB();
  const idx = db.projects.findIndex(p => p.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });
  db.projects.splice(idx, 1);
  await writeDB(db);
  res.json({ success: true });
});

export default router;
