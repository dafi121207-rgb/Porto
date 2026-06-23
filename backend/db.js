import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getKv, isKvAvailable } from './kv.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');

const KV_PREFIX = 'portfolio:';

const defaults = {
  users: [
    {
      id: 1,
      username: 'admin',
      password: '$2a$10$placeholder',
      createdAt: new Date().toISOString()
    }
  ],
  profile: {
    name: 'Your Name',
    title: 'Brand & Graphic Designer',
    bio: 'A designer with a passion for editorial design, typography, and brand systems. Based in Jakarta.',
    longBio: 'I work at the intersection of typography, editorial design, and brand strategy. Every project begins with a deep understanding of content and context — resulting in work that is both purposeful and beautiful.',
    avatar: null,
    email: 'hello@example.com',
    location: 'Jakarta, Indonesia',
    social: {
      instagram: '#',
      dribbble: '#',
      behance: '#',
      linkedin: '#'
    }
  },
  projects: [],
  talks: [
    {
      id: 1,
      title: 'The Craft of Editorial Design',
      event: 'Typographics 2025',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      date: '2025-06-15'
    },
    {
      id: 2,
      title: 'Type as Image',
      event: 'AIGA Design Conference',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      date: '2025-03-22'
    }
  ],
  typeSpecimens: [
    {
      id: 1,
      name: 'GT Ultra — Specimen Book',
      description: 'A 32-page type specimen exploring weight, width, and optical size.',
      pdfUrl: null,
      imageUrl: null
    },
    {
      id: 2,
      name: 'LL Circular — Glyph Study',
      description: 'A visual study of circular forms across 12 weights.',
      pdfUrl: null,
      imageUrl: null
    }
  ]
};

const KV_MAP = {
  users: 'users',
  profile: 'profile',
  projects: 'projects',
  talks: 'talks',
  typeSpecimens: 'specimens'
};

async function kvGet(key) {
  const kv = getKv();
  if (!kv) return null;
  try {
    return await kv.get(`${KV_PREFIX}${key}`);
  } catch {
    return null;
  }
}

async function kvSet(key, value) {
  const kv = getKv();
  if (!kv) return;
  try {
    await kv.set(`${KV_PREFIX}${key}`, value);
  } catch (e) {
    console.error('KV set error:', e.message);
  }
}

async function initKvDefaults() {
  for (const [key, value] of Object.entries(defaults)) {
    const existing = await kvGet(KV_MAP[key] || key);
    if (existing === null) {
      await kvSet(KV_MAP[key] || key, value);
    }
  }
}

export async function readDB() {
  if (isKvAvailable()) {
    try {
      await initKvDefaults();
      const [users, profile, projects, talks, specimens] = await Promise.all([
        kvGet('users'),
        kvGet('profile'),
        kvGet('projects'),
        kvGet('talks'),
        kvGet('specimens'),
      ]);
      return {
        users: users || defaults.users,
        profile: profile || defaults.profile,
        projects: projects || defaults.projects,
        talks: talks || defaults.talks,
        typeSpecimens: specimens || defaults.typeSpecimens,
      };
    } catch (e) {
      console.error('KV read error, falling back to file:', e.message);
    }
  }

  // File fallback
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error reading DB, using defaults:', e.message);
  }
  return JSON.parse(JSON.stringify(defaults));
}

export async function writeDB(data) {
  if (isKvAvailable()) {
    try {
      await Promise.all([
        kvSet('users', data.users),
        kvSet('profile', data.profile),
        kvSet('projects', data.projects),
        kvSet('talks', data.talks),
        kvSet('specimens', data.typeSpecimens),
      ]);
      return;
    } catch (e) {
      console.error('KV write error, falling back to file:', e.message);
    }
  }

  // File fallback
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('File write error (read-only fs?):', e.message);
  }
}
