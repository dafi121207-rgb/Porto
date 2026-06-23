import { Router } from 'express';
import { readDB, writeDB } from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  const db = await readDB();
  res.json(db.typeSpecimens);
});

router.post('/', authMiddleware, async (req, res) => {
  const db = await readDB();
  const spec = { id: Date.now(), ...req.body };
  db.typeSpecimens.unshift(spec);
  await writeDB(db);
  res.json(spec);
});

router.put('/:id', authMiddleware, async (req, res) => {
  const db = await readDB();
  const idx = db.typeSpecimens.findIndex(s => s.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Specimen not found' });
  db.typeSpecimens[idx] = { ...db.typeSpecimens[idx], ...req.body, id: db.typeSpecimens[idx].id };
  await writeDB(db);
  res.json(db.typeSpecimens[idx]);
});

router.delete('/:id', authMiddleware, async (req, res) => {
  const db = await readDB();
  const idx = db.typeSpecimens.findIndex(s => s.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Specimen not found' });
  db.typeSpecimens.splice(idx, 1);
  await writeDB(db);
  res.json({ success: true });
});

export default router;
