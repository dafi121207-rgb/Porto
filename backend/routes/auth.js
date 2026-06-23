import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { readDB, writeDB } from '../db.js';
import { generateToken } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const db = await readDB();
  const user = db.users.find(u => u.username === username);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = generateToken(user.id);
  res.json({ token, user: { id: user.id, username: user.username } });
});

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const db = await readDB();
  if (db.users.find(u => u.username === username)) {
    return res.status(400).json({ error: 'User already exists' });
  }
  const hashed = await bcrypt.hash(password, 10);
  const newUser = {
    id: db.users.length + 1,
    username,
    password: hashed,
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  await writeDB(db);
  const token = generateToken(newUser.id);
  res.json({ token, user: { id: newUser.id, username: newUser.username } });
});

export default router;
