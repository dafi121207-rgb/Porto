import { Router } from 'express';
import { readDB, writeDB } from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  const db = await readDB();
  res.json(db.profile);
});

router.put('/', authMiddleware, async (req, res) => {
  const db = await readDB();
  const updates = req.body;
  db.profile = { ...db.profile, ...updates };
  await writeDB(db);
  res.json(db.profile);
});

export default router;
