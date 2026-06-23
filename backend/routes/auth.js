import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { readDB, writeDB } from '../db.js';
import { generateToken } from '../middleware/auth.js';

const router = Router();

const PLACEHOLDER_PW = '$2a$10$placeholder';
const DEFAULT_PW = 'admin123';

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const db = await readDB();
    const user = db.users.find(u => u.username === username);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    let valid;
    if (user.password === PLACEHOLDER_PW) {
      valid = password === DEFAULT_PW;
      if (valid) {
        // Upgrade to real hash on successful login
        user.password = await bcrypt.hash(DEFAULT_PW, 10);
        await writeDB(db);
      }
    } else {
      valid = await bcrypt.compare(password, user.password);
    }

    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = generateToken(user.id);
    res.json({ token, user: { id: user.id, username: user.username } });
  } catch (e) {
    console.error('Login error:', e);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/register', async (req, res) => {
  try {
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
  } catch (e) {
    console.error('Register error:', e);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
