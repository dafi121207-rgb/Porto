import { Router } from 'express';
import { readDB, writeDB } from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  const db = await readDB();
  res.json(db.talks);
});

router.post('/', authMiddleware, async (req, res) => {
  const db = await readDB();
  const talk = { id: Date.now(), ...req.body };
  db.talks.unshift(talk);
  await writeDB(db);
  res.json(talk);
});

router.put('/:id', authMiddleware, async (req, res) => {
  const db = await readDB();
  const idx = db.talks.findIndex(t => t.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Talk not found' });
  db.talks[idx] = { ...db.talks[idx], ...req.body, id: db.talks[idx].id };
  await writeDB(db);
  res.json(db.talks[idx]);
});

router.delete('/:id', authMiddleware, async (req, res) => {
  const db = await readDB();
  const idx = db.talks.findIndex(t => t.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Talk not found' });
  db.talks.splice(idx, 1);
  await writeDB(db);
  res.json({ success: true });
});

export default router;
