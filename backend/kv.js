import { createClient } from '@vercel/kv';

let kv = null;

if (process.env.KV_URL || process.env.KV_REST_API_URL) {
  kv = createClient({
    url: process.env.KV_REST_API_URL,
    token: process.env.KV_REST_API_TOKEN,
  });
}

export function getKv() {
  return kv;
}

export function isKvAvailable() {
  return kv !== null;
}
